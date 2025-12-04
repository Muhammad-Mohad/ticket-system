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

  // ========== CUSTOMER ENDPOINTS ==========

  // Customer creates a support ticket
  @PostMapping("/tickets")
  public ResponseEntity<SupportTicket> createTicket(@RequestBody SupportTicket ticket) {
    return ResponseEntity.ok(supportService.createTicket(ticket));
  }

  // Customer views their tickets
  @GetMapping("/tickets/user/{userId}")
  public ResponseEntity<List<SupportTicket>> getUserTickets(@PathVariable UUID userId) {
    return ResponseEntity.ok(supportService.getUserTickets(userId));
  }

  // Get single ticket details
  @GetMapping("/tickets/{ticketId}")
  public ResponseEntity<SupportTicket> getTicket(@PathVariable UUID ticketId) {
    SupportTicket ticket = supportService.getTicketById(ticketId);
    if (ticket == null) {
      return ResponseEntity.notFound().build();
    }
    return ResponseEntity.ok(ticket);
  }

  // Customer adds a response to their ticket
  @PostMapping("/tickets/{ticketId}/responses")
  public ResponseEntity<TicketResponse> addResponse(
      @PathVariable UUID ticketId,
      @RequestBody TicketResponse response) {
    response.setTicketId(ticketId);
    return ResponseEntity.ok(supportService.addResponse(response));
  }

  // Get ticket responses (customer view - no internal notes)
  @GetMapping("/tickets/{ticketId}/responses")
  public ResponseEntity<List<TicketResponse>> getTicketResponses(@PathVariable UUID ticketId) {
    return ResponseEntity.ok(supportService.getTicketResponses(ticketId, false));
  }

  // ========== ADMIN ENDPOINTS ==========

  // Admin views all tickets
  @GetMapping("/admin/tickets")
  public ResponseEntity<List<SupportTicket>> getAllTickets() {
    return ResponseEntity.ok(supportService.getAllTickets());
  }

  // Admin views unassigned tickets
  @GetMapping("/admin/tickets/unassigned")
  public ResponseEntity<List<SupportTicket>> getUnassignedTickets() {
    return ResponseEntity.ok(supportService.getUnassignedTickets());
  }

  // Admin assigns ticket to support staff
  @PostMapping("/admin/tickets/{ticketId}/assign")
  public ResponseEntity<SupportTicket> assignTicket(
      @PathVariable UUID ticketId,
      @RequestBody Map<String, String> payload) {
    UUID staffId = UUID.fromString(payload.get("staffId"));
    return ResponseEntity.ok(supportService.assignTicket(ticketId, staffId));
  }

  // Admin auto-assigns ticket (round-robin)
  @PostMapping("/admin/tickets/{ticketId}/auto-assign")
  public ResponseEntity<SupportTicket> autoAssignTicket(@PathVariable UUID ticketId) {
    SupportTicket ticket = supportService.autoAssignTicket(ticketId);
    if (ticket == null) {
      return ResponseEntity.badRequest().build();
    }
    return ResponseEntity.ok(ticket);
  }

  // Admin gets all support staff
  @GetMapping("/admin/staff")
  public ResponseEntity<List<User>> getSupportStaff() {
    return ResponseEntity.ok(supportService.getSupportStaff());
  }

  // Admin gets ticket statistics
  @GetMapping("/admin/statistics")
  public ResponseEntity<Map<String, Object>> getStatistics() {
    return ResponseEntity.ok(supportService.getTicketStatistics());
  }

  // Admin gets support staff workload
  @GetMapping("/admin/staff/workload")
  public ResponseEntity<List<Map<String, Object>>> getStaffWorkload() {
    return ResponseEntity.ok(supportService.getSupportStaffWorkload());
  }

  // ========== SUPPORT STAFF ENDPOINTS ==========

  // Support staff views assigned tickets
  @GetMapping("/staff/{staffId}/tickets")
  public ResponseEntity<List<SupportTicket>> getAssignedTickets(@PathVariable UUID staffId) {
    return ResponseEntity.ok(supportService.getAssignedTickets(staffId));
  }

  // Support staff adds response (can be internal note)
  @PostMapping("/staff/tickets/{ticketId}/responses")
  public ResponseEntity<TicketResponse> addStaffResponse(
      @PathVariable UUID ticketId,
      @RequestBody TicketResponse response) {
    response.setTicketId(ticketId);
    return ResponseEntity.ok(supportService.addResponse(response));
  }

  // Support staff views all responses (including internal)
  @GetMapping("/staff/tickets/{ticketId}/responses")
  public ResponseEntity<List<TicketResponse>> getStaffTicketResponses(@PathVariable UUID ticketId) {
    return ResponseEntity.ok(supportService.getTicketResponses(ticketId, true));
  }

  // Support staff resolves ticket
  @PostMapping("/staff/tickets/{ticketId}/resolve")
  public ResponseEntity<SupportTicket> resolveTicket(
      @PathVariable UUID ticketId,
      @RequestBody Map<String, String> payload) {
    UUID resolvedBy = UUID.fromString(payload.get("resolvedBy"));
    String resolutionNotes = payload.get("resolutionNotes");
    return ResponseEntity.ok(supportService.resolveTicket(ticketId, resolvedBy, resolutionNotes));
  }

  // Update ticket status (admin/staff)
  @PutMapping("/tickets/{ticketId}/status")
  public ResponseEntity<SupportTicket> updateStatus(
      @PathVariable UUID ticketId,
      @RequestBody Map<String, String> payload) {
    String status = payload.get("status");
    return ResponseEntity.ok(supportService.updateTicketStatus(ticketId, status));
  }
}
