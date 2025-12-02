-- =====================================================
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
