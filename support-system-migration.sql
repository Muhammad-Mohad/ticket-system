-- ========================================
-- SUPPORT TICKET SYSTEM MIGRATION
-- Run this file to add support staff assignment functionality
-- ========================================

-- Add assigned_to column to support_tickets table
ALTER TABLE support_tickets 
ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS assigned_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS resolution_notes TEXT,
ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'general'; -- 'booking', 'payment', 'flight', 'account', 'general'

-- Create index for assigned tickets
CREATE INDEX IF NOT EXISTS idx_support_tickets_assigned ON support_tickets(assigned_to);
CREATE INDEX IF NOT EXISTS idx_support_tickets_category ON support_tickets(category);

-- Create ticket_responses table for conversation history
CREATE TABLE IF NOT EXISTS ticket_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT false, -- Internal notes only visible to staff
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ticket_responses_ticket ON ticket_responses(ticket_id);
CREATE INDEX IF NOT EXISTS idx_ticket_responses_user ON ticket_responses(user_id);

-- Create ticket_attachments table (optional for future)
CREATE TABLE IF NOT EXISTS ticket_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
    response_id UUID REFERENCES ticket_responses(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    file_size INTEGER,
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ticket_attachments_ticket ON ticket_attachments(ticket_id);

-- Add trigger to update support_tickets updated_at
CREATE TRIGGER update_support_tickets_updated_at 
BEFORE UPDATE ON support_tickets
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to auto-assign tickets to available support staff (round-robin)
CREATE OR REPLACE FUNCTION auto_assign_ticket(p_ticket_id UUID)
RETURNS UUID AS $$
DECLARE
    v_support_staff_id UUID;
    v_ticket_count INTEGER;
BEGIN
    -- Find support staff with least assigned open tickets
    SELECT u.id INTO v_support_staff_id
    FROM users u
    LEFT JOIN support_tickets st ON st.assigned_to = u.id AND st.status IN ('open', 'in_progress')
    WHERE u.role = 'support'
    GROUP BY u.id
    ORDER BY COUNT(st.id) ASC, RANDOM()
    LIMIT 1;
    
    -- If no support staff found, return NULL
    IF v_support_staff_id IS NULL THEN
        RETURN NULL;
    END IF;
    
    -- Assign ticket
    UPDATE support_tickets
    SET assigned_to = v_support_staff_id,
        assigned_at = CURRENT_TIMESTAMP,
        status = 'in_progress'
    WHERE id = p_ticket_id;
    
    RETURN v_support_staff_id;
END;
$$ LANGUAGE plpgsql;

-- Function to resolve ticket and notify customer
CREATE OR REPLACE FUNCTION resolve_ticket(
    p_ticket_id UUID,
    p_resolved_by UUID,
    p_resolution_notes TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
    v_user_id UUID;
    v_subject VARCHAR(255);
BEGIN
    -- Get ticket details
    SELECT user_id, subject INTO v_user_id, v_subject
    FROM support_tickets
    WHERE id = p_ticket_id;
    
    IF v_user_id IS NULL THEN
        RETURN FALSE;
    END IF;
    
    -- Update ticket
    UPDATE support_tickets
    SET status = 'resolved',
        resolved_at = CURRENT_TIMESTAMP,
        resolved_by = p_resolved_by,
        resolution_notes = p_resolution_notes
    WHERE id = p_ticket_id;
    
    -- Create notification for customer
    INSERT INTO notifications (user_id, type, title, message, metadata)
    VALUES (
        v_user_id,
        'support',
        'Support Ticket Resolved',
        'Your support ticket "' || v_subject || '" has been resolved. Check your support tickets for details.',
        jsonb_build_object('ticket_id', p_ticket_id, 'action', 'resolved')
    );
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Function to notify customer when ticket is assigned
CREATE OR REPLACE FUNCTION notify_ticket_assignment()
RETURNS TRIGGER AS $$
DECLARE
    v_staff_name VARCHAR(255);
BEGIN
    -- Only notify if ticket was just assigned (not already assigned)
    IF NEW.assigned_to IS NOT NULL AND (OLD.assigned_to IS NULL OR OLD.assigned_to != NEW.assigned_to) THEN
        -- Get staff member name
        SELECT username INTO v_staff_name
        FROM users
        WHERE id = NEW.assigned_to;
        
        -- Create notification
        INSERT INTO notifications (user_id, type, title, message, metadata)
        VALUES (
            NEW.user_id,
            'support',
            'Support Ticket Assigned',
            'Your support ticket "' || NEW.subject || '" has been assigned to ' || COALESCE(v_staff_name, 'a support agent') || ' and is being reviewed.',
            jsonb_build_object('ticket_id', NEW.id, 'action', 'assigned', 'assigned_to', NEW.assigned_to)
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for ticket assignment notifications
DROP TRIGGER IF EXISTS trigger_notify_ticket_assignment ON support_tickets;
CREATE TRIGGER trigger_notify_ticket_assignment
AFTER UPDATE ON support_tickets
FOR EACH ROW
WHEN (NEW.assigned_to IS NOT NULL)
EXECUTE FUNCTION notify_ticket_assignment();

-- View for ticket statistics
CREATE OR REPLACE VIEW ticket_statistics AS
SELECT 
    COUNT(*) FILTER (WHERE status = 'open') as open_tickets,
    COUNT(*) FILTER (WHERE status = 'in_progress') as in_progress_tickets,
    COUNT(*) FILTER (WHERE status = 'resolved') as resolved_tickets,
    COUNT(*) FILTER (WHERE status = 'closed') as closed_tickets,
    COUNT(*) FILTER (WHERE priority = 'high') as high_priority_tickets,
    COUNT(*) FILTER (WHERE assigned_to IS NULL AND status = 'open') as unassigned_tickets,
    AVG(EXTRACT(EPOCH FROM (resolved_at - created_at))/3600) FILTER (WHERE resolved_at IS NOT NULL) as avg_resolution_hours
FROM support_tickets;

-- View for support staff workload
CREATE OR REPLACE VIEW support_staff_workload AS
SELECT 
    u.id as staff_id,
    u.username as staff_name,
    u.email as staff_email,
    COUNT(st.id) FILTER (WHERE st.status IN ('open', 'in_progress')) as active_tickets,
    COUNT(st.id) FILTER (WHERE st.status = 'resolved') as resolved_tickets,
    COUNT(st.id) as total_assigned_tickets,
    AVG(EXTRACT(EPOCH FROM (st.resolved_at - st.assigned_at))/3600) FILTER (WHERE st.resolved_at IS NOT NULL) as avg_resolution_hours
FROM users u
LEFT JOIN support_tickets st ON st.assigned_to = u.id
WHERE u.role = 'support'
GROUP BY u.id, u.username, u.email;

-- Insert sample support staff user (you can create more via signup with role 'support')
INSERT INTO users (username, password, email, role)
VALUES ('support_staff', 'support123', 'support@skydesk.com', 'support')
ON CONFLICT (username) DO NOTHING;

-- Add comments for documentation
COMMENT ON COLUMN support_tickets.assigned_to IS 'Support staff member assigned to this ticket';
COMMENT ON COLUMN support_tickets.category IS 'Ticket category: booking, payment, flight, account, general';
COMMENT ON COLUMN support_tickets.resolution_notes IS 'Notes added by support staff when resolving the ticket';
COMMENT ON TABLE ticket_responses IS 'Conversation history for support tickets';
COMMENT ON FUNCTION auto_assign_ticket IS 'Automatically assigns ticket to support staff with least workload';
COMMENT ON FUNCTION resolve_ticket IS 'Marks ticket as resolved and notifies customer';

-- Grant permissions (adjust based on your RLS policies)
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_attachments ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own tickets
CREATE POLICY "Users can view own tickets" ON support_tickets
    FOR SELECT USING (auth.uid() = user_id);

-- Policy: Users can create tickets
CREATE POLICY "Users can create tickets" ON support_tickets
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy: Support staff can view all tickets
CREATE POLICY "Support staff can view all tickets" ON support_tickets
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('support', 'admin'))
    );

-- Policy: Support staff can update assigned tickets
CREATE POLICY "Support staff can update tickets" ON support_tickets
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('support', 'admin'))
    );

-- Policy: Users can view responses to their tickets
CREATE POLICY "Users can view own ticket responses" ON ticket_responses
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM support_tickets st 
            WHERE st.id = ticket_responses.ticket_id 
            AND st.user_id = auth.uid()
        )
        AND is_internal = false
    );

-- Policy: Support staff can view all responses
CREATE POLICY "Support staff can view all responses" ON ticket_responses
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('support', 'admin'))
    );

-- Policy: Users and staff can create responses
CREATE POLICY "Users and staff can create responses" ON ticket_responses
    FOR INSERT WITH CHECK (
        auth.uid() = user_id AND (
            -- User can respond to their own ticket
            EXISTS (
                SELECT 1 FROM support_tickets st 
                WHERE st.id = ticket_responses.ticket_id 
                AND st.user_id = auth.uid()
            )
            OR
            -- Staff can respond to any ticket
            EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('support', 'admin'))
        )
    );

-- ========================================
-- MIGRATION COMPLETE
-- ========================================
-- Next steps:
-- 1. Run this SQL file in your database
-- 2. Create support staff accounts with role='support'
-- 3. Use the backend API endpoints to manage tickets
-- 4. Frontend pages will connect to these endpoints
-- ========================================
