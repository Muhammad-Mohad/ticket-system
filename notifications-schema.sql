-- Add to supabase-schema.sql

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL, -- 'reminder', 'schedule_change', 'cancellation', 'general'
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(user_id, is_read);

-- Support tickets table
CREATE TABLE IF NOT EXISTS support_tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'open', -- 'open', 'in_progress', 'resolved', 'closed'
  priority VARCHAR(50) DEFAULT 'medium', -- 'low', 'medium', 'high'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_support_tickets_user ON support_tickets(user_id);
CREATE INDEX idx_support_tickets_status ON support_tickets(status);

-- Function to send departure reminders (run daily)
CREATE OR REPLACE FUNCTION send_departure_reminders()
RETURNS void AS $$
BEGIN
  INSERT INTO notifications (user_id, type, title, message, booking_id)
  SELECT 
    b.user_id,
    'reminder',
    'Flight Departure Reminder',
    'Your flight ' || f.flight_number || ' from ' || f.origin || ' to ' || f.destination || 
    ' departs in 24 hours on ' || TO_CHAR(f.departure_time, 'Mon DD, YYYY at HH24:MI'),
    b.id
  FROM bookings b
  JOIN flights f ON b.flight_id = f.id
  WHERE b.status = 'confirmed'
    AND b.payment_status = 'completed'
    AND f.departure_time BETWEEN NOW() + INTERVAL '23 hours' AND NOW() + INTERVAL '25 hours'
    AND NOT EXISTS (
      SELECT 1 FROM notifications n 
      WHERE n.booking_id = b.id 
      AND n.type = 'reminder'
      AND n.created_at > NOW() - INTERVAL '2 days'
    );
END;
$$ LANGUAGE plpgsql;
