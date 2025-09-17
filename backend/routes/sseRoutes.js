const express = require('express');
const { Order, User } = require('../models');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Store SSE connections
const sseClients = new Set();

// SSE endpoint for real-time order updates
router.get('/orders', authenticateToken, requireAdmin, (req, res) => {
  // Set SSE headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Cache-Control'
  });

  // Add client to the set
  sseClients.add(res);

  // Send initial connection message
  res.write(`data: ${JSON.stringify({ type: 'connected', message: 'SSE connection established' })}\n\n`);

  // Handle client disconnect
  req.on('close', () => {
    sseClients.delete(res);
  });

  req.on('aborted', () => {
    sseClients.delete(res);
  });
});

// Function to broadcast order updates to all connected clients
const broadcastOrderUpdate = async (orderId, eventType = 'order_updated') => {
  if (sseClients.size === 0) return;

  try {
    const order = await Order.findByPk(orderId, {
      include: [
        {
          model: User,
          as: 'driver',
          attributes: ['id', 'name', 'phone', 'vehicleNumber', 'vehicleType']
        }
      ]
    });

    if (!order) return;

    const message = {
      type: eventType,
      order: order,
      timestamp: new Date().toISOString()
    };

    const data = `data: ${JSON.stringify(message)}\n\n`;

    // Send to all connected clients
    sseClients.forEach(client => {
      try {
        client.write(data);
      } catch (error) {
        // Remove client if write fails
        sseClients.delete(client);
      }
    });

  } catch (error) {
    console.error('Error broadcasting order update:', error);
  }
};

// Function to broadcast general updates (like new orders count)
const broadcastGeneralUpdate = (data) => {
  if (sseClients.size === 0) return;

  const message = {
    type: 'general_update',
    data,
    timestamp: new Date().toISOString()
  };

  const eventData = `data: ${JSON.stringify(message)}\n\n`;

  sseClients.forEach(client => {
    try {
      client.write(eventData);
    } catch (error) {
      sseClients.delete(client);
    }
  });
};

// Keep-alive ping every 30 seconds
setInterval(() => {
  if (sseClients.size > 0) {
    const pingData = `data: ${JSON.stringify({ type: 'ping', timestamp: new Date().toISOString() })}\n\n`;
    
    sseClients.forEach(client => {
      try {
        client.write(pingData);
      } catch (error) {
        sseClients.delete(client);
      }
    });
  }
}, 30000);

module.exports = {
  router,
  broadcastOrderUpdate,
  broadcastGeneralUpdate
};
