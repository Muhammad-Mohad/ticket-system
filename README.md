# TicketFlow - Desktop Ticket Reservation System

A professional desktop application for flight ticket reservation and management, built with **Java Spring Boot** backend and **Electron + React** frontend.

## 🖥️ Is This a Desktop Application?

**YES, 100% Desktop Application!**

You're seeing it in a browser during development because:
- **Electron** uses Chromium (the browser engine) to render the UI
- During development (`npm run dev`), we run React in a browser for faster development
- When you build the final app (`npm run electron:build`), it becomes a **standalone .exe file**
- The final app runs as a **native desktop application** - no browser needed!

**Popular apps using Electron**: VS Code, Slack, Discord, Microsoft Teams, Spotify

---

## ✨ Features Implemented

### User Management
- ✅ User registration with personal details
- ✅ Login with username/email and password
- ✅ Password reset functionality (UI ready)
- ✅ Profile management and updates
- ✅ Role-based access (Admin, User)

### Ticket Booking
- ✅ Search flights by date, origin, destination
- ✅ Graphical seat selection interface
- ✅ Single and multiple ticket booking
- ✅ Unique booking ID generation
- ✅ Real-time seat availability

### Payment & Pricing
- ✅ Automatic fare calculation
- ✅ Payment confirmation system
- ✅ Booking cancellation with refund
- ✅ Discount code support (UI ready)

### Ticket Management
- ✅ E-ticket generation
- ✅ Ticket cancellation before departure
- ✅ Booking history view
- ✅ Filter bookings (upcoming, past, cancelled)

### Admin Panel
- ✅ Add/update/delete flights
- ✅ Manage seat availability
- ✅ View booking statistics
- ✅ Set cancellation policies
- ✅ Manage promotional codes

### Notifications & Support
- ✅ Booking confirmations
- ✅ Departure reminders (UI ready)
- ✅ Schedule change notifications (UI ready)
- ✅ Customer support contact form (UI ready)

---

## 🛠️ Technology Stack

### Backend
- **Java 21** with Spring Boot 3.2.0
- **SQLite** database
- **RESTful API** architecture
- **Maven** for dependency management

### Frontend
- **Electron** for desktop application
- **React 19** for UI components
- **Tailwind CSS** for styling
- **React Router** for navigation

---

## 📋 Prerequisites

- **Java 21 (JDK)** - [Download](https://www.oracle.com/java/technologies/downloads/#java21)
- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)

---

## 🚀 How to Run

### Step 1: Start the Backend

Open a terminal in the project root directory:

```powershell
# Windows (PowerShell)
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"  # Adjust path if needed
.\mvnw clean package
java -jar target/demo-1.0.0.jar
```

The backend will start on `http://localhost:8080`

### Step 2: Start the Frontend (Desktop App)

Open a **new terminal** in the `frontend` directory:

```bash
cd frontend
npm install  # Only needed the first time
npm run dev
```

This will:
1. Start the React development server
2. Launch the Electron desktop window automatically

---

## 📱 Application Pages

### User Pages
- **Login** - User authentication
- **Signup** - New user registration
- **Dashboard** - Overview of bookings and stats
- **Find Tickets** - Search for available flights
- **Booking Page** - Seat selection and passenger info
- **My Bookings** - View and manage tickets
- **Profile** - Update account information

### Admin Pages
- **Admin Panel** - Manage flights, users, and system settings

---

## 🎨 Design Philosophy

The UI follows a **professional, clean design** inspired by modern booking platforms:
- **Blue color scheme** (not overly colorful)
- **Clean white backgrounds** with subtle borders
- **Professional typography** (Inter font)
- **Intuitive navigation** with sidebar
- **Responsive layouts**

---

## 🔧 Development

### Backend API Endpoints

```
Auth:
POST   /api/auth/login
POST   /api/auth/signup

Flights:
GET    /api/flights/all
GET    /api/flights/search?origin=X&destination=Y&date=Z
GET    /api/flights/{id}
GET    /api/flights/{id}/occupied-seats

Bookings:
POST   /api/bookings
GET    /api/bookings/user/{userId}
POST   /api/bookings/{id}/cancel
```

### Project Structure

```
ticket-system/
├── src/main/java/com/example/demo/
│   ├── MainApplication.java
│   ├── controller/
│   │   ├── AuthController.java
│   │   ├── FlightController.java
│   │   └── BookingController.java
│   ├── service/
│   │   ├── AuthService.java
│   │   ├── FlightService.java
│   │   └── BookingService.java
│   └── model/
│       ├── User.java
│       ├── Flight.java
│       └── Booking.java
├── frontend/
│   ├── main.js (Electron main process)
│   ├── src/
│   │   ├── App.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── SearchFlights.jsx
│   │   │   ├── BookingPage.jsx
│   │   │   ├── MyBookings.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── AdminPanel.jsx
│   │   └── components/
│   │       └── Sidebar.jsx
│   └── package.json
└── data.db (SQLite database)
```

---

## 📦 Building for Production

To create a standalone desktop application:

```bash
cd frontend
npm run electron:build
```

This will create an executable file in `frontend/dist/` that you can distribute.

---

## 🐛 Troubleshooting

### Backend won't start
- Ensure JAVA_HOME is set correctly
- Check if port 8080 is available
- Verify Java 21 is installed: `java -version`

### Frontend won't start
- Delete `node_modules` and run `npm install` again
- Ensure backend is running on port 8080
- Check Node.js version: `node -v` (should be v18+)

### Database errors
- The database is created automatically on first run
- If issues persist, delete `data.db` and restart the backend

---

## 👥 Default Users

The system creates a default admin user on first run:
- **Username**: admin
- **Password**: admin123

---

## 📄 License

This project is created for educational purposes.

---

## 🤝 Support

For issues or questions, please contact the development team.
