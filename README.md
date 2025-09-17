# Vahtook Admin Panel

A modern, full-stack admin panel for Vahtook logistics platform built with Next.js, Node.js, and MySQL.

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v16 or higher)
- **MySQL** database
- **npm** or **yarn** package manager

### One-Command Setup
```bash
# Start both backend and admin panel
./start-both-servers.bat
```

Then open: http://localhost:3000

**Default Admin Login:**
- Username: `admin@vahtook.com`
- Password: `admin123`

---

## 📁 Project Structure

```
vahtook-project/
├── backend/              # Node.js Express API Server
│   ├── config/          # Database configuration
│   ├── controllers/     # API route handlers
│   ├── middleware/      # Authentication & security
│   ├── models/         # Sequelize database models
│   ├── routes/         # API endpoints
│   ├── .env           # Environment variables
│   ├── server.js      # Main server file
│   └── package.json   # Backend dependencies
│
├── admin-panel/         # Next.js Frontend Application
│   ├── src/
│   │   ├── app/        # Next.js 13+ App Router
│   │   ├── components/ # Reusable React components
│   │   └── lib/        # Utilities and API client
│   ├── public/         # Static assets
│   ├── .env.local     # Frontend environment variables
│   └── package.json   # Frontend dependencies
│
├── frontend/           # Public website (separate from admin)
└── start-both-servers.bat  # Startup script
```

---

## 🛠 Manual Setup

### 1. Database Setup
1. Create a MySQL database named `vahtook_db`
2. Update backend `.env` file with your database credentials

### 2. Backend Setup
```bash
cd backend
npm install
npm start
```
**Backend runs on:** http://localhost:5555

### 3. Admin Panel Setup
```bash
cd admin-panel
npm install
npm run dev
```
**Admin Panel runs on:** http://localhost:3000

---

## 🎨 Design System

### Color Palette
- **Primary Orange:** `#EB9900` (Vahtook brand color)
- **Primary Dark:** `#CC8400`
- **Primary Light:** `#FFB333`
- **Background:** `#FAFAFA`
- **Cards:** `#FFFFFF`

### Features
- ✅ Responsive design (mobile-first)
- ✅ Modern CSS Grid layout
- ✅ Clean Vahtook branding
- ✅ Dark/light theme support
- ✅ Real-time updates via SSE

---

## 📡 API Documentation

### Base URL
```
http://localhost:5555/api
```

### Authentication
```javascript
// Login
POST /auth/login
Body: { email: "admin@vahtook.com", password: "admin123" }

// Get session
GET /auth/session
Headers: { Authorization: "Bearer <token>" }
```

### Orders API
```javascript
// Get all orders
GET /orders
Query: ?limit=10&sortBy=createdAt&sortOrder=DESC

// Get order statistics
GET /orders/stats

// Get order by ID
GET /orders/:id

// Update order status
PUT /orders/:id
Body: { status: "confirmed" }

// Assign driver to order
PUT /orders/:id/assign-driver
Body: { driverId: 1 }
```

### Drivers API
```javascript
// Get all drivers
GET /drivers

// Get available drivers
GET /drivers/available

// Create new driver
POST /drivers
Body: { name: "Driver Name", phone: "+1234567890", vehicleType: "bike" }
```

### Real-time Updates
```javascript
// Server-Sent Events
GET /sse/orders
// Receives real-time order updates
```

---

## 🔧 Environment Variables

### Backend (.env)
```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=vahtook_db
DB_USER=your_username
DB_PASS=your_password

# Server
PORT=5555
NODE_ENV=development

# Authentication
JWT_SECRET=your_jwt_secret_key
```

### Admin Panel (.env.local)
```env
# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret

# Backend API
NEXT_PUBLIC_BACKEND_URL=http://127.0.0.1:5555
```

---

## 🏗 Architecture Overview

### Tech Stack
- **Frontend:** Next.js 15.5.2, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express.js, Sequelize ORM
- **Database:** MySQL
- **Authentication:** NextAuth.js with JWT
- **Styling:** Custom CSS with Vahtook branding

### Data Flow
```
Browser → Admin Panel (Next.js) → API (Express) → Database (MySQL)
        ← Real-time SSE ←
```

### Key Components
1. **DashboardLayout** - Main layout with sidebar navigation
2. **Dashboard Page** - Statistics and recent orders overview
3. **Orders Page** - Complete order management interface
4. **API Client** - Axios-based client with authentication

---

## 🎯 Features

### Dashboard
- **Order Statistics:** Total, today's, pending, in-transit, delivered
- **Recent Orders:** Last 5 orders with status
- **Real-time Updates:** Live order status changes
- **Responsive Design:** Works on desktop, tablet, mobile

### Order Management
- **Order Listing:** Paginated, searchable, filterable
- **Status Updates:** Easy status change workflow
- **Driver Assignment:** Assign available drivers to orders
- **Order Details:** Complete order information view

### Authentication
- **Secure Login:** Admin-only access with JWT
- **Session Management:** Persistent login sessions
- **Role-based Access:** Admin role verification

---

## 🚦 Development Workflow

### 1. Starting Development
```bash
# Start both servers
./start-both-servers.bat

# Or start individually:
cd backend && npm start
cd admin-panel && npm run dev
```

### 2. Making Changes
- **Backend changes:** Server auto-restarts with nodemon
- **Frontend changes:** Hot reload with Next.js Fast Refresh

### 3. Testing
- **API Testing:** Use tools like Postman or Thunder Client
- **Frontend Testing:** Browser DevTools and React DevTools

### 4. Database Changes
- **Models:** Update Sequelize models in `backend/models/`
- **Migrations:** Database auto-syncs in development mode

---

## 🔍 Troubleshooting

### Common Issues

**1. Connection Refused Error**
```bash
# Check if servers are running
netstat -an | findstr :3000  # Admin panel
netstat -an | findstr :5555  # Backend
```

**2. Database Connection Error**
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure `vahtook_db` database exists

**3. Authentication Issues**
- Clear browser cookies/localStorage
- Check JWT_SECRET in backend `.env`
- Verify admin user exists in database

**4. API Network Errors**
- Use `127.0.0.1` instead of `localhost` if facing issues
- Check Windows Firewall settings
- Verify CORS configuration in backend

### Debug Mode
```bash
# Backend with debug logs
cd backend
DEBUG=* npm start

# Frontend with verbose logging
cd admin-panel
npm run dev
```

---

## 📱 Mobile Responsiveness

The admin panel is fully responsive:
- **Mobile:** Collapsible sidebar, touch-friendly buttons
- **Tablet:** Optimized layout for medium screens
- **Desktop:** Full sidebar navigation, multi-column layout

---

## 🔐 Security Features

- **JWT Authentication:** Secure token-based auth
- **Password Hashing:** bcrypt for password security
- **CORS Protection:** Configured for allowed origins
- **Rate Limiting:** API request limiting
- **Input Validation:** Server-side data validation

---

## 📊 Performance

- **Fast Loading:** Next.js optimized builds
- **Real-time Updates:** Efficient SSE implementation
- **Database Optimization:** Indexed queries
- **Caching:** Browser and server-side caching

---

## 🤝 Contributing

### Code Style
- **TypeScript:** Strict type checking enabled
- **ESLint:** Linting rules enforced
- **Prettier:** Code formatting (if configured)
- **Conventions:** React functional components, async/await

### Git Workflow
```bash
# Feature development
git checkout -b feature/your-feature-name
git commit -m "Add: your feature description"
git push origin feature/your-feature-name
```

---

## 📞 Support

For technical issues or questions:
1. Check this README first
2. Review the troubleshooting section
3. Check browser console for errors
4. Verify server logs for backend issues

---

## 🚀 Deployment

### Production Checklist
- [ ] Update environment variables for production
- [ ] Configure production database
- [ ] Set up SSL certificates
- [ ] Configure reverse proxy (Nginx/Apache)
- [ ] Set up monitoring and logging
- [ ] Test all functionality in production environment

---

*Last updated: September 17, 2025*