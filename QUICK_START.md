# 🚀 Quick Start Guide - TicketFlow Desktop App

## ✅ Current Status

Your backend is **already running** on `http://localhost:8080` ✓

---

## 📱 To See Your Desktop Application:

The frontend is currently running in your browser. To see it as a **desktop application**:

### Option 1: Restart Frontend (Recommended)

1. **Stop the current frontend** (press `Ctrl+C` in the terminal running `npm run dev`)

2. **Restart it** to launch Electron:
   ```bash
   cd frontend
   npm run dev
   ```

This will open a **desktop window** (not browser) with your application.

---

## 🎯 What You'll See

When the Electron window opens, you'll see:

1. **Login Page** - Professional blue-themed login
2. After login → **Dashboard** with:
   - Stats cards (Total Bookings, Upcoming Trips, Total Spent)
   - Quick action buttons
   - Recent bookings list
3. **Sidebar Navigation**:
   - Dashboard
   - Find Tickets
   - My Bookings
   - Profile
   - Admin Panel (if admin user)

---

## 👤 Test Users

### Default Admin Account
- **Username**: `admin`
- **Email**: `admin@ticketflow.com`
- **Password**: `admin123`

### Create Your Own User
Click "Create Account" on the login page

---

## 🧪 Testing the Application

### 1. User Flow
```
Login → Dashboard → Find Tickets → Search Flights → 
Book Flight → Select Seat → Enter Passenger Info → 
Confirm Booking → View in My Bookings
```

### 2. Admin Flow
```
Login as admin → Admin Panel → Add New Flight → 
View in Find Tickets → Book as regular user
```

---

## 📸 Pages Overview

| Page | What You Can Do |
|------|----------------|
| **Login** | Sign in with username/email |
| **Signup** | Create new account |
| **Dashboard** | View stats and recent bookings |
| **Find Tickets** | Search flights by origin, destination, date |
| **Booking Page** | Select seat (60 seats grid), enter passenger info |
| **My Bookings** | View all bookings, filter by status, cancel tickets |
| **Profile** | Update account info, change password |
| **Admin Panel** | Add flights, manage system (admin only) |

---

## 🎨 UI Features

- ✅ **Clean Design** - Professional blue theme (not overly colorful)
- ✅ **Sidebar Navigation** - Consistent across all pages
- ✅ **Responsive** - Works on different screen sizes
- ✅ **Real-time Updates** - Seat availability, booking status
- ✅ **Form Validation** - Error messages and loading states
- ✅ **Professional Typography** - Inter font family

---

## 🔧 Troubleshooting

### Frontend won't open as desktop app?
```bash
# Make sure you're in the frontend directory
cd frontend

# Reinstall dependencies
npm install

# Run again
npm run dev
```

### Backend connection errors?
- Check if backend is running: `http://localhost:8080`
- Look for "Started MainApplication" in backend terminal

### Can't login?
- Create a new account via Signup page
- Or use default admin credentials above

---

## 📦 Building Standalone App

When ready to distribute:

```bash
cd frontend
npm run electron:build
```

This creates a `.exe` file in `frontend/dist/` that runs **without needing a browser**.

---

## 🎯 Key Differences from JavaFX Version

| Aspect | Before (JavaFX) | Now (Electron) |
|--------|----------------|----------------|
| **UI Technology** | FXML + CSS | React + Tailwind |
| **Architecture** | Monolithic | Client-Server |
| **Backend** | Embedded in app | Separate REST API |
| **Distribution** | JAR file | EXE file |
| **Development** | JavaFX Scene Builder | React Components |
| **Styling** | JavaFX CSS | Tailwind CSS |

---

## ✨ Next Steps

1. **Test all features** - Login, search, book, cancel
2. **Try admin panel** - Add a flight and book it
3. **Customize** - Change colors, add features
4. **Build** - Create standalone .exe for distribution

---

## 📞 Need Help?

Check these files:
- `README.md` - Full documentation
- `TRANSFORMATION_COMPLETE.md` - What was changed
- Backend logs - Check terminal running Java
- Frontend logs - Check Electron DevTools (F12)

---

**Enjoy your new desktop application! 🎉**
