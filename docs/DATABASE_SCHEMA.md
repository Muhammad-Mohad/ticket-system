# Database Schema Documentation

## Overview

The SkyDesk database is built on PostgreSQL and uses Supabase for hosting. The schema includes comprehensive tables for managing flights, bookings, users, and administrative functions.

## Database Configuration

**Database Type:** PostgreSQL 15+  
**Hosting:** Supabase  
**Character Set:** UTF-8  
**Timezone:** UTC

## Core Tables

### users

Stores user account information and authentication details.

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique user identifier |
| username | VARCHAR(255) | UNIQUE, NOT NULL | User login name |
| password | VARCHAR(255) | NOT NULL | Hashed password |
| email | VARCHAR(255) | UNIQUE, NOT NULL | User email address |
| role | VARCHAR(50) | NOT NULL, DEFAULT 'user' | User role (admin, user, support) |
| full_name | VARCHAR(255) | | User's full name |
| phone_number | VARCHAR(50) | | Contact number |
| address | VARCHAR(255) | | Street address |
| city | VARCHAR(100) | | City |
| country | VARCHAR(100) | | Country |
| date_of_birth | DATE | | Date of birth |
| gender | VARCHAR(20) | | Gender |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Account creation time |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Last update time |

**Indexes:**
- `idx_users_email` on (email)
- `idx_users_username` on (username)

**Triggers:**
- `update_users_updated_at` - Automatically updates `updated_at` on row modification

---

### flights

Stores flight schedule and availability information.

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique flight identifier |
| flight_number | VARCHAR(50) | UNIQUE, NOT NULL | Flight number (e.g., SK101) |
| origin | VARCHAR(255) | NOT NULL | Departure city |
| destination | VARCHAR(255) | NOT NULL | Arrival city |
| departure_time | TIMESTAMP WITH TIME ZONE | NOT NULL | Scheduled departure |
| arrival_time | TIMESTAMP WITH TIME ZONE | NOT NULL | Scheduled arrival |
| price | DECIMAL(10, 2) | NOT NULL, CHECK (price >= 0) | Base ticket price |
| total_seats | INTEGER | NOT NULL | Total seat capacity |
| available_seats | INTEGER | NOT NULL | Currently available seats |
| aircraft_type | VARCHAR(100) | | Aircraft model |
| airline | VARCHAR(255) | NOT NULL | Operating airline |
| status | VARCHAR(50) | DEFAULT 'scheduled' | Flight status |
| economy_price | DECIMAL(10, 2) | | Economy class price |
| business_price | DECIMAL(10, 2) | | Business class price |
| first_class_price | DECIMAL(10, 2) | | First class price |
| class_config | JSONB | DEFAULT '{"economy": true, "business": false, "first": false}' | Available classes |
| created_by | UUID | REFERENCES users(id) | Admin who created |
| updated_by | UUID | REFERENCES users(id) | Admin who last updated |
| is_active | BOOLEAN | DEFAULT true | Active status |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Creation time |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Last update time |

**Constraints:**
- `check_seats`: available_seats >= 0 AND available_seats <= total_seats
- `check_price`: price >= 0
- `check_times`: arrival_time > departure_time

**Indexes:**
- `idx_flights_route` on (origin, destination)
- `idx_flights_departure` on (departure_time)
- `idx_flights_number` on (flight_number)
- `idx_flights_created_by` on (created_by)
- `idx_flights_is_active` on (is_active)

---

### bookings

Stores booking and reservation information.

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique booking identifier |
| user_id | UUID | NOT NULL, REFERENCES users(id) ON DELETE CASCADE | User who made booking |
| flight_id | UUID | NOT NULL, REFERENCES flights(id) ON DELETE CASCADE | Booked flight |
| passenger_name | VARCHAR(255) | NOT NULL | Passenger full name |
| passenger_email | VARCHAR(255) | NOT NULL | Passenger email |
| passenger_phone | VARCHAR(50) | NOT NULL | Passenger phone |
| seat_number | VARCHAR(10) | NOT NULL | Assigned seat |
| status | VARCHAR(50) | NOT NULL, DEFAULT 'confirmed' | Booking status |
| total_price | DECIMAL(10, 2) | NOT NULL, CHECK (total_price >= 0) | Final price paid |
| base_price | DECIMAL(10, 2) | DEFAULT 0 | Price before discounts |
| discount_amount | DECIMAL(10, 2) | DEFAULT 0 | Discount applied |
| discount_code | VARCHAR(50) | | Discount code used |
| payment_deadline | TIMESTAMP WITH TIME ZONE | | Payment due date |
| payment_status | VARCHAR(20) | DEFAULT 'pending' | Payment status |
| transaction_id | UUID | | Transaction group ID |
| cancellation_policy_id | UUID | REFERENCES cancellation_policies(id) | Applied policy |
| booking_date | TIMESTAMP WITH TIME ZONE | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Booking creation time |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Record creation |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Last update |

**Indexes:**
- `idx_bookings_user` on (user_id)
- `idx_bookings_flight` on (flight_id)
- `idx_bookings_status` on (status)
- `idx_bookings_date` on (booking_date)
- `idx_bookings_transaction` on (transaction_id)
- `idx_bookings_payment_status` on (payment_status)
- `idx_bookings_payment_deadline` on (payment_deadline)

---

### seats

Tracks individual seat occupancy for each flight.

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique seat identifier |
| flight_id | UUID | NOT NULL, REFERENCES flights(id) ON DELETE CASCADE | Associated flight |
| seat_number | VARCHAR(10) | NOT NULL | Seat designation |
| is_occupied | BOOLEAN | NOT NULL, DEFAULT FALSE | Occupancy status |
| booking_id | UUID | REFERENCES bookings(id) ON DELETE SET NULL | Associated booking |
| seat_class | VARCHAR(20) | DEFAULT 'economy' | Seat class |
| price_multiplier | DECIMAL(3, 2) | DEFAULT 1.0 | Price adjustment factor |
| is_blocked | BOOLEAN | DEFAULT false | Admin block status |
| blocked_reason | TEXT | | Reason for blocking |
| blocked_by | UUID | REFERENCES users(id) | Admin who blocked |
| blocked_at | TIMESTAMP WITH TIME ZONE | | Block timestamp |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Creation time |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Last update |

**Constraints:**
- UNIQUE(flight_id, seat_number)

**Indexes:**
- `idx_seats_flight` on (flight_id)
- `idx_seats_booking` on (booking_id)
- `idx_seats_blocked` on (is_blocked)

---

### password_reset_tokens

Manages password reset tokens for user authentication.

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique token identifier |
| user_id | UUID | NOT NULL, REFERENCES users(id) ON DELETE CASCADE | User requesting reset |
| token | VARCHAR(255) | NOT NULL, UNIQUE | Reset token |
| expires_at | TIMESTAMP WITH TIME ZONE | NOT NULL | Token expiration |
| used | BOOLEAN | NOT NULL, DEFAULT FALSE | Usage status |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Creation time |

**Indexes:**
- `idx_password_reset_token` on (token)
- `idx_password_reset_expires` on (expires_at)
- `idx_password_reset_user` on (user_id)

---

## Administrative Tables

### routes

Manages flight routes between cities.

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Route identifier |
| origin | VARCHAR(100) | NOT NULL | Departure city |
| destination | VARCHAR(100) | NOT NULL | Arrival city |
| distance_km | INTEGER | | Distance in kilometers |
| estimated_duration_minutes | INTEGER | | Flight duration |
| is_active | BOOLEAN | DEFAULT true | Active status |
| created_by | UUID | REFERENCES users(id) | Admin creator |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Creation time |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Last update |

**Constraints:**
- UNIQUE(origin, destination)

**Indexes:**
- `idx_routes_origin_dest` on (origin, destination)

---

### discount_codes

Stores promotional discount codes.

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Discount identifier |
| code | VARCHAR(50) | UNIQUE, NOT NULL | Discount code |
| description | TEXT | | Code description |
| discount_type | VARCHAR(20) | NOT NULL | Type: percentage or fixed_amount |
| discount_value | DECIMAL(10, 2) | NOT NULL | Discount amount |
| min_purchase_amount | DECIMAL(10, 2) | DEFAULT 0 | Minimum purchase required |
| max_discount_amount | DECIMAL(10, 2) | | Maximum discount cap |
| valid_from | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Start validity |
| valid_until | TIMESTAMP WITH TIME ZONE | | End validity |
| usage_limit | INTEGER | | Maximum uses allowed |
| times_used | INTEGER | DEFAULT 0 | Current usage count |
| is_active | BOOLEAN | DEFAULT true | Active status |
| created_by | UUID | REFERENCES users(id) | Admin creator |
| updated_by | UUID | REFERENCES users(id) | Last updater |
| campaign_id | UUID | REFERENCES promotional_campaigns(id) | Associated campaign |
| applicable_routes | TEXT[] | | Route restrictions |
| applicable_user_types | VARCHAR(50)[] | | User type restrictions |
| max_uses_per_user | INTEGER | DEFAULT 1 | Per-user limit |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Creation time |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Last update |

**Indexes:**
- `idx_discount_codes_code` on (code)
- `idx_discount_campaign` on (campaign_id)

---

### cancellation_policies

Defines refund and cancellation rules.

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Policy identifier |
| policy_name | VARCHAR(100) | NOT NULL, UNIQUE | Policy name |
| description | TEXT | | Policy description |
| hours_before_departure | INTEGER | NOT NULL | Minimum hours before flight |
| refund_percentage | DECIMAL(5, 2) | NOT NULL | Refund percentage (0-100) |
| cancellation_fee | DECIMAL(10, 2) | DEFAULT 0 | Fixed cancellation fee |
| is_active | BOOLEAN | DEFAULT true | Active status |
| created_by | UUID | REFERENCES users(id) | Admin creator |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Creation time |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Last update |

---

### payments

Tracks payment transactions.

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Payment identifier |
| booking_id | UUID | NOT NULL, REFERENCES bookings(id) ON DELETE CASCADE | Associated booking |
| transaction_id | UUID | UNIQUE, NOT NULL | Transaction ID |
| amount | DECIMAL(10, 2) | NOT NULL | Payment amount |
| currency | VARCHAR(3) | DEFAULT 'USD' | Currency code |
| payment_method | VARCHAR(50) | NOT NULL | Payment method |
| payment_status | VARCHAR(20) | DEFAULT 'pending' | Payment status |
| payment_date | TIMESTAMP WITH TIME ZONE | | Payment completion time |
| card_last_four | VARCHAR(4) | | Last 4 digits of card |
| card_type | VARCHAR(20) | | Card type |
| payment_gateway_response | JSONB | | Gateway response data |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Creation time |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Last update |

**Indexes:**
- `idx_payments_booking` on (booking_id)
- `idx_payments_status` on (payment_status)
- `idx_payments_date` on (payment_date)

---

### refunds

Manages refund requests and processing.

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Refund identifier |
| booking_id | UUID | NOT NULL, REFERENCES bookings(id) ON DELETE CASCADE | Associated booking |
| payment_id | UUID | REFERENCES payments(id) | Original payment |
| refund_amount | DECIMAL(10, 2) | NOT NULL | Refund amount |
| refund_percentage | DECIMAL(5, 2) | | Refund percentage |
| cancellation_fee | DECIMAL(10, 2) | DEFAULT 0 | Fee deducted |
| policy_id | UUID | REFERENCES cancellation_policies(id) | Applied policy |
| refund_status | VARCHAR(20) | DEFAULT 'pending' | Refund status |
| refund_method | VARCHAR(50) | | Refund method |
| requested_by | UUID | REFERENCES users(id) | User who requested |
| approved_by | UUID | REFERENCES users(id) | Admin who approved |
| processed_by | UUID | REFERENCES users(id) | Admin who processed |
| refund_reason | TEXT | | Reason for refund |
| admin_notes | TEXT | | Admin notes |
| requested_at | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP | Request time |
| approved_at | TIMESTAMP WITH TIME ZONE | | Approval time |
| processed_at | TIMESTAMP WITH TIME ZONE | | Processing time |

**Indexes:**
- `idx_refunds_booking` on (booking_id)
- `idx_refunds_status` on (refund_status)

---

### support_tickets

Customer support ticket system.

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Ticket identifier |
| user_id | UUID | NOT NULL, REFERENCES users(id) | User who created ticket |
| name | VARCHAR(255) | NOT NULL | Contact name |
| email | VARCHAR(255) | NOT NULL | Contact email |
| subject | VARCHAR(255) | NOT NULL | Ticket subject |
| message | TEXT | NOT NULL | Ticket message |
| priority | VARCHAR(50) | DEFAULT 'medium' | Priority level |
| status | VARCHAR(50) | DEFAULT 'open' | Ticket status |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | Last update |

**Indexes:**
- `idx_support_tickets_user_id` on (user_id)

---

## Database Functions

### check_seat_availability

Checks if a seat is available for booking.

**Parameters:**
- `p_flight_id` (UUID): Flight identifier
- `p_seat_number` (VARCHAR): Seat number

**Returns:** BOOLEAN

**Usage:**
```sql
SELECT check_seat_availability('flight-uuid', '12A');
```

---

### create_booking

Atomically creates a booking with seat assignment.

**Parameters:**
- `p_user_id` (UUID): User identifier
- `p_flight_id` (UUID): Flight identifier
- `p_passenger_name` (VARCHAR): Passenger name
- `p_passenger_email` (VARCHAR): Passenger email
- `p_passenger_phone` (VARCHAR): Passenger phone
- `p_seat_number` (VARCHAR): Seat number
- `p_total_price` (DECIMAL): Total price

**Returns:** UUID (booking ID)

**Usage:**
```sql
SELECT create_booking(
  'user-uuid',
  'flight-uuid',
  'John Doe',
  'john@example.com',
  '+1234567890',
  '12A',
  299.99
);
```

---

### cancel_booking

Cancels a booking and frees the seat.

**Parameters:**
- `p_booking_id` (UUID): Booking identifier

**Returns:** BOOLEAN

**Usage:**
```sql
SELECT cancel_booking('booking-uuid');
```

---

### cleanup_expired_tokens

Removes expired password reset tokens.

**Returns:** INTEGER (number of deleted tokens)

**Usage:**
```sql
SELECT cleanup_expired_tokens();
```

---

### cancel_unpaid_bookings

Automatically cancels bookings past payment deadline.

**Returns:** VOID

**Usage:**
```sql
SELECT cancel_unpaid_bookings();
```

---

## Database Views

### booking_details

Comprehensive booking information with flight details.

**Columns:**
- booking_id, user_id, flight_id
- passenger_name, passenger_email, passenger_phone
- seat_number, status, total_price, booking_date
- flight_number, origin, destination
- departure_time, arrival_time
- username, user_email

**Usage:**
```sql
SELECT * FROM booking_details WHERE user_id = 'user-uuid';
```

---

### flight_availability

Flights with availability percentage.

**Columns:**
- All flight columns
- availability_percentage

**Usage:**
```sql
SELECT * FROM flight_availability WHERE availability_percentage > 50;
```

---

### booking_statistics

Daily booking statistics.

**Columns:**
- booking_day
- total_bookings, confirmed_bookings, cancelled_bookings
- total_revenue, average_booking_value
- unique_customers

**Usage:**
```sql
SELECT * FROM booking_statistics ORDER BY booking_day DESC LIMIT 30;
```

---

### flight_performance

Flight occupancy and revenue metrics.

**Columns:**
- flight_id, flight_number, origin, destination
- total_seats, seats_booked, occupancy_rate
- booking_count, total_revenue

**Usage:**
```sql
SELECT * FROM flight_performance ORDER BY occupancy_rate DESC;
```

---

### revenue_by_route

Revenue analysis by route.

**Columns:**
- origin, destination
- total_bookings, total_revenue
- average_ticket_price, days_active

**Usage:**
```sql
SELECT * FROM revenue_by_route ORDER BY total_revenue DESC;
```

---

## Row Level Security (RLS)

RLS is enabled on core tables to ensure data security.

### users
- Users can view and update their own data
- Policy: `auth.uid() = id`

### flights
- Anyone can view flights
- Policy: `true` for SELECT

### bookings
- Users can view, create, and update their own bookings
- Policy: `auth.uid() = user_id`

### seats
- Anyone can view seats
- Policy: `true` for SELECT

---

## Maintenance Queries

### Daily Cleanup
```sql
-- Remove expired tokens
SELECT cleanup_expired_tokens();

-- Cancel unpaid bookings
SELECT cancel_unpaid_bookings();
```

### Performance Monitoring
```sql
-- Check table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Check index usage
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;
```

---

## Backup and Restore

### Backup
```bash
pg_dump -U username -d database_name -F c -b -v -f backup_file.backup
```

### Restore
```bash
pg_restore -U username -d database_name -v backup_file.backup
```

---

**Schema Version:** 1.0  
**Last Updated:** December 2025
