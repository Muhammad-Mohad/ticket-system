# Ticket System - Complete Functionality Checklist

This document lists all the functionalities that should work with the Supabase backend integration.

## ✅ Prerequisites
- [ ] Supabase project created
- [ ] `supabase-schema.sql` executed in Supabase SQL Editor
- [ ] `application.properties` configured with correct credentials
- [ ] Backend running on `http://localhost:8080`
- [ ] Frontend running on `http://localhost:5173`

---

## 🔐 Authentication & User Management

### User Registration
- **Endpoint**: `POST /api/auth/signup`
- **Database Operations**:
  - Insert new user into `users` table
  - Auto-generate UUID for user ID
  - Hash password before storage
  - Set default role as 'user'
- **Expected Behavior**:
  - ✅ New user created with unique username and email
  - ✅ User data stored in Supabase
  - ❌ Duplicate username/email rejected

### User Login
- **Endpoint**: `POST /api/auth/login`
- **Database Operations**:
  - Query `users` table by username
  - Verify password hash
  - Return user object with UUID
- **Expected Behavior**:
  - ✅ Valid credentials return user data
  - ❌ Invalid credentials return 401 error

### Change Password
- **Endpoint**: `POST /api/auth/change-password-by-id`
- **Database Operations**:
  - Find user by UUID
  - Verify current password
  - Update password in `users` table
- **Expected Behavior**:
  - ✅ Password updated successfully
  - ❌ Wrong current password rejected

### Forgot Password
- **Endpoint**: `POST /api/auth/forgot-password`
- **Database Operations**:
  - Find user by email
  - Generate reset token
  - Insert token into `password_reset_tokens` table
  - Set expiration time
- **Expected Behavior**:
  - ✅ Token generated and stored
  - ✅ Token returned (in dev mode)

### Reset Password
- **Endpoint**: `POST /api/auth/reset-password`
- **Database Operations**:
  - Validate token from `password_reset_tokens`
  - Check expiration and usage status
  - Update user password
  - Mark token as used
- **Expected Behavior**:
  - ✅ Valid token resets password
  - ❌ Expired/used token rejected

### Validate Reset Token
- **Endpoint**: `POST /api/auth/validate-reset-token`
- **Database Operations**:
  - Query `password_reset_tokens` table
  - Check token validity and expiration
- **Expected Behavior**:
  - ✅ Valid token returns true
  - ❌ Invalid/expired token returns false

---

## ✈️ Flight Management

### Search Flights
- **Endpoint**: `GET /api/flights/search?origin=X&destination=Y&date=YYYY-MM-DD`
- **Database Operations**:
  - Query `flights` table with filters
  - Filter by origin, destination, and date
  - Return flights with available seats
- **Expected Behavior**:
  - ✅ Returns matching flights from Supabase
  - ✅ Shows flight details (number, times, price, seats)
  - ✅ Empty array if no matches

### Get All Flights
- **Endpoint**: `GET /api/flights/all`
- **Database Operations**:
  - Query all flights from `flights` table
  - Order by departure time
- **Expected Behavior**:
  - ✅ Returns all 10 sample flights
  - ✅ Includes all flight details

### Get Flight by ID
- **Endpoint**: `GET /api/flights/{uuid}`
- **Database Operations**:
  - Query `flights` table by UUID
- **Expected Behavior**:
  - ✅ Returns specific flight details
  - ❌ Returns null for invalid UUID

### Get Occupied Seats
- **Endpoint**: `GET /api/flights/{uuid}/occupied-seats`
- **Database Operations**:
  - Query `seats` table by flight UUID
  - Filter for occupied seats
- **Expected Behavior**:
  - ✅ Returns array of occupied seat numbers
  - ✅ Empty array for flights with no bookings

---

## 🎫 Booking Management

### Create Booking
- **Endpoint**: `POST /api/bookings`
- **Database Operations** (Transactional):
  1. Check seat availability in `seats` table
  2. Verify flight has available seats
  3. Insert booking into `bookings` table
  4. Mark seat as occupied in `seats` table
  5. Decrement `available_seats` in `flights` table
- **Expected Behavior**:
  - ✅ Booking created with UUID
  - ✅ Seat marked as occupied
  - ✅ Flight available seats decremented
  - ❌ Duplicate seat booking rejected
  - ❌ No available seats rejected

### Get User Bookings
- **Endpoint**: `GET /api/bookings/user/{userUuid}`
- **Database Operations**:
  - Query `bookings` table by user UUID
  - Order by booking date (descending)
- **Expected Behavior**:
  - ✅ Returns all user bookings
  - ✅ Includes booking details and status
  - ✅ Empty array for users with no bookings

### Cancel Booking
- **Endpoint**: `POST /api/bookings/{uuid}/cancel`
- **Database Operations** (Transactional):
  1. Find booking by UUID
  2. Update status to 'cancelled' in `bookings` table
  3. Free seat in `seats` table
  4. Increment `available_seats` in `flights` table
- **Expected Behavior**:
  - ✅ Booking status updated to cancelled
  - ✅ Seat freed for rebooking
  - ✅ Flight available seats incremented
  - ❌ Invalid booking UUID rejected

---

## 🗄️ Database Integrity Checks

### Data Consistency
- **Check**: All foreign keys are valid UUIDs
- **Tables**: `bookings.user_id`, `bookings.flight_id`, `seats.flight_id`, `seats.booking_id`
- **Expected**: No orphaned records

### Constraints
- **Check**: All database constraints enforced
  - ✅ `check_seats`: available_seats <= total_seats
  - ✅ `check_price`: price >= 0
  - ✅ `check_times`: arrival_time > departure_time
  - ✅ Unique constraints on usernames, emails, flight numbers

### Triggers
- **Check**: `updated_at` timestamps auto-update
- **Tables**: `users`, `flights`, `bookings`, `seats`
- **Expected**: Timestamp updates on every UPDATE operation

### Row Level Security (RLS)
- **Note**: RLS policies are defined but may need Supabase Auth integration
- **Current Setup**: Using direct database connection (bypasses RLS)
- **Future**: Integrate Supabase Auth for proper RLS enforcement

---

## 🧪 Testing Checklist

### Manual Testing Steps

1. **Start Backend**
   ```bash
   # Run MainApplication.java
   # Should connect to Supabase on port 8080
   ```

2. **Test User Registration**
   - Create new user via frontend
   - Verify user appears in Supabase `users` table
   - Check UUID is generated

3. **Test Login**
   - Login with created user
   - Verify user data returned
   - Check session/token handling

4. **Test Flight Search**
   - Search for flights (e.g., New York → Los Angeles)
   - Verify results from Supabase
   - Check date filtering works

5. **Test Booking Creation**
   - Create a booking for a flight
   - Verify booking in Supabase `bookings` table
   - Check seat marked in `seats` table
   - Verify `available_seats` decremented in `flights` table

6. **Test View Bookings**
   - View user's bookings
   - Verify all bookings displayed
   - Check booking details are correct

7. **Test Cancel Booking**
   - Cancel a booking
   - Verify status updated to 'cancelled'
   - Check seat freed in `seats` table
   - Verify `available_seats` incremented

8. **Test Password Reset Flow**
   - Request password reset
   - Verify token in `password_reset_tokens` table
   - Reset password with token
   - Verify token marked as used

---

## 🔧 Common Issues & Solutions

### Issue: "Connection refused"
- **Solution**: Check `application.properties` has correct Supabase URL and credentials

### Issue: "Invalid UUID format"
- **Solution**: Ensure frontend sends UUIDs as strings, not integers

### Issue: "Constraint violation"
- **Solution**: Check the `supabase-schema.sql` was run correctly and all constraints are in place

### Issue: "No data returned"
- **Solution**: Verify seed data was inserted by running the SQL script

### Issue: "RLS policy error"
- **Solution**: For now, RLS policies may block some operations. Consider disabling RLS during development or use service role key

---

## 📊 Sample Data Verification

After running `supabase-schema.sql`, verify in Supabase:

- **Users Table**: 1 admin user (admin/admin123)
- **Flights Table**: 10 sample flights (SK101-SK502)
- **Bookings Table**: Empty initially
- **Seats Table**: Empty initially
- **Password Reset Tokens**: Empty initially

---

## 🚀 Next Steps

1. Run the corrected `supabase-schema.sql` in Supabase SQL Editor
2. Start the backend (`MainApplication.java`)
3. Start the frontend (`npm run dev`)
4. Test each functionality systematically
5. Report any errors for debugging

---

**Note**: All IDs in the system are now **UUIDs** (not integers). Make sure your frontend is updated to handle UUID strings in API requests and responses.
