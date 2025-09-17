'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useEffect, useState, useCallback } from 'react'
import api from '@/lib/api'
import { 
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Truck
} from 'lucide-react'

interface Order {
  id: number
  pickupLocation: string
  deliveryLocation: string
  customerName: string
  customerPhone: string
  customerEmail: string
  vehicleType: string
  weight: number
  status: string
  createdAt: string
  driver?: {
    id: number
    name: string
    phone: string
    vehicleNumber: string
    vehicleType: string
  }
  notes?: string
}

interface Driver {
  id: number
  name: string
  phone: string
  vehicleType: string
  vehicleNumber: string
  isAvailable: boolean
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [assigningDriver, setAssigningDriver] = useState(false)
  const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set())

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'driver_assigned', label: 'Driver Assigned' },
    { value: 'in_transit', label: 'In Transit' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' }
  ]

  const fetchOrders = useCallback(async (page = 1) => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(statusFilter !== 'all' && { status: statusFilter })
      })

      console.log('Fetching orders from:', `/orders?${params}`)
      const response = await api.get(`/orders?${params}`)
      console.log('Orders response:', response.data)
      setOrders(response.data.orders)
      setCurrentPage(response.data.currentPage)
      setTotalPages(response.data.totalPages)
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  const fetchDrivers = async () => {
    try {
      const response = await api.get('/drivers?isAvailable=true')
      setDrivers(response.data.drivers)
    } catch (error) {
      console.error('Error fetching drivers:', error)
    }
  }

  useEffect(() => {
    fetchOrders()
    fetchDrivers()
  }, [statusFilter, fetchOrders])

  useEffect(() => {
    console.log('Orders state changed:', orders.length, 'orders')
    console.log('Loading state:', loading)
    console.log('Status filter:', statusFilter)
  }, [orders.length, loading, statusFilter])

  const updateOrderStatus = async (orderId: number, newStatus: string) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus })
      fetchOrders(currentPage)
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus })
      }
    } catch (error) {
      console.error('Error updating order status:', error)
    }
  }

  const assignDriver = async (orderId: number, driverId: number) => {
    try {
      setAssigningDriver(true)
      await api.patch(`/orders/${orderId}/assign-driver`, { driverId })
      fetchOrders(currentPage)
      fetchDrivers() // Refresh drivers list
      setShowModal(false)
    } catch (error) {
      console.error('Error assigning driver:', error)
    } finally {
      setAssigningDriver(false)
    }
  }

  const toggleCardExpansion = (orderId: number) => {
    const newExpanded = new Set(expandedCards)
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId)
    } else {
      newExpanded.add(orderId)
    }
    setExpandedCards(newExpanded)
  }

  const filteredOrders = orders.filter(order =>
    order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customerPhone.includes(searchTerm) ||
    order.id.toString().includes(searchTerm)
  )

  return (
    <DashboardLayout>
      <div className="px-4 py-2">
        {/* Filters */}
        <div className="card mb-4">
          <div className="card-body">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" 
                          style={{ color: 'var(--foreground-muted)' }} />
                  <input
                    type="text"
                    placeholder="Search by customer name, phone, or order ID..."
                    className="form-input pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div className="md:w-48">
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" 
                          style={{ color: 'var(--foreground-muted)' }} />
                  <select
                    className="form-input pl-10 appearance-none"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    {statusOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Orders Cards */}
        <div className="space-y-4">
          {loading ? (
            [...Array(5)].map((_, i) => (
              <div key={i} className="card">
                <div className="card-body">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                </div>
              </div>
            ))
          ) : filteredOrders.length > 0 ? (
            filteredOrders.map((order) => {
              const isExpanded = expandedCards.has(order.id)
              const getStatusBadge = (status: string) => {
                const statusConfig = {
                  pending: { label: 'NEW', className: 'status-badge status-pending' },
                  confirmed: { label: 'CONFIRMED', className: 'status-badge status-confirmed' },
                  driver_assigned: { label: 'ASSIGNED', className: 'status-badge status-confirmed' },
                  in_transit: { label: 'IN TRANSIT', className: 'status-badge status-in-transit' },
                  delivered: { label: 'DELIVERED', className: 'status-badge status-delivered' },
                  cancelled: { label: 'CANCELLED', className: 'status-badge status-cancelled' }
                }
                const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending
                return (
                  <span className={config.className}>
                    {config.label}
                  </span>
                )
              }

              return (
                <div key={order.id} className="card">
                  {/* Card Header - Simplified */}
                  <div className="card-body">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <h3 className="text-lg font-semibold" style={{ color: 'var(--foreground)' }}>
                          Order #{order.id}
                        </h3>
                        {getStatusBadge(order.status)}
                      </div>
                      <button
                        onClick={() => toggleCardExpansion(order.id)}
                        style={{ color: 'var(--foreground-muted)' }}
                        className="hover:opacity-75"
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </button>
                    </div>

                    {/* Main Order Info - Clean Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Route Information */}
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--foreground-muted)' }}>
                            Pickup Address
                          </p>
                          <p className="font-medium" style={{ color: 'var(--foreground)' }}>
                            {order.pickupLocation}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--foreground-muted)' }}>
                            Delivery Address
                          </p>
                          <p className="font-medium" style={{ color: 'var(--foreground)' }}>
                            {order.deliveryLocation}
                          </p>
                        </div>
                      </div>

                      {/* Customer & Order Details */}
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--foreground-muted)' }}>
                            Customer
                          </p>
                          <p className="font-medium" style={{ color: 'var(--foreground)' }}>
                            {order.customerName}
                          </p>
                          <p className="text-sm" style={{ color: 'var(--foreground-muted)' }}>
                            {order.customerPhone}
                          </p>
                        </div>
                        <div className="flex space-x-4">
                          <div>
                            <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--foreground-muted)' }}>
                              Vehicle Type
                            </p>
                            <p className="font-medium capitalize" style={{ color: 'var(--foreground)' }}>
                              {order.vehicleType.replace('_', ' ')}
                            </p>
                          </div>
                          {order.weight && (
                            <div>
                              <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--foreground-muted)' }}>
                                Weight
                              </p>
                              <p className="font-medium" style={{ color: 'var(--foreground)' }}>
                                {order.weight} kg
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="border-t p-6" 
                         style={{ 
                           borderColor: 'var(--border)', 
                           background: 'var(--vahtook-primary-lighter)' 
                         }}>
                      {/* Additional Details */}
                      <div className="mb-6">
                        <h4 className="text-lg font-medium mb-4" style={{ color: 'var(--vahtook-primary-dark)' }}>
                          Additional Information
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span style={{ color: 'var(--foreground-muted)' }}>Order Date:</span>
                            <p className="font-medium" style={{ color: 'var(--foreground)' }}>
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          {order.customerEmail && (
                            <div>
                              <span style={{ color: 'var(--foreground-muted)' }}>Email:</span>
                              <p className="font-medium" style={{ color: 'var(--foreground)' }}>
                                {order.customerEmail}
                              </p>
                            </div>
                          )}
                          {order.notes && (
                            <div>
                              <span style={{ color: 'var(--foreground-muted)' }}>Notes:</span>
                              <p className="font-medium" style={{ color: 'var(--foreground)' }}>
                                {order.notes}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Status Management Buttons */}
                      <div className="mb-6">
                        <h5 className="text-md font-medium mb-3" style={{ color: 'var(--vahtook-primary-dark)' }}>
                          Update Status
                        </h5>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => updateOrderStatus(order.id, 'pending')}
                            className={`btn-secondary text-sm ${
                              order.status === 'pending' ? 'btn-primary' : ''
                            }`}
                          >
                            NEW
                          </button>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'confirmed')}
                            className={`btn-secondary text-sm ${
                              order.status === 'confirmed' ? 'btn-primary' : ''
                            }`}
                          >
                            CONFIRMED
                          </button>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'driver_assigned')}
                            className={`btn-secondary text-sm ${
                              order.status === 'driver_assigned' ? 'btn-primary' : ''
                            }`}
                          >
                            ASSIGNED
                          </button>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'in_transit')}
                            className={`btn-secondary text-sm ${
                              order.status === 'in_transit' ? 'btn-primary' : ''
                            }`}
                          >
                            IN TRANSIT
                          </button>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'delivered')}
                            className={`btn-secondary text-sm ${
                              order.status === 'delivered' ? 'btn-primary' : ''
                            }`}
                          >
                            DELIVERED
                          </button>
                        </div>
                      </div>

                      {/* Driver Assignment Section */}
                      {order.driver ? (
                        <div className="card p-4">
                          <h5 className="font-medium mb-3" style={{ color: 'var(--foreground)' }}>
                            Assigned Driver
                          </h5>
                          <div className="flex items-center space-x-4">
                            <Truck className="h-5 w-5" style={{ color: 'var(--vahtook-primary)' }} />
                            <div>
                              <p className="font-medium" style={{ color: 'var(--foreground)' }}>
                                {order.driver.name}
                              </p>
                              <p className="text-sm" style={{ color: 'var(--foreground-muted)' }}>
                                {order.driver.phone}
                              </p>
                              <p className="text-sm" style={{ color: 'var(--foreground-muted)' }}>
                                {order.driver.vehicleType} - {order.driver.vehicleNumber}
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <button
                            onClick={() => {
                              setSelectedOrder(order)
                              setShowModal(true)
                            }}
                            className="btn-primary w-full py-3 font-medium"
                          >
                            Assign Driver
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })
          ) : (
            <div className="card">
              <div className="card-body text-center" style={{ color: 'var(--foreground-muted)' }}>
                No orders found
              </div>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white rounded-lg shadow mt-6 px-4 py-3 flex items-center justify-between">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Page <span className="font-medium">{currentPage}</span> of{' '}
                  <span className="font-medium">{totalPages}</span>
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}

        {/* Order Details Modal for Driver Assignment */}
        {showModal && selectedOrder && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Assign Driver to Order #{selectedOrder.id}
                  </h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-gray-400 hover:text-gray-600 text-2xl"
                  >
                    ×
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Order Summary */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Order Summary</h4>
                    <div className="text-sm space-y-1">
                      <div>From: {selectedOrder.pickupLocation}</div>
                      <div>To: {selectedOrder.deliveryLocation}</div>
                      <div>Customer: {selectedOrder.customerName} - {selectedOrder.customerPhone}</div>
                      <div>Vehicle: {selectedOrder.vehicleType}</div>
                    </div>
                  </div>

                  {/* Available Drivers */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Available Drivers</h4>
                    {drivers.length > 0 ? (
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {drivers.map((driver) => (
                          <div key={driver.id} className="flex justify-between items-center p-3 border rounded hover:bg-gray-50">
                            <div>
                              <div className="font-medium">{driver.name}</div>
                              <div className="text-sm text-gray-500">
                                {driver.vehicleType} - {driver.vehicleNumber}
                              </div>
                              <div className="text-sm text-gray-500">{driver.phone}</div>
                            </div>
                            <button
                              onClick={() => assignDriver(selectedOrder.id, driver.id)}
                              disabled={assigningDriver}
                              className="px-4 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50"
                            >
                              {assigningDriver ? 'Assigning...' : 'Assign'}
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-gray-500 text-center py-4">No available drivers</div>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
