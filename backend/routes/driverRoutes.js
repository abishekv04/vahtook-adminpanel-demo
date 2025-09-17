const express = require('express');
const {
  getAllDrivers,
  createDriver,
  updateDriverAvailability,
  getDriver
} = require('../controllers/driverController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require admin authentication
router.get('/', authenticateToken, requireAdmin, getAllDrivers);
router.post('/', authenticateToken, requireAdmin, createDriver);
router.get('/:id', authenticateToken, requireAdmin, getDriver);
router.patch('/:id/availability', authenticateToken, requireAdmin, updateDriverAvailability);

module.exports = router;
