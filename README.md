# ✈️ TicketFlow - Premium Flight Booking System

A modern, production-ready desktop application for flight ticket booking built with JavaFX.

## 🎨 Features

### User Management
- ✅ User registration with email verification
- ✅ Secure login/logout system
- ✅ Password reset functionality
- ✅ Profile management
- ✅ Role-based access (Admin, Customer, Support)

### Ticket Booking
- ✅ Search flights by date, destination, and class
- ✅ Interactive seat selection with visual grid
- ✅ Single and multiple ticket booking
- ✅ Unique booking ID generation
- ✅ Real-time seat availability

### Payment & Pricing
- ✅ Dynamic fare calculation
- ✅ Multiple payment methods support
- ✅ Payment confirmation
- ✅ Discount code application
- ✅ Automatic booking cancellation on payment failure

### Ticket Management
- ✅ E-ticket generation
- ✅ Ticket cancellation (with policy rules)
- ✅ Booking history view
- ✅ Booking status tracking

### Admin Features
- ✅ Route and schedule management
- ✅ Real-time seat availability updates
- ✅ Booking statistics and reports
- ✅ Cancellation policy management
- ✅ Promotional code management

### Notifications & Support
- ✅ Departure reminders
- ✅ Schedule change notifications
- ✅ Customer support contact form
- ✅ 24/7 support access

## 🚀 How to Run

### Prerequisites
- Java 21 or higher
- Maven (or use the included Maven wrapper)

### Running the Application

#### Option 1: Using Your IDE (Recommended)
1. Open the project in IntelliJ IDEA or Eclipse
2. Let Maven download dependencies automatically
3. Run `MainApplication.java`

#### Option 2: Using Maven Command Line
```bash
# Navigate to project directory
cd ticket-system

# Run the application
./mvnw javafx:run
```

#### Option 3: Build and Run JAR
```bash
# Build the project
./mvnw clean package

# Run the JAR
java -jar target/demo-1.0.0.jar
```

## 🎯 Default Login Credentials

For testing purposes, you can create a new account or use:
- **Username**: (Create your own)
- **Password**: (Create your own)

## 🎨 UI Highlights

### Modern Design System
- **Dark Blue Professional Theme** - Inspired by leading travel booking platforms
- **Gradient Backgrounds** - Smooth color transitions for visual appeal
- **Card-Based Layout** - Clean, organized information display
- **Responsive Sidebar** - Persistent navigation across all views
- **Premium Typography** - Modern font hierarchy for readability

### Key Screens
1. **Login/Signup** - Split-screen design with animated gradients
2. **Dashboard** - Hero search card with quick stats
3. **Flight Search** - Beautiful flight cards with instant booking
4. **Seat Selection** - Interactive grid with visual feedback
5. **Booking Confirmation** - Professional confirmation page
6. **My Bookings** - Organized booking history with status badges

## 📁 Project Structure

```
ticket-system/
├── src/main/java/com/example/demo/
│   ├── controller/          # UI Controllers
│   ├── model/              # Data Models
│   ├── service/            # Business Logic
│   └── MainApplication.java
├── src/main/resources/com/example/demo/
│   ├── theme.css           # Main theme stylesheet
│   ├── *.fxml             # View definitions
│   └── data.db            # SQLite database
└── pom.xml                # Maven configuration
```

## 🛠️ Technologies Used

- **JavaFX 21** - Modern UI framework
- **SQLite** - Lightweight database
- **Maven** - Dependency management
- **Custom CSS** - Premium styling system

## 📝 Notes

- The application uses SQLite for data persistence
- All bookings are stored locally in `data.db`
- The UI is fully responsive and scales to different screen sizes
- Custom theme system provides consistent styling across all views

## 🎓 Academic Project

This is a university project for Software Design and Architecture (SDA) course.

**Institution**: FAST National University  
**Semester**: 5  
**Course**: SDA Project

---

**Enjoy your flight booking experience with TicketFlow! ✈️**
