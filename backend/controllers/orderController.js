const { Order, User } = require('../models');
const { Op } = require('sequelize');

// Create a new order (from frontend form)
const createOrder = async (req, res) => {
  try {
    const {
      pickupLocation,
      deliveryLocation,
      customerName,
      customerPhone,
      customerEmail,
      vehicleType,
      weight,
      notes,
      scheduledPickupTime
    } = req.body;

    // Validate required fields
    if (!pickupLocation || !deliveryLocation || !customerName || !customerPhone || !vehicleType) {
      return res.status(400).json({ 
        error: 'Missing required fields: pickupLocation, deliveryLocation, customerName, customerPhone, vehicleType' 
      });
    }

    const order = await Order.create({
      pickupLocation,
      deliveryLocation,
      customerName,
      customerPhone,
      customerEmail,
      vehicleType,
      weight: weight || null,
      notes,
      scheduledPickupTime: scheduledPickupTime || null,
      status: 'pending'
    });

    res.status(201).json({
      message: 'Order created successfully',
      order
    });

  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all orders (for admin panel)
const getAllOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'DESC' } = req.query;
    
    const offset = (page - 1) * parseInt(limit);
    const whereClause = status ? { status } : {};

    const orders = await Order.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'driver',
          attributes: ['id', 'name', 'phone', 'vehicleNumber', 'vehicleType']
        }
      ],
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit: parseInt(limit),
      offset
    });

    res.json({
      orders: orders.rows,
      totalCount: orders.count,
      currentPage: parseInt(page),
      totalPages: Math.ceil(orders.count / parseInt(limit))
    });

  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get single order
const getOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findByPk(id, {
      include: [
        {
          model: User,
          as: 'driver',
          attributes: ['id', 'name', 'phone', 'email', 'vehicleNumber', 'vehicleType']
        }
      ]
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ order });

  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const validStatuses = ['pending', 'confirmed', 'driver_assigned', 'in_transit', 'delivered', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Update order
    await order.update({
      status,
      notes: notes || order.notes,
      ...(status === 'in_transit' && !order.actualPickupTime && { actualPickupTime: new Date() }),
      ...(status === 'delivered' && !order.actualDeliveryTime && { actualDeliveryTime: new Date() })
    });

    // Fetch updated order with driver info
    const updatedOrder = await Order.findByPk(id, {
      include: [
        {
          model: User,
          as: 'driver',
          attributes: ['id', 'name', 'phone', 'vehicleNumber', 'vehicleType']
        }
      ]
    });

    res.json({
      message: 'Order status updated successfully',
      order: updatedOrder
    });

  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Assign driver to order
const assignDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const { driverId } = req.body;

    // Check if order exists
    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if driver exists and is available
    const driver = await User.findOne({
      where: { 
        id: driverId, 
        role: 'driver', 
        isActive: true,
        isAvailable: true 
      }
    });

    if (!driver) {
      return res.status(404).json({ error: 'Driver not found or not available' });
    }

    // Update order with driver
    await order.update({
      driverId,
      status: 'driver_assigned'
    });

    // Fetch updated order with driver info
    const updatedOrder = await Order.findByPk(id, {
      include: [
        {
          model: User,
          as: 'driver',
          attributes: ['id', 'name', 'phone', 'vehicleNumber', 'vehicleType']
        }
      ]
    });

    res.json({
      message: 'Driver assigned successfully',
      order: updatedOrder
    });

  } catch (error) {
    console.error('Assign driver error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get order statistics for admin dashboard
const getOrderStats = async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const stats = await Promise.all([
      // Total orders
      Order.count(),
      
      // Today's orders
      Order.count({
        where: {
          createdAt: {
            [Op.gte]: startOfDay
          }
        }
      }),
      
      // Pending orders
      Order.count({
        where: { status: 'pending' }
      }),
      
      // In transit orders
      Order.count({
        where: { status: 'in_transit' }
      }),
      
      // Delivered orders today
      Order.count({
        where: {
          status: 'delivered',
          actualDeliveryTime: {
            [Op.gte]: startOfDay
          }
        }
      }),
      
      // Orders by status
      Order.findAll({
        attributes: ['status', [Order.sequelize.fn('COUNT', '*'), 'count']],
        group: ['status']
      })
    ]);

    const [totalOrders, todaysOrders, pendingOrders, inTransitOrders, deliveredToday, ordersByStatus] = stats;

    res.json({
      totalOrders,
      todaysOrders,
      pendingOrders,
      inTransitOrders,
      deliveredToday,
      ordersByStatus: ordersByStatus.reduce((acc, item) => {
        acc[item.status] = parseInt(item.dataValues.count);
        return acc;
      }, {})
    });

  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrder,
  updateOrderStatus,
  assignDriver,
  getOrderStats
};
