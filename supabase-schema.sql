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
