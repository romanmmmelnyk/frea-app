# FREA App Startup Guide

This guide explains how to start both the frontend and backend servers.

## 🚀 Quick Start

### Option 1: Using Startup Scripts (Recommended)

```bash
# Terminal 1: Start Backend (Port 3000)
cd frea-v3
./start-dev.sh

# Terminal 2: Start Frontend (Port 3004)
cd frea-client
./start-dev.sh
```

### Option 2: Manual Commands

```bash
# Terminal 1: Start Backend (Port 3000)
cd frea-v3
npm run start:dev

# Terminal 2: Start Frontend (Port 3004)
cd frea-client
npm run dev
```

## 🌐 Port Configuration

- **Backend API**: `http://localhost:3000`
- **Frontend App**: `http://localhost:3004`
- **Swagger Docs**: `http://localhost:3000/api/docs`

## 📋 Prerequisites

Make sure you have:
- Node.js 18+ installed
- npm or yarn package manager
- All dependencies installed (`npm install` in both directories)

## 🔧 Environment Variables

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### Backend (.env)
```env
FRONTEND_URL=http://localhost:3004
```

### Configuration Files
The frontend is configured to connect to the backend on port 3000 by default. If you need to change this, update:

```bash
# In frea-client/src/lib/config.ts
baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
```

## 🚨 Troubleshooting

### Port Already in Use
If you get a "port already in use" error:

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Kill process on port 3004
lsof -ti:3004 | xargs kill -9
```

### CORS Issues
If you get "Fetch API cannot load due to access control checks":

1. **Restart both servers** after making changes
2. **Check CORS configuration** in backend logs
3. **Test CORS** using the test file: `frea-client/test-cors.html`
4. **Verify ports** are correct (Backend: 3000, Frontend: 3004)

### Dependencies Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📱 Access URLs

Once both servers are running:
- **Frontend**: Open `http://localhost:3004` in your browser
- **Backend API**: Available at `http://localhost:3000`
- **Authentication**: Sign up/sign in at `http://localhost:3004/auth/signup` or `http://localhost:3004/auth/signin`
- **Google OAuth**: Available on both signup and signin pages

## 🔐 Google OAuth Setup

To enable Google OAuth:

1. **Configure Google OAuth** in your backend environment
2. **Set FRONTEND_URL** in backend `.env` file
3. **Users can click "Continue with Google"** on auth pages
4. **Automatic redirect** to `/app` after successful authentication
