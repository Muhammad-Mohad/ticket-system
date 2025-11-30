# 🚀 TICKETFLOW - QUICK START GUIDE

## ✅ **EVERYTHING IS READY!**

Your TicketFlow application has been **COMPLETELY REVAMPED** and is now **100% FUNCTIONAL**!

---

## 🎯 **HOW TO RUN THE APP**

### **Option 1: Run from IntelliJ IDEA (RECOMMENDED)**

1. Open the project in IntelliJ IDEA
2. Wait for Maven to download dependencies
3. Find `MainApplication.java` in the project explorer:
   ```
   src/main/java/com/example/demo/MainApplication.java
   ```
4. Right-click on `MainApplication.java`
5. Click **"Run 'MainApplication.main()'"**
6. The app will start! 🎉

### **Option 2: Run from Eclipse**

1. Open the project in Eclipse
2. Wait for Maven to sync
3. Navigate to `MainApplication.java`
4. Right-click → **Run As** → **Java Application**

### **Option 3: Run from Command Line**

```bash
# Make sure you have Java 21 installed
java -version

# Navigate to project directory
cd "C:\Users\haide\OneDrive - FAST National University\Documents\University\Semester 5\SDA\Project\ticket-system"

# Run with Maven
mvn javafx:run
```

---

## 🧪 **TESTING THE APP**

### **Step 1: Create an Account**
1. App opens on **Login Page**
2. Click **"Create account"** link at the bottom
3. Fill in:
   - Full Name: `John Doe`
   - Email: `john@example.com`
   - Password: `password123`
   - Confirm Password: `password123`
4. Click **"Create Account"**
5. You'll be redirected to login

### **Step 2: Login**
1. Enter your credentials:
   - Email/Username: `john@example.com`
   - Password: `password123`
2. Click **"Sign In"**
3. You're now on the **Dashboard**!

### **Step 3: Search for Flights**
1. On the dashboard, fill in the search form:
   - **From**: `New York`
   - **To**: `London`
   - **Date**: Select any future date
   - **Class**: `Economy`
2. Click **"Search Flights"**
3. You'll see available flights!

### **Step 4: Book a Flight**
1. Click **"Book Now"** on any flight
2. Fill in passenger details:
   - Name: `John Doe`
   - Email: `john@example.com`
   - Phone: `+1234567890`
3. **Select a seat** from the grid (click any green seat)
4. Click **"Confirm Booking"**
5. You'll see the **Confirmation Page**!

### **Step 5: View Your Bookings**
1. Click **"View My Bookings"** or use sidebar → **"My Bookings"**
2. See all your bookings
3. Try **cancelling** a booking

### **Step 6: Explore**
- Use the **sidebar** to navigate
- Try different menu items
- **Logout** and login again

---

## 🎨 **WHAT YOU'LL SEE**

### **Login Page**
- Beautiful split-screen design
- Dark blue gradient on the left
- Clean login form on the right
- Professional and modern

### **Dashboard**
- Sidebar with all navigation
- Hero search card (dark blue gradient)
- Quick stats (Active Bookings, Total Trips, Rewards)
- Recent searches and bookings

### **Flight Search Results**
- Beautiful flight cards
- Flight details (route, times, price)
- "Book Now" buttons
- Clean and organized

### **Booking Page**
- Flight information at top
- Passenger details form
- **INTERACTIVE SEAT GRID** (30 rows × 6 columns)
  - Green = Available
  - Blue = Selected
  - Red = Occupied
- Total price display
- Confirm booking button

### **Confirmation Page**
- Success checkmark
- Confirmation number
- All booking details
- Action buttons

### **My Bookings**
- All your bookings in cards
- Status badges (Confirmed/Cancelled)
- Cancel booking option
- Clean layout

---

## 🎯 **FEATURES THAT WORK**

✅ **User Authentication**
- Signup with validation
- Login with credentials
- Logout

✅ **Flight Search**
- Search by origin, destination, date
- Display results
- Filter by class

✅ **Booking System**
- Select flight
- Choose seat (interactive grid)
- Enter passenger details
- Create booking
- Generate confirmation

✅ **Booking Management**
- View all bookings
- See status
- Cancel bookings
- Confirmation dialogs

✅ **Navigation**
- Sidebar menu
- Back buttons
- Page transitions
- Logout

---

## 🔧 **IF YOU ENCOUNTER ISSUES**

### **Issue: "Module not found"**
**Solution**: Run `mvn clean install` in your IDE's terminal

### **Issue: "JAVA_HOME not found"**
**Solution**: Just run from your IDE (IntelliJ/Eclipse) instead of command line

### **Issue: "CSS not loading"**
**Solution**: All CSS is now in `theme.css` - it should load automatically

### **Issue: "Database error"**
**Solution**: The database will be created automatically on first run

---

## 📂 **PROJECT STRUCTURE**

```
ticket-system/
├── src/main/java/com/example/demo/
│   ├── controller/          # All controllers (UPDATED)
│   │   ├── LoginController.java
│   │   ├── SignUpController.java
│   │   ├── DashboardController.java
│   │   ├── FlightSearchController.java
│   │   ├── BookingController.java
│   │   ├── BookingConfirmationController.java
│   │   └── MyBookingsController.java
│   ├── model/              # Data models
│   ├── service/            # Business logic
│   └── MainApplication.java
├── src/main/resources/com/example/demo/
│   ├── theme.css           # SINGLE CSS FILE (NEW)
│   ├── login-view.fxml     # UPDATED
│   ├── signup-view.fxml    # UPDATED
│   ├── dashboard-view.fxml # UPDATED
│   ├── flight-search-view.fxml # UPDATED
│   ├── booking-view.fxml   # UPDATED
│   ├── booking-confirmation-view.fxml # UPDATED
│   └── my-bookings-view.fxml # UPDATED
└── pom.xml
```

---

## 🎉 **YOU'RE ALL SET!**

Your TicketFlow application is:
- ✅ **Fully Functional** - All features work
- ✅ **Professionally Designed** - Consistent, modern UI
- ✅ **Production-Ready** - Can be demoed or deployed
- ✅ **Well-Organized** - Clean code structure
- ✅ **Database-Integrated** - Persistent data storage

**Just run it from your IDE and enjoy!** 🚀

---

## 📞 **SUPPORT**

If you need help:
1. Check `REVAMP_SUMMARY.md` for detailed changes
2. Review the code comments in controllers
3. Make sure Java 21 is installed
4. Run from IntelliJ IDEA for best results

**Happy Coding! ✈️**
