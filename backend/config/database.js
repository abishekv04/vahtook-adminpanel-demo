const { Sequelize } = require('sequelize');

// Determine database configuration based on environment
const getDatabaseConfig = () => {
  // Check if MySQL configuration exists
  if (process.env.DB_PASSWORD || process.env.USE_MYSQL === 'true') {
    // MySQL configuration
    return new Sequelize(
      process.env.DB_NAME || 'vahtook_db',
      process.env.DB_USER || 'root',
      process.env.DB_PASSWORD || '',
      {
        host: process.env.DB_HOST || 'localhost',
        dialect: 'mysql',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        pool: {
          max: 5,
          min: 0,
          acquire: 30000,
          idle: 10000
        }
      }
    );
  } else {
    // SQLite configuration (default for easy setup)
    return new Sequelize({
      dialect: 'sqlite',
      storage: './database.sqlite',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
    });
  }
};

const sequelize = getDatabaseConfig();

module.exports = sequelize;
