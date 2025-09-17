'use client'

import DashboardLayout from '@/components/DashboardLayout'
import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { AxiosError } from 'axios'
import { 
  Package, 
  Clock, 
  CheckCircle, 
  Truck, 
  AlertCircle,
  RefreshCw
} from 'lucide-react'

interface OrderStats {
  totalOrders: number
  todaysOrders: number
  pendingOrders: number
  inTransitOrders: number
  deliveredToday: number
  ordersByStatus: {
    [key: string]: number
  }
}

interface Order {
  id: number
  pickupLocation: string
  deliveryLocation: string
  customerName: string
  customerPhone: string
  status: string
  createdAt: string
  driver?: {
    name: string
    phone: string
  }
}

export default function DashboardPage() {
  const [stats, setStats] = useState<OrderStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [mounted, setMounted] = useState(false)

  // Ensure component is mounted to avoid hydration issues
  useEffect(() => {
    setMounted(true)
    setLastUpdated(new Date())
  }, [])

  const fetchData = async () => {
    try {
      console.log('Fetching dashboard data from:', `${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5555'}/api`)
      
      // First, try a simple fetch to test connectivity
      console.log('Testing basic connectivity...')
      const testResponse = await fetch('http://127.0.0.1:5555/api/health')
      if (!testResponse.ok) {
        throw new Error(`Health check failed: ${testResponse.status}`)
      }
      console.log('Health check passed!')
      
      const [statsResponse, ordersResponse] = await Promise.all([
        api.get('/orders/stats'),
        api.get('/orders?limit=5&sortBy=createdAt&sortOrder=DESC')
      ])

      console.log('Stats response:', statsResponse.data)
      console.log('Orders response:', ordersResponse.data)

      setStats(statsResponse.data)
      setRecentOrders(ordersResponse.data.orders)
      setLastUpdated(new Date())
    } catch (error: unknown) {
      console.error('Error fetching dashboard data:', error)
      if (error instanceof Error) {
        console.error('Error details:', {
          message: error.message,
          stack: error.stack
        })
      }
      // Type guard for axios errors
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as AxiosError
        console.error('Axios error details:', {
          status: axiosError.response?.status,
          data: axiosError.response?.data,
          baseURL: axiosError.config?.baseURL,
          url: axiosError.config?.url
        })
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()

    // Set up polling for real-time updates (every 30 seconds)
    const interval = setInterval(fetchData, 30000)

    return () => clearInterval(interval)
  }, [])

  // Set up SSE connection for real-time updates
  useEffect(() => {
    if (!mounted) return
    
    const eventSource = new EventSource('http://localhost:5555/api/sse/orders', {
      // Note: In production, you'll need to handle authentication for SSE
    })

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data)
      
      if (data.type === 'order_updated' || data.type === 'new_order') {
        // Refresh data when order updates
        fetchData()
      }
    }

    eventSource.onerror = (error) => {
      console.log('SSE connection error:', error)
      eventSource.close()
    }

    return () => {
      eventSource.close()
    }
  }, [mounted])

  const formatStatus = (status: string) => {
    return status.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'status-badge status-pending'
      case 'confirmed':
        return 'status-badge status-confirmed'
      case 'driver_assigned':
        return 'status-badge status-confirmed'
      case 'in_transit':
        return 'status-badge status-in-transit'
      case 'delivered':
        return 'status-badge status-delivered'
      case 'cancelled':
        return 'status-badge status-cancelled'
      default:
        return 'status-badge bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="card">
                  <div className="card-body">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="px-6 py-4" style={{ margin: 0, boxSizing: 'border-box' }}>
        {/* Refresh and Last Updated Info */}
        <div className="mb-4 flex justify-between items-center">
          <div>
            <p style={{ color: 'var(--foreground-muted)' }}>
              Last updated: {mounted && lastUpdated ? lastUpdated.toLocaleTimeString() : '...'}
            </p>
          </div>
          <button
            onClick={fetchData}
            className="btn-primary inline-flex items-center"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <div className="card">
            <div className="card-body">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Package className="h-6 w-6" style={{ color: 'var(--vahtook-primary)' }} />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium truncate" style={{ color: 'var(--foreground-muted)' }}>
                      Total Orders
                    </dt>
                    <dd className="text-lg font-medium" style={{ color: 'var(--foreground)' }}>
                      {stats?.totalOrders || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Clock className="h-6 w-6" style={{ color: 'var(--info)' }} />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium truncate" style={{ color: 'var(--foreground-muted)' }}>
                      Today&apos;s Orders
                    </dt>
                    <dd className="text-lg font-medium" style={{ color: 'var(--foreground)' }}>
                      {stats?.todaysOrders || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <AlertCircle className="h-6 w-6" style={{ color: 'var(--warning)' }} />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium truncate" style={{ color: 'var(--foreground-muted)' }}>
                      Pending Orders
                    </dt>
                    <dd className="text-lg font-medium" style={{ color: 'var(--foreground)' }}>
                      {stats?.pendingOrders || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Truck className="h-6 w-6" style={{ color: 'var(--vahtook-accent)' }} />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium truncate" style={{ color: 'var(--foreground-muted)' }}>
                      In Transit
                    </dt>
                    <dd className="text-lg font-medium" style={{ color: 'var(--foreground)' }}>
                      {stats?.inTransitOrders || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-6 w-6" style={{ color: 'var(--success)' }} />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium truncate" style={{ color: 'var(--foreground-muted)' }}>
                      Delivered Today
                    </dt>
                    <dd className="text-lg font-medium" style={{ color: 'var(--foreground)' }}>
                      {stats?.deliveredToday || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg leading-6 font-medium" style={{ color: 'var(--vahtook-primary-dark)' }}>
              Recent Orders
            </h3>
          </div>
          <div className="card-body">
            <div className="overflow-hidden">
              <table className="min-w-full divide-y" style={{ borderColor: 'var(--border)' }}>
                <thead style={{ background: 'var(--vahtook-primary-lighter)' }}>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" 
                        style={{ color: 'var(--vahtook-primary-dark)' }}>
                      Order
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" 
                        style={{ color: 'var(--vahtook-primary-dark)' }}>
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" 
                        style={{ color: 'var(--vahtook-primary-dark)' }}>
                      Route
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" 
                        style={{ color: 'var(--vahtook-primary-dark)' }}>
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" 
                        style={{ color: 'var(--vahtook-primary-dark)' }}>
                      Created
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ background: 'var(--background-card)', borderColor: 'var(--border)' }}>
                  {recentOrders.length > 0 ? (
                    recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" style={{ color: 'var(--foreground)' }}>
                          #{order.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm" style={{ color: 'var(--foreground)' }}>{order.customerName}</div>
                          <div className="text-sm" style={{ color: 'var(--foreground-muted)' }}>{order.customerPhone}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm" style={{ color: 'var(--foreground)' }}>
                            <div className="truncate max-w-xs">From: {order.pickupLocation}</div>
                            <div className="truncate max-w-xs">To: {order.deliveryLocation}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={getStatusColor(order.status)}>
                            {formatStatus(order.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: 'var(--foreground-muted)' }}>
                          {mounted ? new Date(order.createdAt).toLocaleDateString() : '...'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-4 text-center" style={{ color: 'var(--foreground-muted)' }}>
                        No orders found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
