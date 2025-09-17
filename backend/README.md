# Vahtook Backend API

Node.js Express server providing REST API for the Vahtook logistics platform.

## 🚀 Quick Start

```bash
npm install
npm start
```

Server runs on: **http://localhost:5555**

## 📁 Structure

```
backend/
├── config/
│   └── database.js      # MySQL connection config
├── controllers/         # Route handlers
│   ├── authController.js
│   ├── orderController.js
│   └── userController.js
├── middleware/
│   └── auth.js         # JWT authentication
├── models/             # Sequelize models
│   ├── User.js
│   ├── Order.js
│   └── Driver.js
├── routes/             # API endpoints
│   ├── authRoutes.js
│   ├── orderRoutes.js
│   └── userRoutes.js
├── .env               # Environment variables
├── server.js          # Main server file
└── package.json
```

## 🔧 Environment Setup

Create `.env` file:
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=vahtook_db
DB_USER=your_username
DB_PASS=your_password
PORT=5555
JWT_SECRET=your_jwt_secret
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `GET /api/auth/session` - Get current session

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/stats` - Get order statistics
- `GET /api/orders/:id` - Get order by ID
- `PUT /api/orders/:id` - Update order
- `PUT /api/orders/:id/assign-driver` - Assign driver

### Drivers
- `GET /api/drivers` - Get all drivers
- `GET /api/drivers/available` - Get available drivers
- `POST /api/drivers` - Create new driver

### Real-time
- `GET /api/sse/orders` - Server-Sent Events for live updates

## 🗄️ Database

Uses MySQL with Sequelize ORM. Database auto-syncs in development mode.

## 🔐 Authentication

JWT-based authentication with bcrypt password hashing.

Default admin: `admin@vahtook.com` / `admin123`