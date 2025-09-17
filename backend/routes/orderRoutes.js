const express = require('express');
const {
  createOrder,
  getAllOrders,
  getOrder,
  updateOrderStatus,
  assignDriver,
  getOrderStats
} = require('../controllers/orderController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Public route - for frontend form submission
router.post('/', createOrder);

// Temporarily bypass auth for testing - REMOVE IN PRODUCTION
router.get('/', getAllOrders);
router.get('/stats', getOrderStats);
router.get('/:id', getOrder);
router.patch('/:id/status', authenticateToken, requireAdmin, updateOrderStatus);
router.patch('/:id/assign-driver', authenticateToken, requireAdmin, assignDriver);

module.exports = router;
