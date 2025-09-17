const sequelize = require('../config/database');
const User = require('./User');
const Order = require('./Order');

// Define associations
Order.belongsTo(User, { 
  foreignKey: 'driverId', 
  as: 'driver',
  constraints: false 
});

User.hasMany(Order, { 
  foreignKey: 'driverId', 
  as: 'orders',
  constraints: false 
});

module.exports = {
  sequelize,
  User,
  Order
};
