# Vahtook Admin Panel

Modern Next.js admin dashboard for managing Vahtook logistics operations.

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Runs on: **http://localhost:3000**

**Login:** `admin@vahtook.com` / `admin123`

## 📁 Structure

```
admin-panel/
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── dashboard/       # Dashboard pages
│   │   ├── login/          # Authentication
│   │   ├── globals.css     # Global styles
│   │   └── layout.tsx      # Root layout
│   ├── components/         # React components
│   │   ├── DashboardLayout.tsx
│   │   └── Providers.tsx
│   └── lib/
│       ├── api.ts          # API client
│       └── auth.ts         # Auth configuration
├── public/                 # Static assets
├── .env.local             # Environment variables
└── package.json
```

## 🎨 Features

- **Dashboard:** Order statistics and recent orders
- **Order Management:** Full CRUD operations with status updates
- **Driver Management:** Assign drivers to orders
- **Real-time Updates:** Live order status changes via SSE
- **Responsive Design:** Mobile-first approach
- **Vahtook Branding:** Custom #EB9900 color scheme

## 🔧 Environment Setup

Create `.env.local`:
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret
NEXT_PUBLIC_BACKEND_URL=http://127.0.0.1:5555
```

## 🏗️ Tech Stack

- **Framework:** Next.js 15.5.2 with App Router
- **Language:** TypeScript
- **Styling:** Custom CSS with CSS variables
- **Authentication:** NextAuth.js
- **HTTP Client:** Axios
- **Icons:** Lucide React

## 📱 Pages

- `/login` - Admin authentication
- `/dashboard` - Main dashboard with statistics
- `/dashboard/orders` - Order management interface
- `/dashboard/drivers` - Driver management (coming soon)
- `/dashboard/analytics` - Analytics dashboard (coming soon)

## 🎯 Components

- **DashboardLayout** - Main layout with sidebar navigation
- **Providers** - NextAuth session provider
- **API Client** - Axios instance with auth interceptors

## 🔐 Authentication

Uses NextAuth.js with custom credentials provider connecting to the backend API.
