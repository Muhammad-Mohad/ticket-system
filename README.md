# SkyDesk - Flight Ticket Booking System

A modern, full-stack flight ticket booking application built with Spring Boot and React.

## 🚀 Features

- **User Authentication** - Secure login and signup with password reset functionality
- **Flight Search** - Search for flights by origin, destination, and date
- **Seat Selection** - Interactive seat map for choosing preferred seats
- **Booking Management** - View and manage your bookings
- **Payment Processing** - Secure payment with discount code support
- **Notifications** - Real-time notifications for booking updates
- **Admin Panel** - Manage flights, users, and system settings
- **Customer Support** - Contact form for customer inquiries

## 🛠️ Tech Stack

### Backend
- **Java 21**
- **Spring Boot 3.2.0**
- **PostgreSQL** (Supabase)
- **Spring JDBC**
- **Spring Mail**

### Frontend
- **React 18**
- **Vite**
- **React Router**
- **Tailwind CSS**
- **React Hot Toast**

## 📋 Prerequisites

- **Java 21** or higher
- **Node.js 18** or higher
- **PostgreSQL** database (or Supabase account)
- **Gmail account** (for email notifications)

## ⚙️ Environment Setup

**IMPORTANT:** Before running the application, you must set up environment variables for both backend and frontend.

📖 **See [ENV_SETUP.md](ENV_SETUP.md) for detailed setup instructions.**

### Quick Setup

1. **Backend Environment:**
   ```bash
   cd skydesk-backend
   cp .env.example .env
   # Edit .env with your database and email credentials
   ```

2. **Frontend Environment:**
   ```bash
   cd skydesk-frontend
   cp .env.example .env
   # Edit .env with your API URL (default: http://localhost:8080/api)
   ```

## 🚀 Running the Application

### Backend

1. Navigate to the backend directory:
   ```bash
   cd skydesk-backend
   ```

2. Install dependencies and run:
   ```bash
   ./mvnw clean install
   ./mvnw spring-boot:run
   ```

   The backend will start on `http://localhost:8080`

### Frontend

1. Navigate to the frontend directory:
   ```bash
   cd skydesk-frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

   The frontend will start on `http://localhost:5173`

## 📁 Project Structure

```
ticket-system/
├── skydesk-backend/          # Spring Boot backend
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   │           └── application.properties
│   ├── .env                  # Environment variables (not in git)
│   └── .env.example          # Environment template
│
├── skydesk-frontend/         # React frontend
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Page components
│   │   ├── utils/            # Utility functions
│   │   └── App.jsx           # Main app component
│   ├── .env                  # Environment variables (not in git)
│   └── .env.example          # Environment template
│
├── ENV_SETUP.md              # Environment setup guide
├── ENV_MIGRATION_SUMMARY.md  # Migration documentation
└── README.md                 # This file
```

## 🔐 Security

- All sensitive credentials are stored in `.env` files
- `.env` files are gitignored to prevent accidental commits
- Use `.env.example` files as templates
- Never commit real credentials to version control

## 📚 Documentation

- **[ENV_SETUP.md](ENV_SETUP.md)** - Detailed environment setup guide
- **[ENV_MIGRATION_SUMMARY.md](ENV_MIGRATION_SUMMARY.md)** - Environment migration documentation

## 🧪 Testing

### Backend Tests
```bash
cd skydesk-backend
./mvnw test
```

### Frontend Tests
```bash
cd skydesk-frontend
npm test
```

## 🏗️ Building for Production

### Backend
```bash
cd skydesk-backend
./mvnw clean package
java -jar target/demo-1.0.0.jar
```

### Frontend
```bash
cd skydesk-frontend
npm run build
```

The production build will be in the `dist/` directory.

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Verify your `.env` file has correct database credentials
   - Check if the database server is running

2. **API Calls Failing**
   - Ensure backend is running on port 8080
   - Check `VITE_API_URL` in frontend `.env`

3. **Email Not Sending**
   - Verify Gmail credentials in backend `.env`
   - Ensure you're using an App Password, not your regular password

For more troubleshooting tips, see [ENV_SETUP.md](ENV_SETUP.md#-troubleshooting).

## 🤝 Contributing

1. Clone the repository
2. Create a feature branch
3. Set up your `.env` files (see [ENV_SETUP.md](ENV_SETUP.md))
4. Make your changes
5. Test thoroughly
6. Submit a pull request

## 📄 License

This project is for educational purposes as part of the SDA course at FAST National University.

## 👥 Team

- **Course:** Software Design and Architecture (SDA)
- **Semester:** 5
- **Institution:** FAST National University

## 📞 Support

For issues or questions:
1. Check the [ENV_SETUP.md](ENV_SETUP.md) guide
2. Review the [ENV_MIGRATION_SUMMARY.md](ENV_MIGRATION_SUMMARY.md)
3. Contact the development team

---

**Note:** This application uses environment variables for configuration. Make sure to set up your `.env` files before running the application. See [ENV_SETUP.md](ENV_SETUP.md) for details.
