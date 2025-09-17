const { User } = require('../models');

// Get all drivers
const getAllDrivers = async (req, res) => {
  try {
    const { isAvailable, page = 1, limit = 10 } = req.query;
    
    const offset = (page - 1) * parseInt(limit);
    const whereClause = { 
      role: 'driver',
      isActive: true
    };
    
    if (isAvailable !== undefined) {
      whereClause.isAvailable = isAvailable === 'true';
    }

    const drivers = await User.findAndCountAll({
      where: whereClause,
      attributes: ['id', 'name', 'email', 'phone', 'licenseNumber', 'vehicleNumber', 'vehicleType', 'isAvailable'],
      order: [['name', 'ASC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      drivers: drivers.rows,
      totalCount: drivers.count,
      currentPage: parseInt(page),
      totalPages: Math.ceil(drivers.count / parseInt(limit))
    });

  } catch (error) {
    console.error('Get all drivers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create new driver
const createDriver = async (req, res) => {
  try {
    const { name, email, phone, password, licenseNumber, vehicleNumber, vehicleType } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !password || !licenseNumber || !vehicleNumber || !vehicleType) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    const driver = await User.create({
      name,
      email,
      phone,
      password,
      role: 'driver',
      licenseNumber,
      vehicleNumber,
      vehicleType,
      isAvailable: true
    });

    // Return driver data (without password)
    const driverData = {
      id: driver.id,
      name: driver.name,
      email: driver.email,
      phone: driver.phone,
      licenseNumber: driver.licenseNumber,
      vehicleNumber: driver.vehicleNumber,
      vehicleType: driver.vehicleType,
      isAvailable: driver.isAvailable
    };

    res.status(201).json({
      message: 'Driver created successfully',
      driver: driverData
    });

  } catch (error) {
    console.error('Create driver error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update driver availability
const updateDriverAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { isAvailable } = req.body;

    const driver = await User.findOne({
      where: { id, role: 'driver' }
    });

    if (!driver) {
      return res.status(404).json({ error: 'Driver not found' });
    }

    await driver.update({ isAvailable });

    res.json({
      message: 'Driver availability updated successfully',
      driver: {
        id: driver.id,
        name: driver.name,
        isAvailable: driver.isAvailable
      }
    });

  } catch (error) {
    console.error('Update driver availability error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get driver details
const getDriver = async (req, res) => {
  try {
    const { id } = req.params;

    const driver = await User.findOne({
      where: { id, role: 'driver' },
      attributes: ['id', 'name', 'email', 'phone', 'licenseNumber', 'vehicleNumber', 'vehicleType', 'isAvailable', 'isActive']
    });

    if (!driver) {
      return res.status(404).json({ error: 'Driver not found' });
    }

    res.json({ driver });

  } catch (error) {
    console.error('Get driver error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllDrivers,
  createDriver,
  updateDriverAvailability,
  getDriver
};
