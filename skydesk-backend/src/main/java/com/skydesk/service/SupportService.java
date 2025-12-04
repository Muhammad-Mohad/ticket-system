package com.skydesk.service;

import com.skydesk.model.SupportTicket;
import com.skydesk.model.TicketResponse;
import com.skydesk.model.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class SupportService {
  private final JdbcTemplate jdbcTemplate;
  private final EmailService emailService;

  public SupportService(JdbcTemplate jdbcTemplate, EmailService emailService) {
    this.jdbcTemplate = jdbcTemplate;
    this.emailService = emailService;
  }

  // Customer creates ticket
  public SupportTicket createTicket(SupportTicket ticket) {
    if (ticket.getId() == null)
      ticket.setId(UUID.randomUUID());

    String sql = "INSERT INTO support_tickets (id, user_id, name, email, subject, message, status, priority, category) "
        +
        "VALUES (?::uuid, ?::uuid, ?, ?, ?, ?, ?, ?, ?)";

    jdbcTemplate.update(sql,
        ticket.getId().toString(),
        ticket.getUserId() != null ? ticket.getUserId().toString() : null,
        ticket.getName(),
        ticket.getEmail(),
        ticket.getSubject(),
        ticket.getMessage(),
        "open",
        ticket.getPriority() != null ? ticket.getPriority() : "medium",
        ticket.getCategory() != null ? ticket.getCategory() : "general");

    // Send confirmation email
    emailService.sendEmail(ticket.getEmail(),
        "Support Ticket Created - " + ticket.getSubject(),
        "Dear " + ticket.getName() + ",\n\nYour support ticket has been created.\n\nTicket ID: " + ticket.getId() +
            "\nSubject: " + ticket.getSubject() + "\n\nWe'll respond shortly.\n\nBest regards,\nSkyDesk Support");

    return ticket;
  }

  // Get user's tickets
  public List<SupportTicket> getUserTickets(UUID userId) {
    String sql = "SELECT st.*, u.username as assigned_to_name " +
        "FROM support_tickets st " +
        "LEFT JOIN users u ON st.assigned_to = u.id " +
        "WHERE st.user_id = ?::uuid ORDER BY st.created_at DESC";

    return jdbcTemplate.query(sql, (rs, rowNum) -> mapTicket(rs), userId.toString());
  }

  // Get all tickets (Admin view)
  public List<SupportTicket> getAllTickets() {
    String sql = "SELECT st.*, u.username as assigned_to_name " +
        "FROM support_tickets st " +
        "LEFT JOIN users u ON st.assigned_to = u.id " +
        "ORDER BY " +
        "CASE st.status " +
        "  WHEN 'open' THEN 1 " +
        "  WHEN 'in_progress' THEN 2 " +
        "  WHEN 'resolved' THEN 3 " +
        "  WHEN 'closed' THEN 4 " +
        "END, " +
        "CASE st.priority " +
        "  WHEN 'high' THEN 1 " +
        "  WHEN 'medium' THEN 2 " +
        "  WHEN 'low' THEN 3 " +
        "END, " +
        "st.created_at DESC";

    return jdbcTemplate.query(sql, (rs, rowNum) -> mapTicket(rs));
  }

  // Get tickets assigned to support staff
  public List<SupportTicket> getAssignedTickets(UUID staffId) {
    String sql = "SELECT st.*, u.username as assigned_to_name " +
        "FROM support_tickets st " +
        "LEFT JOIN users u ON st.assigned_to = u.id " +
        "WHERE st.assigned_to = ?::uuid " +
        "ORDER BY st.created_at DESC";

    return jdbcTemplate.query(sql, (rs, rowNum) -> mapTicket(rs), staffId.toString());
  }

  // Get unassigned tickets
  public List<SupportTicket> getUnassignedTickets() {
    String sql = "SELECT st.*, u.username as assigned_to_name " +
        "FROM support_tickets st " +
        "LEFT JOIN users u ON st.assigned_to = u.id " +
        "WHERE st.assigned_to IS NULL AND st.status = 'open' " +
        "ORDER BY " +
        "CASE st.priority " +
        "  WHEN 'high' THEN 1 " +
        "  WHEN 'medium' THEN 2 " +
        "  WHEN 'low' THEN 3 " +
        "END, " +
        "st.created_at ASC";

    return jdbcTemplate.query(sql, (rs, rowNum) -> mapTicket(rs));
  }

  // Admin assigns ticket to support staff
  public SupportTicket assignTicket(UUID ticketId, UUID staffId) {
    String sql = "UPDATE support_tickets " +
        "SET assigned_to = ?, assigned_at = CURRENT_TIMESTAMP, status = 'in_progress', updated_at = CURRENT_TIMESTAMP "
        +
        "WHERE id = ?";

    jdbcTemplate.update(sql, staffId, ticketId);

    return getTicketById(ticketId);
  }

  // Auto-assign ticket using database function
  public SupportTicket autoAssignTicket(UUID ticketId) {
    String sql = "SELECT auto_assign_ticket(?::uuid)";
    UUID assignedStaffId = jdbcTemplate.queryForObject(sql, UUID.class, ticketId.toString());

    if (assignedStaffId != null) {
      return getTicketById(ticketId);
    }
    return null;
  }

  // Support staff resolves ticket
  public SupportTicket resolveTicket(UUID ticketId, UUID resolvedBy, String resolutionNotes) {
    String sql = "SELECT resolve_ticket(?::uuid, ?::uuid, ?)";
    jdbcTemplate.queryForObject(sql, Boolean.class, ticketId.toString(), resolvedBy.toString(), resolutionNotes);

    return getTicketById(ticketId);
  }

  // Update ticket status
  public SupportTicket updateTicketStatus(UUID ticketId, String status) {
    String sql = "UPDATE support_tickets SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?::uuid";
    jdbcTemplate.update(sql, status, ticketId.toString());

    return getTicketById(ticketId);
  }

  // Get ticket by ID
  public SupportTicket getTicketById(UUID ticketId) {
    String sql = "SELECT st.*, u.username as assigned_to_name " +
        "FROM support_tickets st " +
        "LEFT JOIN users u ON st.assigned_to = u.id " +
        "WHERE st.id = ?::uuid";

    List<SupportTicket> tickets = jdbcTemplate.query(sql, (rs, rowNum) -> mapTicket(rs), ticketId.toString());
    return tickets.isEmpty() ? null : tickets.get(0);
  }

  // Add response to ticket
  public TicketResponse addResponse(TicketResponse response) {
    if (response.getId() == null)
      response.setId(UUID.randomUUID());

    String sql = "INSERT INTO ticket_responses (id, ticket_id, user_id, message, is_internal) " +
        "VALUES (?::uuid, ?::uuid, ?::uuid, ?, ?)";

    jdbcTemplate.update(sql,
        response.getId().toString(),
        response.getTicketId().toString(),
        response.getUserId().toString(),
        response.getMessage(),
        response.isInternal());

    return response;
  }

  // Get responses for a ticket
  public List<TicketResponse> getTicketResponses(UUID ticketId, boolean includeInternal) {
    String sql = "SELECT tr.*, u.username as user_name, u.role as user_role " +
        "FROM ticket_responses tr " +
        "JOIN users u ON tr.user_id = u.id " +
        "WHERE tr.ticket_id = ?::uuid";

    if (!includeInternal) {
      sql += " AND tr.is_internal = false";
    }

    sql += " ORDER BY tr.created_at ASC";

    return jdbcTemplate.query(sql, (rs, rowNum) -> {
      TicketResponse tr = new TicketResponse();
      tr.setId(UUID.fromString(rs.getString("id")));
      tr.setTicketId(UUID.fromString(rs.getString("ticket_id")));
      tr.setUserId(UUID.fromString(rs.getString("user_id")));
      tr.setUserName(rs.getString("user_name"));
      tr.setUserRole(rs.getString("user_role"));
      tr.setMessage(rs.getString("message"));
      tr.setInternal(rs.getBoolean("is_internal"));
      OffsetDateTime createdAt = rs.getObject("created_at", OffsetDateTime.class);
      if (createdAt != null)
        tr.setCreatedAt(createdAt.toLocalDateTime());
      return tr;
    }, ticketId.toString());
  }

  // Get all support staff
  public List<User> getSupportStaff() {
    String sql = "SELECT id, username, email, role FROM users WHERE role = 'support'";

    return jdbcTemplate.query(sql, (rs, rowNum) -> {
      User user = new User();
      user.setId(UUID.fromString(rs.getString("id")));
      user.setUsername(rs.getString("username"));
      user.setEmail(rs.getString("email"));
      user.setRole(rs.getString("role"));
      return user;
    });
  }

  // Get ticket statistics
  public Map<String, Object> getTicketStatistics() {
    String sql = "SELECT * FROM ticket_statistics";

    return jdbcTemplate.queryForMap(sql);
  }

  // Get support staff workload
  public List<Map<String, Object>> getSupportStaffWorkload() {
    String sql = "SELECT * FROM support_staff_workload ORDER BY active_tickets DESC";

    return jdbcTemplate.queryForList(sql);
  }

  // Helper method to map ResultSet to SupportTicket
  private SupportTicket mapTicket(java.sql.ResultSet rs) throws java.sql.SQLException {
    SupportTicket t = new SupportTicket();
    t.setId(UUID.fromString(rs.getString("id")));

    String uid = rs.getString("user_id");
    if (uid != null)
      t.setUserId(UUID.fromString(uid));

    t.setName(rs.getString("name"));
    t.setEmail(rs.getString("email"));
    t.setSubject(rs.getString("subject"));
    t.setMessage(rs.getString("message"));
    t.setStatus(rs.getString("status"));
    t.setPriority(rs.getString("priority"));
    t.setCategory(rs.getString("category"));

    String assignedTo = rs.getString("assigned_to");
    if (assignedTo != null) {
      t.setAssignedTo(UUID.fromString(assignedTo));
      t.setAssignedToName(rs.getString("assigned_to_name"));
    }

    OffsetDateTime assignedAt = rs.getObject("assigned_at", OffsetDateTime.class);
    if (assignedAt != null)
      t.setAssignedAt(assignedAt.toLocalDateTime());

    String resolvedBy = rs.getString("resolved_by");
    if (resolvedBy != null)
      t.setResolvedBy(UUID.fromString(resolvedBy));

    OffsetDateTime resolvedAt = rs.getObject("resolved_at", OffsetDateTime.class);
    if (resolvedAt != null)
      t.setResolvedAt(resolvedAt.toLocalDateTime());

    t.setResolutionNotes(rs.getString("resolution_notes"));

    OffsetDateTime createdAt = rs.getObject("created_at", OffsetDateTime.class);
    if (createdAt != null)
      t.setCreatedAt(createdAt.toLocalDateTime());

    OffsetDateTime updatedAt = rs.getObject("updated_at", OffsetDateTime.class);
    if (updatedAt != null)
      t.setUpdatedAt(updatedAt.toLocalDateTime());

    return t;
  }
}
