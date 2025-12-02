package com.example.demo.service;

import com.example.demo.model.Notification;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class NotificationService {
  private final JdbcTemplate jdbcTemplate;

  public NotificationService(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  public List<Notification> getUserNotifications(UUID userId) {
    String sql = "SELECT * FROM notifications WHERE user_id = ?::uuid ORDER BY created_at DESC LIMIT 50";
    return jdbcTemplate.query(sql, (rs, rowNum) -> {
      Notification n = new Notification();
      n.setId(UUID.fromString(rs.getString("id")));
      n.setUserId(UUID.fromString(rs.getString("user_id")));
      n.setType(rs.getString("type"));
      n.setTitle(rs.getString("title"));
      n.setMessage(rs.getString("message"));
      String bookingId = rs.getString("booking_id");
      if (bookingId != null)
        n.setBookingId(UUID.fromString(bookingId));
      n.setRead(rs.getBoolean("is_read"));
      OffsetDateTime createdAt = rs.getObject("created_at", OffsetDateTime.class);
      if (createdAt != null)
        n.setCreatedAt(createdAt.toLocalDateTime());
      return n;
    }, userId.toString());
  }

  public int getUnreadCount(UUID userId) {
    String sql = "SELECT COUNT(*) FROM notifications WHERE user_id = ?::uuid AND is_read = false";
    return jdbcTemplate.queryForObject(sql, Integer.class, userId.toString());
  }

  public void markAsRead(UUID notificationId) {
    String sql = "UPDATE notifications SET is_read = true WHERE id = ?::uuid";
    jdbcTemplate.update(sql, notificationId.toString());
  }

  public void markAllAsRead(UUID userId) {
    String sql = "UPDATE notifications SET is_read = true WHERE user_id = ?::uuid";
    jdbcTemplate.update(sql, userId.toString());
  }

  public void createNotification(UUID userId, String type, String title, String message, UUID bookingId) {
    String sql = "INSERT INTO notifications (user_id, type, title, message, booking_id) VALUES (?::uuid, ?, ?, ?, ?::uuid)";
    jdbcTemplate.update(sql, userId.toString(), type, title, message, bookingId != null ? bookingId.toString() : null);
  }

  public void sendDepartureReminders() {
    jdbcTemplate.execute("SELECT send_departure_reminders()");
  }
}
