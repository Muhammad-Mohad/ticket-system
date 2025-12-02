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
