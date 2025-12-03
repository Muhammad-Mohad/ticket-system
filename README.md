# SkyDesk Flight Booking System

## Overview

SkyDesk is a comprehensive flight booking and management system built with a modern tech stack. The application provides a complete solution for flight reservations, user management, and administrative operations.

## System Architecture

### Technology Stack

**Frontend**
- React 19.2.0
- Electron (Desktop Application)
- React Router DOM for navigation
- Tailwind CSS for styling
- Vite as build tool

**Backend**
- Java 21
- Spring Boot 3.2.0
- Spring JDBC for database operations
- PostgreSQL database
- Maven for dependency management

**Database**
- Supabase (PostgreSQL)
- Row Level Security (RLS) enabled
- Comprehensive schema with triggers and functions

## Project Structure

```
ticket-system/
├── skydesk-backend/          # Spring Boot backend application
│   ├── src/main/java/com/skydesk/
│   │   ├── controller/       # REST API endpoints
│   │   ├── service/          # Business logic layer
│   │   ├── model/            # Data models
│   │   └── MainApplication.java
│   └── src/main/resources/
│       └── application.properties
│
├── skydesk-frontend/         # React + Electron frontend
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Application pages
│   │   └── utils/            # Utility functions
│   ├── public/               # Static assets
│   └── main.js               # Electron main process
│
└── supabase-schema.sql       # Database schema definition
```

## Features

### User Features
- User registration and authentication
- Flight search and booking
- Booking management (view, cancel)
- User profile management
- Password reset functionality
- Customer support ticket submission

### Admin Features
- Flight management (create, update, delete)
- Route management
- Promotional discount codes
- Cancellation policy management
- Booking statistics and reports
- Flight performance analytics

### System Features
- Real-time seat availability tracking
- Automated email notifications
- Secure payment processing
- Discount code validation
- Booking cancellation with refund calculation
- Support ticket system

## Database Schema

### Core Tables

**users**
- User authentication and profile information
- Roles: admin, user, support

**flights**
- Flight schedules and details
- Seat availability tracking
- Pricing information

**bookings**
- Reservation records
- Passenger details
- Payment status

**seats**
- Individual seat tracking
- Occupancy status

**discount_codes**
- Promotional codes
- Usage tracking and limits

**cancellation_policies**
- Refund rules
- Time-based cancellation fees

**support_tickets**
- Customer support requests
- Status tracking

## API Endpoints

### Authentication
```
POST   /api/auth/login
POST   /api/auth/signup
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
POST   /api/auth/change-password-by-id
```

### Flights
```
GET    /api/flights/all
GET    /api/flights/search
GET    /api/flights/{id}
POST   /api/admin/flights
PUT    /api/admin/flights/{id}
DELETE /api/admin/flights/{id}
```

### Bookings
```
GET    /api/bookings/user/{userId}
POST   /api/bookings
PUT    /api/bookings/{id}/cancel
GET    /api/bookings/{id}
```

### Admin Operations
```
GET    /api/admin/routes
POST   /api/admin/routes
PUT    /api/admin/routes/{id}
DELETE /api/admin/routes/{id}

GET    /api/admin/discounts
POST   /api/admin/discounts
PUT    /api/admin/discounts/{id}
DELETE /api/admin/discounts/{id}

GET    /api/admin/policies/cancellation
POST   /api/admin/policies/cancellation
PUT    /api/admin/policies/cancellation/{id}
DELETE /api/admin/policies/cancellation/{id}

GET    /api/admin/statistics/bookings
GET    /api/admin/reports/flight-performance
```

### Support
```
POST   /api/notifications/support
GET    /api/support/tickets/user/{userId}
```

## Installation and Setup

### Prerequisites
- Java Development Kit (JDK) 21
- Node.js 18 or higher
- PostgreSQL database (or Supabase account)
- Maven 3.6+

### Backend Setup

1. Navigate to the backend directory:
```bash
cd skydesk-backend
```

2. Configure database connection in `application.properties`:
```properties
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
```

3. Create a `.env` file in the backend root:
```
DB_URL=jdbc:postgresql://your-db-host:5432/your-database
DB_USERNAME=your-username
DB_PASSWORD=your-password
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

4. Run the application:
```bash
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd skydesk-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```
VITE_API_URL=http://localhost:8080/api
```

4. Start the development server:
```bash
npm run dev
```

The application will open as an Electron desktop app.

### Database Setup

1. Create a Supabase project or PostgreSQL database

2. Execute the schema file:
```bash
psql -U your-username -d your-database -f supabase-schema.sql
```

3. Verify tables are created:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

## Configuration

### Environment Variables

**Backend (.env)**
```
DB_URL=jdbc:postgresql://host:port/database
DB_USERNAME=username
DB_PASSWORD=password
MAIL_USERNAME=email@example.com
MAIL_PASSWORD=app-password
```

**Frontend (.env)**
```
VITE_API_URL=http://localhost:8080/api
```

### Email Configuration

The system uses Gmail SMTP for sending emails. To configure:

1. Enable 2-factor authentication on your Gmail account
2. Generate an app-specific password
3. Add credentials to backend `.env` file

## User Roles and Permissions

### Admin
- Full system access
- Manage flights, routes, and policies
- View all bookings and statistics
- Assign support tickets

### User
- Search and book flights
- View personal bookings
- Submit support tickets
- Manage profile

### Support
- View assigned tickets
- Respond to customer queries
- Update ticket status

## Security Features

- Password hashing for user accounts
- Row Level Security (RLS) on database
- CORS configuration for API security
- Secure password reset with time-limited tokens
- Input validation on all forms

## Business Logic

### Booking Process
1. User searches for flights
2. System checks seat availability
3. User selects seats and enters passenger details
4. Discount code applied (if valid)
5. Booking created atomically
6. Seats marked as occupied
7. Confirmation email sent

### Cancellation Process
1. User requests cancellation
2. System checks cancellation policy
3. Refund amount calculated based on time before departure
4. Booking status updated
5. Seats freed
6. Refund processed

### Discount Code Validation
- Check expiration date
- Verify usage limits
- Validate minimum purchase amount
- Apply maximum discount cap
- Track usage per user

## Testing

### Default Test Credentials

**Admin Account**
```
Username: admin
Password: admin123
Email: admin@skybook.com
```

**Test Users**
```
Username: haider
Password: 123456

Username: izen
Password: 123456
```

## Troubleshooting

### Common Issues

**Backend won't start**
- Verify Java 21 is installed: `java -version`
- Check database connection in `.env`
- Ensure PostgreSQL is running

**Frontend build errors**
- Clear node_modules: `rm -rf node_modules && npm install`
- Check Node.js version: `node -v`
- Verify `.env` file exists

**Database connection failed**
- Verify database credentials
- Check if database server is running
- Ensure firewall allows connection

**Email not sending**
- Verify Gmail app password is correct
- Check SMTP settings in application.properties
- Ensure 2FA is enabled on Gmail account

## Performance Optimization

- Database indexes on frequently queried columns
- Connection pooling for database
- Lazy loading for large datasets
- Caching for static data
- Optimized SQL queries with proper joins

## Maintenance

### Database Cleanup
```sql
-- Remove expired password reset tokens
SELECT cleanup_expired_tokens();

-- Cancel unpaid bookings
SELECT cancel_unpaid_bookings();
```

### Backup Recommendations
- Daily database backups
- Weekly full system backups
- Store backups in secure location
- Test restore procedures regularly

## License

This project is developed for educational purposes as part of the Software Design and Architecture course at FAST National University.

## Support

For technical support or questions, please contact the development team or submit a support ticket through the application.

---

**Version:** 1.0.0  
**Last Updated:** December 2025  
**Developed by:** SkyDesk Development Team
