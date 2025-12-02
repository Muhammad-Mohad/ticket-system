package com.example.demo.controller;

import com.example.demo.model.Notification;
import com.example.demo.model.SupportTicket;
import com.example.demo.service.NotificationService;
import com.example.demo.service.SupportService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {
  private final NotificationService notificationService;
  private final SupportService supportService;

  public NotificationController(NotificationService notificationService, SupportService supportService) {
    this.notificationService = notificationService;
    this.supportService = supportService;
  }

  @GetMapping("/user/{userId}")
  public ResponseEntity<List<Notification>> getUserNotifications(@PathVariable UUID userId) {
    return ResponseEntity.ok(notificationService.getUserNotifications(userId));
  }

  @GetMapping("/user/{userId}/unread-count")
  public ResponseEntity<Map<String, Integer>> getUnreadCount(@PathVariable UUID userId) {
    return ResponseEntity.ok(Map.of("count", notificationService.getUnreadCount(userId)));
  }

  @PostMapping("/{id}/read")
  public ResponseEntity<Void> markAsRead(@PathVariable UUID id) {
    notificationService.markAsRead(id);
    return ResponseEntity.ok().build();
  }

  @PostMapping("/user/{userId}/read-all")
  public ResponseEntity<Void> markAllAsRead(@PathVariable UUID userId) {
    notificationService.markAllAsRead(userId);
    return ResponseEntity.ok().build();
  }

  @PostMapping("/support")
  public ResponseEntity<SupportTicket> createSupportTicket(@RequestBody SupportTicket ticket) {
    return ResponseEntity.ok(supportService.createTicket(ticket));
  }

  @GetMapping("/support/user/{userId}")
  public ResponseEntity<List<SupportTicket>> getUserTickets(@PathVariable UUID userId) {
    return ResponseEntity.ok(supportService.getUserTickets(userId));
  }
}
