# ADMIN MANAGEMENT SYSTEM - COMPLETE IMPLEMENTATION GUIDE

## Requirements 19-23: Admin & Management Features

### ✅ REQUIREMENT 19: Route, Schedule & Price Management

**Functionality:**
- Add, update, delete flight routes
- Add, update, delete flight schedules
- Update ticket prices with history tracking

**API Endpoints:**
```
GET    /api/admin/routes                    - Get all routes
POST   /api/admin/routes                    - Add new route
PUT    /api/admin/routes/{id}               - Update route
DELETE /api/admin/routes/{id}               - Delete route

POST   /api/admin/flights                   - Add new flight
PUT    /api/admin/flights/{id}              - Update flight
DELETE /api/admin/flights/{id}              - Delete flight (soft delete)
PUT    /api/admin/flights/{id}/price        - Update flight price
```

**Database Tables:**
- `routes` - Stores route information (origin, destination, distance, duration)
- `price_history` - Tracks all price changes with reason and admin who made the change
- `flights` - Enhanced with audit columns (created_by, updated_by, is_active)

---

### ✅ REQUIREMENT 20: Real-time Seat Availability Management

**Functionality:**
- View seat availability for any flight
- Block/unblock specific seats (for maintenance, VIP holds, etc.)
- Update available seat count manually
- Track all seat status changes

**API Endpoints:**
```
GET    /api/admin/flights/{flightId}/seats/availability     - Get seat availability
POST   /api/admin/flights/{flightId}/seats/{seatNumber}/block   - Block a seat
POST   /api/admin/flights/{flightId}/seats/{seatNumber}/unblock - Unblock a seat
PUT    /api/admin/flights/{flightId}/seats/availability     - Update seat count
```

**Database Tables:**
- `seats` - Enhanced with blocking columns (is_blocked, blocked_reason, blocked_by, blocked_at)
- `seat_availability_log` - Audit log for all seat changes

**Database Functions:**
- `manage_seat_block()` - Handles seat blocking/unblocking with logging

---

### ✅ REQUIREMENT 21: Booking Statistics & Reports

**Functionality:**
- View booking statistics for any date range
- Flight performance reports (occupancy rate, revenue per flight)
- Revenue analysis by route
- Daily booking trends

**API Endpoints:**
```
GET    /api/admin/statistics/bookings?startDate={date}&endDate={date}  - Booking stats
GET    /api/admin/reports/flight-performance                           - Flight performance
GET    /api/admin/reports/revenue-by-route                             - Revenue by route
GET    /api/admin/reports/daily-bookings?days={n}                      - Daily trends
```

**Database Views:**
- `booking_statistics` - Daily booking aggregates
- `flight_performance` - Flight-level performance metrics
- `revenue_by_route` - Route-level revenue analysis

**Database Functions:**
- `get_booking_stats(start_date, end_date)` - Custom date range statistics

---

### ✅ REQUIREMENT 22: Cancellation & Refund Policies

**Functionality:**
- Create, update, delete cancellation policies
- Define refund percentages and fees based on cancellation timing
- Process refund requests with automatic calculations
- Track refund status (pending, approved, processed, rejected)

**API Endpoints:**
```
GET    /api/admin/policies/cancellation              - Get all policies
POST   /api/admin/policies/cancellation              - Add new policy
PUT    /api/admin/policies/cancellation/{id}         - Update policy
DELETE /api/admin/policies/cancellation/{id}         - Delete policy
POST   /api/admin/refunds/{bookingId}/process        - Process refund
```

**Database Tables:**
- `cancellation_policies` - Policy definitions (hours before departure, refund %, fee)
- `refunds` - Refund request tracking with approval workflow
- `bookings` - Enhanced with cancellation_policy_id reference

**Database Functions:**
- `calculate_refund_amount(booking_id, policy_id)` - Automatic refund calculation

**Default Policies:**
1. **Flexible**: 100% refund up to 24h before departure
2. **Standard**: 75% refund up to 48h before departure (+ $25 fee)
3. **Economy**: 50% refund up to 72h before departure (+ $50 fee)
4. **Non-Refundable**: No refund allowed

---

### ✅ REQUIREMENT 23: Promotional Codes & Discounts

**Functionality:**
- Create, update, delete discount codes
- Set discount type (percentage or fixed amount)
- Define validity periods and usage limits
- Track discount usage and statistics
- Create promotional campaigns
- Route-specific and user-type-specific discounts

**API Endpoints:**
```
GET    /api/admin/discounts                  - Get all discount codes
POST   /api/admin/discounts                  - Add new discount
PUT    /api/admin/discounts/{id}             - Update discount
DELETE /api/admin/discounts/{id}             - Delete discount
GET    /api/admin/discounts/{id}/statistics  - Get usage statistics
```

**Database Tables:**
- `discount_codes` - Enhanced with admin tracking, route filters, user type filters
- `promotional_campaigns` - Campaign management
- `discount_usage` - Tracks who used which discount

**Enhanced Features:**
- `applicable_routes[]` - Array of route patterns (e.g., ["LAH-DXB", "ISB-*"])
- `applicable_user_types[]` - Target specific user types (new, returning, VIP)
- `max_uses_per_user` - Limit uses per customer
- `campaign_id` - Link to marketing campaigns

---

## TESTING THE IMPLEMENTATION

### 1. Test Route Management
```bash
# Add a route
curl -X POST http://localhost:8080/api/admin/routes \
  -H "Content-Type: application/json" \
  -H "Admin-Id: {your-admin-uuid}" \
  -d '{
    "origin": "Lahore",
    "destination": "Dubai",
    "distanceKm": 2400,
    "estimatedDurationMinutes": 180,
    "isActive": true
  }'
```

### 2. Test Flight Management
```bash
# Add a flight
curl -X POST http://localhost:8080/api/admin/flights \
  -H "Content-Type: application/json" \
  -H "Admin-Id: {your-admin-uuid}" \
  -d '{
    "flightNumber": "PK-300",
    "origin": "Lahore",
    "destination": "Dubai",
    "departureTime": "2025-12-10T10:00:00",
    "arrivalTime": "2025-12-10T13:00:00",
    "price": 25000,
    "totalSeats": 180,
    "availableSeats": 180,
    "aircraftType": "Boeing 737",
    "airline": "PIA"
  }'
```

### 3. Test Seat Management
```bash
# Block a seat
curl -X POST "http://localhost:8080/api/admin/flights/{flightId}/seats/12A/block?reason=Maintenance" \
  -H "Admin-Id: {your-admin-uuid}"
```

### 4. Test Statistics
```bash
# Get booking statistics
curl "http://localhost:8080/api/admin/statistics/bookings?startDate=2025-12-01&endDate=2025-12-31"
```

### 5. Test Cancellation Policies
```bash
# Add a policy
curl -X POST http://localhost:8080/api/admin/policies/cancellation \
  -H "Content-Type: application/json" \
  -H "Admin-Id: {your-admin-uuid}" \
  -d '{
    "policyName": "Super Flexible",
    "description": "Full refund anytime",
    "hoursBeforeDeparture": 0,
    "refundPercentage": 100,
    "cancellationFee": 0,
    "isActive": true
  }'
```

### 6. Test Discount Management
```bash
# Add a discount
curl -X POST http://localhost:8080/api/admin/discounts \
  -H "Content-Type: application/json" \
  -H "Admin-Id: {your-admin-uuid}" \
  -d '{
    "code": "WINTER25",
    "description": "Winter sale - 25% off",
    "discountType": "percentage",
    "discountValue": 25,
    "minPurchaseAmount": 10000,
    "maxDiscountAmount": 5000,
    "validFrom": "2025-12-01T00:00:00Z",
    "validUntil": "2025-12-31T23:59:59Z",
    "usageLimit": 1000,
    "isActive": true
  }'
```

---

## TROUBLESHOOTING

### Issue: Data not saving to database

**Check:**
1. Database schema is applied (run supabase-schema.sql)
2. Spring Boot application is running
3. Database connection is working (check application.properties)
4. Admin-Id header is provided in requests
5. Check console logs for SQL errors

**Common Errors:**
- Missing Admin-Id header → 400 Bad Request
- Invalid UUID format → SQL error
- Missing database columns → SQL error (run schema updates)
- Foreign key violations → Ensure referenced records exist

### Issue: 404 Not Found

**Check:**
1. AdminController is in the correct package
2. @RestController and @RequestMapping annotations are present
3. Spring Boot scanned the controller (check startup logs)
4. URL path is correct (/api/admin/...)

### Issue: 500 Internal Server Error

**Check:**
1. Console logs for stack trace
2. Database connection
3. SQL syntax in AdminService
4. Data types match between Java and PostgreSQL

---

## DEPLOYMENT CHECKLIST

- [ ] Run supabase-schema.sql in Supabase database
- [ ] Verify all tables created successfully
- [ ] Verify all functions created successfully
- [ ] Verify all views created successfully
- [ ] Restart Spring Boot application
- [ ] Test each endpoint with Postman/curl
- [ ] Verify data is being saved to database
- [ ] Check audit logs are working
- [ ] Test error handling
- [ ] Document admin user IDs for testing

---

## ADMIN PANEL INTEGRATION

The frontend admin panel should:
1. Authenticate admin users
2. Store admin UUID for API calls
3. Include Admin-Id header in all requests
4. Display success/error messages
5. Refresh data after mutations
6. Show loading states
7. Validate input before submission
8. Handle errors gracefully

---

**Implementation Status: COMPLETE ✅**
All requirements 19-23 are fully implemented with database schema, backend services, and API endpoints.
