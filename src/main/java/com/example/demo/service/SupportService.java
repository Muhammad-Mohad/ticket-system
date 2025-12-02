package com.example.demo.service;

import com.example.demo.model.SupportTicket;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class SupportService {
  private final JdbcTemplate jdbcTemplate;
  private final EmailService emailService;

  public SupportService(JdbcTemplate jdbcTemplate, EmailService emailService) {
    this.jdbcTemplate = jdbcTemplate;
    this.emailService = emailService;
  }

  public SupportTicket createTicket(SupportTicket ticket) {
    if (ticket.getId() == null)
      ticket.setId(UUID.randomUUID());

    String sql = "INSERT INTO support_tickets (id, user_id, name, email, subject, message, status, priority) " +
        "VALUES (?::uuid, ?::uuid, ?, ?, ?, ?, ?, ?) RETURNING id";

    jdbcTemplate.update(sql,
        ticket.getId().toString(),
        ticket.getUserId() != null ? ticket.getUserId().toString() : null,
        ticket.getName(),
        ticket.getEmail(),
        ticket.getSubject(),
        ticket.getMessage(),
        "open",
        ticket.getPriority() != null ? ticket.getPriority() : "medium");

    // Send confirmation email
    emailService.sendEmail(ticket.getEmail(),
        "Support Ticket Created - " + ticket.getSubject(),
        "Dear " + ticket.getName() + ",\n\nYour support ticket has been created.\n\nTicket ID: " + ticket.getId() +
            "\nSubject: " + ticket.getSubject() + "\n\nWe'll respond shortly.\n\nBest regards,\nTicketFlow Support");

    return ticket;
  }

  public List<SupportTicket> getUserTickets(UUID userId) {
    String sql = "SELECT * FROM support_tickets WHERE user_id = ?::uuid ORDER BY created_at DESC";
    return jdbcTemplate.query(sql, (rs, rowNum) -> {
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
      OffsetDateTime createdAt = rs.getObject("created_at", OffsetDateTime.class);
      if (createdAt != null)
        t.setCreatedAt(createdAt.toLocalDateTime());
      return t;
    }, userId.toString());
  }
}
