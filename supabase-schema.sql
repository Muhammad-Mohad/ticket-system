-- =====================================================
-- SUPABASE DATABASE SCHEMA FOR TICKET SYSTEM
-- =====================================================
-- This file contains the complete database schema for the ticket booking system
-- Run this in your Supabase SQL Editor to set up the database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- USERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on email for faster lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);

-- =====================================================
-- FLIGHTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS flights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    flight_number VARCHAR(50) NOT NULL UNIQUE,
    origin VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    departure_time TIMESTAMP WITH TIME ZONE NOT NULL,
    arrival_time TIMESTAMP WITH TIME ZONE NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    total_seats INTEGER NOT NULL,
    available_seats INTEGER NOT NULL,
    aircraft_type VARCHAR(100),
    airline VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'scheduled',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_seats CHECK (available_seats >= 0 AND available_seats <= total_seats),
    CONSTRAINT check_price CHECK (price >= 0),
    CONSTRAINT check_times CHECK (arrival_time > departure_time)
);

-- Create indexes for common queries
CREATE INDEX idx_flights_route ON flights(origin, destination);
CREATE INDEX idx_flights_departure ON flights(departure_time);
CREATE INDEX idx_flights_number ON flights(flight_number);

-- =====================================================
-- BOOKINGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    flight_id UUID NOT NULL REFERENCES flights(id) ON DELETE CASCADE,
    passenger_name VARCHAR(255) NOT NULL,
    passenger_email VARCHAR(255) NOT NULL,
    passenger_phone VARCHAR(50) NOT NULL,
    seat_number VARCHAR(10) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'confirmed',
    total_price DECIMAL(10, 2) NOT NULL,
    booking_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_booking_price CHECK (total_price >= 0)
);

-- Create indexes for common queries
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_flight ON bookings(flight_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_date ON bookings(booking_date);

-- =====================================================
-- SEATS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS seats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    flight_id UUID NOT NULL REFERENCES flights(id) ON DELETE CASCADE,
    seat_number VARCHAR(10) NOT NULL,
    is_occupied BOOLEAN NOT NULL DEFAULT FALSE,
    booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(flight_id, seat_number)
);

-- Create indexes
CREATE INDEX idx_seats_flight ON seats(flight_id);
CREATE INDEX idx_seats_booking ON seats(booking_id);

-- =====================================================
-- PASSWORD RESET TOKENS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_password_reset_token ON password_reset_tokens(token);
CREATE INDEX idx_password_reset_expires ON password_reset_tokens(expires_at);
CREATE INDEX idx_password_reset_user ON password_reset_tokens(user_id);

-- =====================================================
-- TRIGGERS FOR UPDATED_AT
-- =====================================================
-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for all tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_flights_updated_at BEFORE UPDATE ON flights
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_seats_updated_at BEFORE UPDATE ON seats
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE seats ENABLE ROW LEVEL SECURITY;
ALTER TABLE password_reset_tokens ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users can view own data" ON users
    FOR SELECT USING (auth.uid() = id);

-- Users can update their own data
CREATE POLICY "Users can update own data" ON users
    FOR UPDATE USING (auth.uid() = id);

-- Anyone can view flights
CREATE POLICY "Anyone can view flights" ON flights
    FOR SELECT USING (true);

-- Users can view their own bookings
CREATE POLICY "Users can view own bookings" ON bookings
    FOR SELECT USING (auth.uid() = user_id);

-- Users can create bookings
CREATE POLICY "Users can create bookings" ON bookings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own bookings
CREATE POLICY "Users can update own bookings" ON bookings
    FOR UPDATE USING (auth.uid() = user_id);

-- Anyone can view seats
CREATE POLICY "Anyone can view seats" ON seats
    FOR SELECT USING (true);

-- =====================================================
-- SEED DATA
-- =====================================================
-- Insert default admin user
INSERT INTO users (username, password, email, role) 
VALUES ('admin', 'admin123', 'admin@skybook.com', 'admin')
ON CONFLICT (username) DO NOTHING;

-- Insert sample flights
INSERT INTO flights (flight_number, origin, destination, departure_time, arrival_time, price, total_seats, available_seats, aircraft_type, airline) VALUES
('SK101', 'New York', 'Los Angeles', '2025-12-03 08:00:00+00', '2025-12-03 11:30:00+00', 299.99, 180, 180, 'Boeing 737', 'SkyBook Airlines'),
('SK102', 'Los Angeles', 'New York', '2025-12-03 14:00:00+00', '2025-12-03 21:30:00+00', 299.99, 180, 180, 'Boeing 737', 'SkyBook Airlines'),
('SK201', 'New York', 'London', '2025-12-04 22:00:00+00', '2025-12-05 10:30:00+00', 799.99, 200, 200, 'Boeing 787', 'SkyBook Airlines'),
('SK202', 'London', 'New York', '2025-12-05 18:00:00+00', '2025-12-05 21:30:00+00', 799.99, 200, 200, 'Boeing 787', 'SkyBook Airlines'),
('SK301', 'Chicago', 'Miami', '2025-12-06 09:30:00+00', '2025-12-06 13:00:00+00', 249.99, 150, 150, 'Airbus A320', 'SkyBook Airlines'),
('SK302', 'Miami', 'Chicago', '2025-12-06 15:30:00+00', '2025-12-06 19:00:00+00', 249.99, 150, 150, 'Airbus A320', 'SkyBook Airlines'),
('SK401', 'San Francisco', 'Tokyo', '2025-12-07 13:00:00+00', '2025-12-08 08:30:00+00', 1299.99, 250, 250, 'Boeing 777', 'SkyBook Airlines'),
('SK402', 'Tokyo', 'San Francisco', '2025-12-08 11:00:00+00', '2025-12-09 06:30:00+00', 1299.99, 250, 250, 'Boeing 777', 'SkyBook Airlines'),
('SK501', 'Boston', 'Paris', '2025-12-09 20:00:00+00', '2025-12-10 09:00:00+00', 899.99, 220, 220, 'Boeing 787', 'SkyBook Airlines'),
('SK502', 'Paris', 'Boston', '2025-12-10 14:00:00+00', '2025-12-10 16:30:00+00', 899.99, 220, 220, 'Boeing 787', 'SkyBook Airlines')
ON CONFLICT (flight_number) DO NOTHING;

INSERT INTO users (username, password, email, role)
VALUES 
('haider', '123456', 'haider@example.com', 'user'),
('izen', '123456', 'izen@example.com', 'user')
ON CONFLICT (username) DO NOTHING;


INSERT INTO flights 
(flight_number, origin, destination, departure_time, arrival_time, price,
 total_seats, available_seats, aircraft_type, airline)
VALUES
('SK601', 'Dubai', 'Singapore', '2025-12-11 09:00:00+00', '2025-12-11 17:00:00+00',
 499.99, 180, 180, 'Airbus A350', 'SkyBook Airlines'),

('SK602', 'Singapore', 'Dubai', '2025-12-12 13:00:00+00', '2025-12-12 21:00:00+00',
 499.99, 180, 180, 'Airbus A350', 'SkyBook Airlines')
ON CONFLICT (flight_number) DO NOTHING;

INSERT INTO bookings 
(user_id, flight_id, passenger_name, passenger_email, passenger_phone, seat_number, status, total_price)
VALUES
('97e08fa7-48ff-454a-aa82-1795447636be', '54b724ad-f8dc-479a-8f19-bca54bc868c8',
 'John Doe', 'john@example.com', '+1-555-1111', '12A', 'confirmed', 499.99),

('a1aef06a-8974-49e0-9c7e-0002ac4dde70', '2c395702-0ca2-4919-b3b8-4fb472510420',
 'Sara Smith', 'sara@example.com', '+1-555-2222', '3C', 'confirmed', 499.99);


 INSERT INTO seats (flight_id, seat_number, is_occupied, booking_id)
VALUES
('54b724ad-f8dc-479a-8f19-bca54bc868c8', '12A', TRUE,
 (SELECT id FROM bookings WHERE seat_number = '12A' LIMIT 1)),

('2c395702-0ca2-4919-b3b8-4fb472510420', '3C', TRUE,
 (SELECT id FROM bookings WHERE seat_number = '3C' LIMIT 1));


INSERT INTO password_reset_tokens (user_id, token, expires_at, used)
VALUES
('97e08fa7-48ff-454a-aa82-1795447636be', 'reset_token_12345', NOW() + INTERVAL '1 hour', FALSE),
('a1aef06a-8974-49e0-9c7e-0002ac4dde70', 'reset_token_67890', NOW() + INTERVAL '2 hours', FALSE);




SELECT id FROM users LIMIT 2;

SELECT id FROM flights ORDER BY created_at DESC LIMIT 2
-- =====================================================
-- FUNCTIONS AND STORED PROCEDURES
-- =====================================================

-- Function to check seat availability
CREATE OR REPLACE FUNCTION check_seat_availability(
    p_flight_id UUID,
    p_seat_number VARCHAR
)
RETURNS BOOLEAN AS $$
DECLARE
    seat_occupied BOOLEAN;
BEGIN
    SELECT is_occupied INTO seat_occupied
    FROM seats
    WHERE flight_id = p_flight_id AND seat_number = p_seat_number;
    
    IF seat_occupied IS NULL THEN
        RETURN TRUE; -- Seat doesn't exist yet, so it's available
    END IF;
    
    RETURN NOT seat_occupied;
END;
$$ LANGUAGE plpgsql;

-- Function to create a booking (atomic operation)
CREATE OR REPLACE FUNCTION create_booking(
    p_user_id UUID,
    p_flight_id UUID,
    p_passenger_name VARCHAR,
    p_passenger_email VARCHAR,
    p_passenger_phone VARCHAR,
    p_seat_number VARCHAR,
    p_total_price DECIMAL
)
RETURNS UUID AS $$
DECLARE
    v_booking_id UUID;
    v_available_seats INTEGER;
BEGIN
    -- Check if seat is available
    IF NOT check_seat_availability(p_flight_id, p_seat_number) THEN
        RAISE EXCEPTION 'Seat % is already occupied', p_seat_number;
    END IF;
    
    -- Check if flight has available seats
    SELECT available_seats INTO v_available_seats
    FROM flights
    WHERE id = p_flight_id;
    
    IF v_available_seats <= 0 THEN
        RAISE EXCEPTION 'No available seats on this flight';
    END IF;
    
    -- Create booking
    INSERT INTO bookings (user_id, flight_id, passenger_name, passenger_email, passenger_phone, seat_number, status, total_price, booking_date)
    VALUES (p_user_id, p_flight_id, p_passenger_name, p_passenger_email, p_passenger_phone, p_seat_number, 'confirmed', p_total_price, CURRENT_TIMESTAMP)
    RETURNING id INTO v_booking_id;
    
    -- Mark seat as occupied
    INSERT INTO seats (flight_id, seat_number, is_occupied, booking_id)
    VALUES (p_flight_id, p_seat_number, TRUE, v_booking_id)
    ON CONFLICT (flight_id, seat_number) 
    DO UPDATE SET is_occupied = TRUE, booking_id = v_booking_id;
    
    -- Update available seats
    UPDATE flights
    SET available_seats = available_seats - 1
    WHERE id = p_flight_id;
    
    RETURN v_booking_id;
END;
$$ LANGUAGE plpgsql;

-- Function to cancel a booking
CREATE OR REPLACE FUNCTION cancel_booking(p_booking_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_flight_id UUID;
    v_seat_number VARCHAR;
BEGIN
    -- Get booking details
    SELECT flight_id, seat_number INTO v_flight_id, v_seat_number
    FROM bookings
    WHERE id = p_booking_id;
    
    IF v_flight_id IS NULL THEN
        RETURN FALSE;
    END IF;
    
    -- Update booking status
    UPDATE bookings
    SET status = 'cancelled'
    WHERE id = p_booking_id;
    
    -- Free the seat
    UPDATE seats
    SET is_occupied = FALSE, booking_id = NULL
    WHERE flight_id = v_flight_id AND seat_number = v_seat_number;
    
    -- Update available seats
    UPDATE flights
    SET available_seats = available_seats + 1
    WHERE id = v_flight_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- VIEWS FOR COMMON QUERIES
-- =====================================================

-- View for booking details with flight information
CREATE OR REPLACE VIEW booking_details AS
SELECT 
    b.id as booking_id,
    b.user_id,
    b.passenger_name,
    b.passenger_email,
    b.passenger_phone,
    b.seat_number,
    b.status as booking_status,
    b.total_price,
    b.booking_date,
    f.id as flight_id,
    f.flight_number,
    f.origin,
    f.destination,
    f.departure_time,
    f.arrival_time,
    f.aircraft_type,
    f.airline
FROM bookings b
JOIN flights f ON b.flight_id = f.id;

-- View for flight availability
CREATE OR REPLACE VIEW flight_availability AS
SELECT 
    f.id,
    f.flight_number,
    f.origin,
    f.destination,
    f.departure_time,
    f.arrival_time,
    f.price,
    f.total_seats,
    f.available_seats,
    f.aircraft_type,
    f.airline,
    f.status,
    ROUND((f.available_seats::DECIMAL / f.total_seats::DECIMAL) * 100, 2) as availability_percentage
FROM flights f
WHERE f.status = 'scheduled' AND f.available_seats > 0;

-- =====================================================
-- CLEANUP FUNCTION FOR EXPIRED TOKENS
-- =====================================================
CREATE OR REPLACE FUNCTION cleanup_expired_tokens()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM password_reset_tokens
    WHERE expires_at < CURRENT_TIMESTAMP OR used = TRUE;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- COMMENTS FOR DOCUMENTATION
-- =====================================================
COMMENT ON TABLE users IS 'Stores user account information';
COMMENT ON TABLE flights IS 'Stores flight schedule and availability information';
COMMENT ON TABLE bookings IS 'Stores booking/reservation information';
COMMENT ON TABLE seats IS 'Tracks seat occupancy for each flight';
COMMENT ON TABLE password_reset_tokens IS 'Stores password reset tokens for user authentication';

COMMENT ON FUNCTION create_booking IS 'Atomically creates a booking, marks seat as occupied, and updates available seats';
COMMENT ON FUNCTION cancel_booking IS 'Cancels a booking, frees the seat, and updates available seats';
COMMENT ON FUNCTION cleanup_expired_tokens IS 'Removes expired or used password reset tokens';

-- Add profile fields to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS full_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS phone_number VARCHAR(50),
ADD COLUMN IF NOT EXISTS address VARCHAR(255),
ADD COLUMN IF NOT EXISTS city VARCHAR(100),
ADD COLUMN IF NOT EXISTS country VARCHAR(100),
ADD COLUMN IF NOT EXISTS date_of_birth DATE,
ADD COLUMN IF NOT EXISTS gender VARCHAR(20);

-- Update the comments
COMMENT ON TABLE users IS 'Stores user account information including detailed profile data';


-- =====================================================
-- BOOKING SYSTEM ENHANCEMENTS
-- =====================================================

-- Add seat_class column to seats table
ALTER TABLE seats ADD COLUMN IF NOT EXISTS seat_class VARCHAR(20) DEFAULT 'economy';

-- Add class column to flights table for multi-class support
ALTER TABLE flights ADD COLUMN IF NOT EXISTS class_config JSONB DEFAULT '{"economy": true, "business": false, "first": false}'::jsonb;

-- Update bookings table to support multiple passengers in one transaction
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS transaction_id UUID;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS passenger_count INTEGER DEFAULT 1;

-- Create index for transaction queries
CREATE INDEX IF NOT EXISTS idx_bookings_transaction ON bookings(transaction_id);

-- Comment updates
COMMENT ON COLUMN seats.seat_class IS 'Seat class: economy, business, or first';
COMMENT ON COLUMN flights.class_config IS 'JSON configuration for available classes on this flight';
COMMENT ON COLUMN bookings.transaction_id IS 'Groups multiple bookings made in one transaction';
COMMENT ON COLUMN bookings.passenger_count IS 'Number of passengers in this booking';

=====================================================
-- This schema supports ONE booking ID per reservation (transaction)
-- Multiple seats are stored as an array in a single booking record

-- Step 1: Drop dependent views first
DROP VIEW IF EXISTS booking_details CASCADE;

-- Step 2: Add new columns before removing old ones
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS seat_numbers TEXT[] DEFAULT '{}';
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS passenger_details JSONB DEFAULT '[]'::jsonb;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS passenger_count INTEGER DEFAULT 1;

-- Step 3: Migrate existing data from seat_number to seat_numbers array
UPDATE bookings 
SET seat_numbers = ARRAY[seat_number]::TEXT[]
WHERE seat_number IS NOT NULL AND seat_numbers = '{}';

-- Step 4: Now safe to drop the old seat_number column
ALTER TABLE bookings DROP COLUMN IF EXISTS seat_number;

-- Step 5: Add seat_class column to seats table
ALTER TABLE seats ADD COLUMN IF NOT EXISTS seat_class VARCHAR(20) DEFAULT 'economy';

-- Step 6: Add comments for documentation
COMMENT ON COLUMN bookings.seat_numbers IS 'Array of seat numbers for this booking (e.g., {12A, 12B, 12C})';
COMMENT ON COLUMN bookings.passenger_details IS 'JSON array of passenger information [{name, email, phone, seatNumber}, ...]';
COMMENT ON COLUMN bookings.passenger_count IS 'Total number of passengers/seats in this booking';
COMMENT ON COLUMN seats.seat_class IS 'Seat class: economy, business, or first';

-- Step 7: Create index for seat queries
CREATE INDEX IF NOT EXISTS idx_bookings_seat_numbers ON bookings USING GIN (seat_numbers);

-- Step 8: Recreate the booking_details view with new schema
CREATE OR REPLACE VIEW booking_details AS
SELECT 
    b.id as booking_id,
    b.user_id,
    b.flight_id,
    b.passenger_name,
    b.passenger_email,
    b.passenger_phone,
    b.seat_numbers,
    b.passenger_details,
    b.passenger_count,
    b.status,
    b.total_price,
    b.booking_date,
    f.flight_number,
    f.origin,
    f.destination,
    f.departure_time,
    f.arrival_time,
    u.username,
    u.email as user_email
FROM bookings b
LEFT JOIN flights f ON b.flight_id = f.id
LEFT JOIN users u ON b.user_id = u.id;

-- Done!


-- =====================================================
-- REVERT BOOKING SYSTEM SCHEMA UPDATES
-- =====================================================
-- This script reverts the changes made by the previous migration
-- and restores the original schema

-- Step 1: Drop the view first
DROP VIEW IF EXISTS booking_details CASCADE;

-- Step 2: Drop the GIN index
DROP INDEX IF EXISTS idx_bookings_seat_numbers;

-- Step 3: Add back the seat_number column
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS seat_number VARCHAR(10);

-- Step 4: Migrate data back from seat_numbers array to seat_number
-- (This takes the first seat from the array)
UPDATE bookings 
SET seat_number = seat_numbers[1]
WHERE seat_numbers IS NOT NULL AND array_length(seat_numbers, 1) > 0;

-- Step 5: Drop the new columns
ALTER TABLE bookings DROP COLUMN IF EXISTS seat_numbers;
ALTER TABLE bookings DROP COLUMN IF EXISTS passenger_details;
ALTER TABLE bookings DROP COLUMN IF EXISTS passenger_count;

-- Step 6: Recreate the original booking_details view
CREATE OR REPLACE VIEW booking_details AS
SELECT 
    b.id as booking_id,
    b.user_id,
    b.flight_id,
    b.passenger_name,
    b.passenger_email,
    b.passenger_phone,
    b.seat_number,
    b.status,
    b.total_price,
    b.booking_date,
    b.transaction_id,
    f.flight_number,
    f.origin,
    f.destination,
    f.departure_time,
    f.arrival_time,
    u.username,
    u.email as user_email
FROM bookings b
LEFT JOIN flights f ON b.flight_id = f.id
LEFT JOIN users u ON b.user_id = u.id;

-- Done! Database schema has been reverted to original state.


-- =====================================================
-- PAYMENT & PRICING SYSTEM SCHEMA
-- =====================================================

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    transaction_id UUID UNIQUE NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(50) NOT NULL, -- credit_card, debit_card, mobile_wallet, bank_transfer
    payment_status VARCHAR(20) DEFAULT 'pending', -- pending, completed, failed, refunded
    payment_date TIMESTAMP WITH TIME ZONE,
    card_last_four VARCHAR(4),
    card_type VARCHAR(20),
    payment_gateway_response JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create discount_codes table
CREATE TABLE IF NOT EXISTS discount_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    discount_type VARCHAR(20) NOT NULL, -- percentage, fixed_amount
    discount_value DECIMAL(10, 2) NOT NULL,
    min_purchase_amount DECIMAL(10, 2) DEFAULT 0,
    max_discount_amount DECIMAL(10, 2),
    valid_from TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    valid_until TIMESTAMP WITH TIME ZONE,
    usage_limit INTEGER,
    times_used INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create discount_usage table (track who used which discount)
CREATE TABLE IF NOT EXISTS discount_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    discount_code_id UUID NOT NULL REFERENCES discount_codes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    discount_amount DECIMAL(10, 2) NOT NULL,
    used_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(discount_code_id, booking_id)
);

-- Add pricing columns to bookings table
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS base_price DECIMAL(10, 2) DEFAULT 0;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS discount_amount DECIMAL(10, 2) DEFAULT 0;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS discount_code VARCHAR(50);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_deadline TIMESTAMP WITH TIME ZONE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) DEFAULT 'pending';

-- Add seat pricing to seats table
ALTER TABLE seats ADD COLUMN IF NOT EXISTS price_multiplier DECIMAL(3, 2) DEFAULT 1.0;

-- Update flights table for class-based pricing
ALTER TABLE flights ADD COLUMN IF NOT EXISTS economy_price DECIMAL(10, 2);
ALTER TABLE flights ADD COLUMN IF NOT EXISTS business_price DECIMAL(10, 2);
ALTER TABLE flights ADD COLUMN IF NOT EXISTS first_class_price DECIMAL(10, 2);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_payments_date ON payments(payment_date);
CREATE INDEX IF NOT EXISTS idx_discount_codes_code ON discount_codes(code);
CREATE INDEX IF NOT EXISTS idx_discount_usage_user ON discount_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_payment_status ON bookings(payment_status);
CREATE INDEX IF NOT EXISTS idx_bookings_payment_deadline ON bookings(payment_deadline);

-- Add comments
COMMENT ON TABLE payments IS 'Stores payment transaction details';
COMMENT ON TABLE discount_codes IS 'Stores discount codes and promotional offers';
COMMENT ON TABLE discount_usage IS 'Tracks discount code usage by users';
COMMENT ON COLUMN bookings.base_price IS 'Original price before discounts';
COMMENT ON COLUMN bookings.discount_amount IS 'Total discount applied';
COMMENT ON COLUMN bookings.payment_deadline IS 'Deadline for payment completion';
COMMENT ON COLUMN bookings.payment_status IS 'Payment status: pending, completed, failed, cancelled';
COMMENT ON COLUMN seats.price_multiplier IS 'Price multiplier for premium seats (e.g., 1.5 for extra legroom)';

-- Insert sample discount codes
INSERT INTO discount_codes (code, description, discount_type, discount_value, min_purchase_amount, max_discount_amount, valid_until, usage_limit, is_active)
VALUES 
    ('WELCOME10', 'Welcome discount - 10% off', 'percentage', 10.00, 50.00, 50.00, CURRENT_TIMESTAMP + INTERVAL '30 days', 100, true),
    ('SAVE20', 'Save $20 on your booking', 'fixed_amount', 20.00, 100.00, NULL, CURRENT_TIMESTAMP + INTERVAL '60 days', 500, true),
    ('EARLYBIRD', 'Early bird special - 15% off', 'percentage', 15.00, 0.00, 100.00, CURRENT_TIMESTAMP + INTERVAL '90 days', NULL, true)
ON CONFLICT (code) DO NOTHING;

-- Create function to auto-cancel unpaid bookings
CREATE OR REPLACE FUNCTION cancel_unpaid_bookings()
RETURNS void AS $$
BEGIN
    UPDATE bookings
    SET status = 'cancelled',
        payment_status = 'expired'
    WHERE payment_status = 'pending'
    AND payment_deadline < CURRENT_TIMESTAMP
    AND status = 'confirmed';
END;
$$ LANGUAGE plpgsql;

-- Done!


- =====================================================
-- ADMIN & MANAGEMENT SYSTEM SCHEMA
-- Requirements 19-23
-- =====================================================

-- =====================================================
-- REQUIREMENT 19: Route, Schedule & Price Management
-- =====================================================

-- Add audit columns to flights table for tracking changes
ALTER TABLE flights ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id);
ALTER TABLE flights ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES users(id);
ALTER TABLE flights ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE flights ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE flights ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Create routes table for managing flight routes
CREATE TABLE IF NOT EXISTS routes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    origin VARCHAR(100) NOT NULL,
    destination VARCHAR(100) NOT NULL,
    distance_km INTEGER,
    estimated_duration_minutes INTEGER,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(origin, destination)
);

-- Create price_history table for tracking price changes
CREATE TABLE IF NOT EXISTS price_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flight_id UUID NOT NULL REFERENCES flights(id) ON DELETE CASCADE,
    old_price DECIMAL(10, 2),
    new_price DECIMAL(10, 2) NOT NULL,
    changed_by UUID REFERENCES users(id),
    change_reason TEXT,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- REQUIREMENT 20: Real-time Seat Availability Management
-- =====================================================

-- Add admin management columns to seats table
ALTER TABLE seats ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN DEFAULT false;
ALTER TABLE seats ADD COLUMN IF NOT EXISTS blocked_reason TEXT;
ALTER TABLE seats ADD COLUMN IF NOT EXISTS blocked_by UUID REFERENCES users(id);
ALTER TABLE seats ADD COLUMN IF NOT EXISTS blocked_at TIMESTAMP WITH TIME ZONE;

-- Create seat_availability_log for tracking seat status changes
CREATE TABLE IF NOT EXISTS seat_availability_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flight_id UUID NOT NULL REFERENCES flights(id) ON DELETE CASCADE,
    seat_number VARCHAR(10) NOT NULL,
    action VARCHAR(50) NOT NULL, -- 'occupied', 'freed', 'blocked', 'unblocked'
    performed_by UUID REFERENCES users(id),
    booking_id UUID REFERENCES bookings(id),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- REQUIREMENT 21: Booking Statistics & Reports
-- =====================================================

-- Create booking_statistics view for quick reporting
CREATE OR REPLACE VIEW booking_statistics AS
SELECT 
    DATE(booking_date) as booking_day,
    COUNT(*) as total_bookings,
    COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed_bookings,
    COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_bookings,
    SUM(total_price) as total_revenue,
    AVG(total_price) as average_booking_value,
    COUNT(DISTINCT user_id) as unique_customers
FROM bookings
GROUP BY DATE(booking_date)
ORDER BY booking_day DESC;

-- Create flight_performance view for route analysis
CREATE OR REPLACE VIEW flight_performance AS
SELECT 
    f.id as flight_id,
    f.flight_number,
    f.origin,
    f.destination,
    f.departure_time,
    f.total_seats,
    f.available_seats,
    (f.total_seats - f.available_seats) as seats_booked,
    ROUND(((f.total_seats - f.available_seats)::DECIMAL / f.total_seats * 100), 2) as occupancy_rate,
    COUNT(b.id) as booking_count,
    SUM(b.total_price) as total_revenue
FROM flights f
LEFT JOIN bookings b ON f.id = b.flight_id AND b.status = 'confirmed'
GROUP BY f.id, f.flight_number, f.origin, f.destination, f.departure_time, f.total_seats, f.available_seats;

-- Create revenue_by_route view
CREATE OR REPLACE VIEW revenue_by_route AS
SELECT 
    f.origin,
    f.destination,
    COUNT(b.id) as total_bookings,
    SUM(b.total_price) as total_revenue,
    AVG(b.total_price) as average_ticket_price,
    COUNT(DISTINCT DATE(b.booking_date)) as days_active
FROM flights f
LEFT JOIN bookings b ON f.id = b.flight_id AND b.status = 'confirmed'
GROUP BY f.origin, f.destination
ORDER BY total_revenue DESC;

-- =====================================================
-- REQUIREMENT 22: Cancellation & Refund Policies
-- =====================================================

-- Create cancellation_policies table
CREATE TABLE IF NOT EXISTS cancellation_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    hours_before_departure INTEGER NOT NULL, -- Minimum hours before departure for cancellation
    refund_percentage DECIMAL(5, 2) NOT NULL, -- Percentage of refund (0-100)
    cancellation_fee DECIMAL(10, 2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create refunds table
CREATE TABLE IF NOT EXISTS refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    payment_id UUID REFERENCES payments(id),
    refund_amount DECIMAL(10, 2) NOT NULL,
    refund_percentage DECIMAL(5, 2),
    cancellation_fee DECIMAL(10, 2) DEFAULT 0,
    policy_id UUID REFERENCES cancellation_policies(id),
    refund_status VARCHAR(20) DEFAULT 'pending', -- pending, approved, processed, rejected
    refund_method VARCHAR(50), -- original_payment, bank_transfer, etc.
    requested_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    processed_by UUID REFERENCES users(id),
    refund_reason TEXT,
    admin_notes TEXT,
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP WITH TIME ZONE,
    processed_at TIMESTAMP WITH TIME ZONE
);

-- Add policy reference to bookings
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancellation_policy_id UUID REFERENCES cancellation_policies(id);

-- =====================================================
-- REQUIREMENT 23: Promotional Codes & Discounts Management
-- =====================================================

-- Enhance discount_codes table (already exists, adding admin columns)
ALTER TABLE discount_codes ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id);
ALTER TABLE discount_codes ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES users(id);
ALTER TABLE discount_codes ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE discount_codes ADD COLUMN IF NOT EXISTS applicable_routes TEXT[]; -- Array of route patterns
ALTER TABLE discount_codes ADD COLUMN IF NOT EXISTS applicable_user_types VARCHAR(50)[]; -- ['all', 'new', 'returning', 'vip']
ALTER TABLE discount_codes ADD COLUMN IF NOT EXISTS max_uses_per_user INTEGER DEFAULT 1;

-- Create promotional_campaigns table
CREATE TABLE IF NOT EXISTS promotional_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_name VARCHAR(100) NOT NULL,
    description TEXT,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Link discount codes to campaigns
ALTER TABLE discount_codes ADD COLUMN IF NOT EXISTS campaign_id UUID REFERENCES promotional_campaigns(id);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_flights_created_by ON flights(created_by);
CREATE INDEX IF NOT EXISTS idx_flights_is_active ON flights(is_active);
CREATE INDEX IF NOT EXISTS idx_routes_origin_dest ON routes(origin, destination);
CREATE INDEX IF NOT EXISTS idx_price_history_flight ON price_history(flight_id);
CREATE INDEX IF NOT EXISTS idx_seats_blocked ON seats(is_blocked);
CREATE INDEX IF NOT EXISTS idx_seat_log_flight ON seat_availability_log(flight_id);
CREATE INDEX IF NOT EXISTS idx_refunds_booking ON refunds(booking_id);
CREATE INDEX IF NOT EXISTS idx_refunds_status ON refunds(refund_status);
CREATE INDEX IF NOT EXISTS idx_discount_campaign ON discount_codes(campaign_id);

-- =====================================================
-- COMMENTS FOR DOCUMENTATION
-- =====================================================

COMMENT ON TABLE routes IS 'Manages flight routes between cities';
COMMENT ON TABLE price_history IS 'Tracks all price changes for flights';
COMMENT ON TABLE seat_availability_log IS 'Audit log for seat status changes';
COMMENT ON TABLE cancellation_policies IS 'Defines refund policies based on cancellation timing';
COMMENT ON TABLE refunds IS 'Tracks refund requests and processing';
COMMENT ON TABLE promotional_campaigns IS 'Marketing campaigns with associated discount codes';

COMMENT ON COLUMN flights.is_active IS 'Whether this flight is currently bookable';
COMMENT ON COLUMN seats.is_blocked IS 'Admin-blocked seats (maintenance, VIP hold, etc.)';
COMMENT ON COLUMN discount_codes.applicable_routes IS 'Route patterns this code applies to (e.g., ["LAH-DXB", "ISB-*"])';
COMMENT ON COLUMN discount_codes.max_uses_per_user IS 'Maximum times a single user can use this code';

-- =====================================================
-- SAMPLE DATA
-- =====================================================

-- Insert default cancellation policies
INSERT INTO cancellation_policies (policy_name, description, hours_before_departure, refund_percentage, cancellation_fee, is_active)
VALUES 
    ('Flexible', 'Full refund up to 24 hours before departure', 24, 100.00, 0, true),
    ('Standard', '75% refund up to 48 hours before departure', 48, 75.00, 25.00, true),
    ('Economy', '50% refund up to 72 hours before departure', 72, 50.00, 50.00, true),
    ('Non-Refundable', 'No refund allowed', 0, 0.00, 0, true)
ON CONFLICT (policy_name) DO NOTHING;

-- =====================================================
-- HELPER FUNCTIONS
-- =====================================================

-- Function to calculate refund amount based on policy
CREATE OR REPLACE FUNCTION calculate_refund_amount(
    p_booking_id UUID,
    p_policy_id UUID
)
RETURNS TABLE (
    refund_amount DECIMAL(10, 2),
    cancellation_fee DECIMAL(10, 2),
    refund_percentage DECIMAL(5, 2)
) AS $$
DECLARE
    v_booking_price DECIMAL(10, 2);
    v_policy RECORD;
BEGIN
    -- Get booking price
    SELECT total_price INTO v_booking_price
    FROM bookings WHERE id = p_booking_id;
    
    -- Get policy details
    SELECT * INTO v_policy
    FROM cancellation_policies WHERE id = p_policy_id;
    
    -- Calculate refund
    RETURN QUERY SELECT 
        (v_booking_price * v_policy.refund_percentage / 100) - v_policy.cancellation_fee,
        v_policy.cancellation_fee,
        v_policy.refund_percentage;
END;
$$ LANGUAGE plpgsql;

-- Function to get booking statistics for a date range
CREATE OR REPLACE FUNCTION get_booking_stats(
    start_date TIMESTAMP WITH TIME ZONE,
    end_date TIMESTAMP WITH TIME ZONE
)
RETURNS TABLE (
    total_bookings BIGINT,
    confirmed_bookings BIGINT,
    cancelled_bookings BIGINT,
    total_revenue DECIMAL(10, 2),
    average_booking_value DECIMAL(10, 2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*)::BIGINT,
        COUNT(CASE WHEN status = 'confirmed' THEN 1 END)::BIGINT,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END)::BIGINT,
        COALESCE(SUM(total_price), 0),
        COALESCE(AVG(total_price), 0)
    FROM bookings
    WHERE booking_date BETWEEN start_date AND end_date;
END;
$$ LANGUAGE plpgsql;

-- Function to block/unblock seats
CREATE OR REPLACE FUNCTION manage_seat_block(
    p_flight_id UUID,
    p_seat_number VARCHAR(10),
    p_is_blocked BOOLEAN,
    p_reason TEXT,
    p_admin_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE seats
    SET is_blocked = p_is_blocked,
        blocked_reason = CASE WHEN p_is_blocked THEN p_reason ELSE NULL END,
        blocked_by = CASE WHEN p_is_blocked THEN p_admin_id ELSE NULL END,
        blocked_at = CASE WHEN p_is_blocked THEN CURRENT_TIMESTAMP ELSE NULL END
    WHERE flight_id = p_flight_id AND seat_number = p_seat_number;
    
    -- Log the action
    INSERT INTO seat_availability_log (flight_id, seat_number, action, performed_by, notes)
    VALUES (p_flight_id, p_seat_number, 
            CASE WHEN p_is_blocked THEN 'blocked' ELSE 'unblocked' END,
            p_admin_id, p_reason);
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- Done!