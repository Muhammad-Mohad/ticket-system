package com.skydesk.controller;

import com.skydesk.model.SupportTicket;
import com.skydesk.model.TicketResponse;
import com.skydesk.model.User;
import com.skydesk.service.SupportService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/support")
@CrossOrigin(origins = "http://localhost:5173")
public class SupportController {
  private final SupportService supportService;

  public SupportController(SupportService supportService) {
    this.supportService = supportService;
  }

  @PostMapping("/tickets")
  public ResponseEntity<SupportTicket> createTicket(@RequestBody SupportTicket ticket) {
    return ResponseEntity.ok(supportService.createTicket(ticket));
  }

  @GetMapping("/tickets/user/{userId}")
  public ResponseEntity<List<SupportTicket>> getUserTickets(@PathVariable UUID userId) {
    return ResponseEntity.ok(supportService.getUserTickets(userId));
  }

  @GetMapping("/tickets/{ticketId}")
  public ResponseEntity<SupportTicket> getTicket(@PathVariable UUID ticketId) {
    SupportTicket ticket = supportService.getTicketById(ticketId);
    if (ticket == null) {
      return ResponseEntity.notFound().build();
    }
    return ResponseEntity.ok(ticket);
  }

  @PostMapping("/tickets/{ticketId}/responses")
  public ResponseEntity<TicketResponse> addResponse(
      @PathVariable UUID ticketId,
      @RequestBody TicketResponse response) {
    response.setTicketId(ticketId);
    return ResponseEntity.ok(supportService.addResponse(response));
  }

  @GetMapping("/tickets/{ticketId}/responses")
  public ResponseEntity<List<TicketResponse>> getTicketResponses(@PathVariable UUID ticketId) {
    return ResponseEntity.ok(supportService.getTicketResponses(ticketId, false));
  }

  @GetMapping("/admin/tickets")
  public ResponseEntity<List<SupportTicket>> getAllTickets() {
    return ResponseEntity.ok(supportService.getAllTickets());
  }

  @GetMapping("/admin/tickets/unassigned")
  public ResponseEntity<List<SupportTicket>> getUnassignedTickets() {
    return ResponseEntity.ok(supportService.getUnassignedTickets());
  }

  @PostMapping("/admin/tickets/{ticketId}/assign")
  public ResponseEntity<SupportTicket> assignTicket(
      @PathVariable UUID ticketId,
      @RequestBody Map<String, String> payload) {
    UUID staffId = UUID.fromString(payload.get("staffId"));
    return ResponseEntity.ok(supportService.assignTicket(ticketId, staffId));
  }

  @PostMapping("/admin/tickets/{ticketId}/auto-assign")
  public ResponseEntity<SupportTicket> autoAssignTicket(@PathVariable UUID ticketId) {
    SupportTicket ticket = supportService.autoAssignTicket(ticketId);
    if (ticket == null) {
      return ResponseEntity.badRequest().build();
    }
    return ResponseEntity.ok(ticket);
  }

  @GetMapping("/admin/staff")
  public ResponseEntity<List<User>> getSupportStaff() {
    return ResponseEntity.ok(supportService.getSupportStaff());
  }

  @GetMapping("/admin/statistics")
  public ResponseEntity<Map<String, Object>> getStatistics() {
    return ResponseEntity.ok(supportService.getTicketStatistics());
  }

  @GetMapping("/admin/staff/workload")
  public ResponseEntity<List<Map<String, Object>>> getStaffWorkload() {
    return ResponseEntity.ok(supportService.getSupportStaffWorkload());
  }

  @GetMapping("/staff/{staffId}/tickets")
  public ResponseEntity<List<SupportTicket>> getAssignedTickets(@PathVariable UUID staffId) {
    return ResponseEntity.ok(supportService.getAssignedTickets(staffId));
  }

  @PostMapping("/staff/tickets/{ticketId}/responses")
  public ResponseEntity<TicketResponse> addStaffResponse(
      @PathVariable UUID ticketId,
      @RequestBody TicketResponse response) {
    response.setTicketId(ticketId);
    return ResponseEntity.ok(supportService.addResponse(response));
  }

  @GetMapping("/staff/tickets/{ticketId}/responses")
  public ResponseEntity<List<TicketResponse>> getStaffTicketResponses(@PathVariable UUID ticketId) {
    return ResponseEntity.ok(supportService.getTicketResponses(ticketId, true));
  }

  @PostMapping("/staff/tickets/{ticketId}/resolve")
  public ResponseEntity<SupportTicket> resolveTicket(
      @PathVariable UUID ticketId,
      @RequestBody Map<String, String> payload) {
    UUID resolvedBy = UUID.fromString(payload.get("resolvedBy"));
    String resolutionNotes = payload.get("resolutionNotes");
    return ResponseEntity.ok(supportService.resolveTicket(ticketId, resolvedBy, resolutionNotes));
  }

  @PutMapping("/tickets/{ticketId}/status")
  public ResponseEntity<SupportTicket> updateStatus(
      @PathVariable UUID ticketId,
      @RequestBody Map<String, String> payload) {
    String status = payload.get("status");
    return ResponseEntity.ok(supportService.updateTicketStatus(ticketId, status));
  }
}
