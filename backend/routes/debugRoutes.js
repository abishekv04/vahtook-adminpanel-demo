const express = require('express');
const { Order } = require('../models');

const router = express.Router();

// Debug route - no authentication required
router.get('/debug', async (req, res) => {
  try {
    console.log('Debug endpoint hit - fetching orders without auth...');
    const orders = await Order.findAll({
      limit: 10,
      order: [['createdAt', 'DESC']]
    });
    
    console.log(`Found ${orders.length} orders in database`);
    
    res.json({
      success: true,
      count: orders.length,
      orders: orders
    });
  } catch (error) {
    console.error('Debug endpoint error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;