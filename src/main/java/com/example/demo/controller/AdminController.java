package com.example.demo.controller;

import com.example.demo.model.Flight;
import com.example.demo.model.Route;
import com.example.demo.model.CancellationPolicy;
import com.example.demo.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {

  private final AdminService adminService;

  public AdminController(AdminService adminService) {
    this.adminService = adminService;
  }

  // =====================================================
  // REQUIREMENT 19: Route, Schedule & Price Management
  // =====================================================

  /**
   * Get all routes
   */
  @GetMapping("/routes")
  public List<Route> getAllRoutes() {
    return adminService.getAllRoutes();
  }

  /**
   * Add a new route
   */
  @PostMapping("/routes")
  public ResponseEntity<?> addRoute(@RequestBody Route route, @RequestHeader("Admin-Id") UUID adminId) {
    Route created = adminService.addRoute(route, adminId);
    return ResponseEntity.ok(created);
  }

  /**
   * Update a route
   */
  @PutMapping("/routes/{id}")
  public ResponseEntity<?> updateRoute(@PathVariable UUID id, @RequestBody Route route,
      @RequestHeader("Admin-Id") UUID adminId) {
    route.setId(id);
    Route updated = adminService.updateRoute(route, adminId);
    if (updated != null) {
      return ResponseEntity.ok(updated);
    }
    return ResponseEntity.notFound().build();
  }

  /**
   * Delete a route
   */
  @DeleteMapping("/routes/{id}")
  public ResponseEntity<?> deleteRoute(@PathVariable UUID id) {
    if (adminService.deleteRoute(id)) {
      return ResponseEntity.ok("Route deleted successfully");
    }
    return ResponseEntity.notFound().build();
  }

  /**
   * Add a new flight
   */
  @PostMapping("/flights")
  public ResponseEntity<?> addFlight(@RequestBody Flight flight, @RequestHeader("Admin-Id") UUID adminId) {
    Flight created = adminService.addFlight(flight, adminId);
    return ResponseEntity.ok(created);
  }

  /**
   * Update flight details
   */
  @PutMapping("/flights/{id}")
  public ResponseEntity<?> updateFlight(@PathVariable UUID id, @RequestBody Flight flight,
      @RequestHeader("Admin-Id") UUID adminId) {
    flight.setId(id);
    Flight updated = adminService.updateFlight(flight, adminId);
    if (updated != null) {
      return ResponseEntity.ok(updated);
    }
    return ResponseEntity.notFound().build();
  }

  /**
   * Delete a flight
   */
  @DeleteMapping("/flights/{id}")
  public ResponseEntity<?> deleteFlight(@PathVariable UUID id) {
    if (adminService.deleteFlight(id)) {
      return ResponseEntity.ok("Flight deleted successfully");
    }
    return ResponseEntity.notFound().build();
  }

  /**
   * Update flight price
   */
  @PutMapping("/flights/{id}/price")
  public ResponseEntity<?> updateFlightPrice(
      @PathVariable UUID id,
      @RequestParam Double newPrice,
      @RequestParam(required = false) String reason,
      @RequestHeader("Admin-Id") UUID adminId) {
    if (adminService.updateFlightPrice(id, newPrice, reason, adminId)) {
      return ResponseEntity.ok("Price updated successfully");
    }
    return ResponseEntity.badRequest().body("Failed to update price");
  }

  // =====================================================
  // REQUIREMENT 20: Real-time Seat Availability Management
  // =====================================================

  /**
   * Get seat availability for a flight
   */
  @GetMapping("/flights/{flightId}/seats/availability")
  public ResponseEntity<?> getSeatAvailability(@PathVariable UUID flightId) {
    Map<String, Object> availability = adminService.getSeatAvailability(flightId);
    return ResponseEntity.ok(availability);
  }

  /**
   * Block a seat
   */
  @PostMapping("/flights/{flightId}/seats/{seatNumber}/block")
  public ResponseEntity<?> blockSeat(
      @PathVariable UUID flightId,
      @PathVariable String seatNumber,
      @RequestParam String reason,
      @RequestHeader("Admin-Id") UUID adminId) {
    if (adminService.blockSeat(flightId, seatNumber, reason, adminId)) {
      return ResponseEntity.ok("Seat blocked successfully");
    }
    return ResponseEntity.badRequest().body("Failed to block seat");
  }

  /**
   * Unblock a seat
   */
  @PostMapping("/flights/{flightId}/seats/{seatNumber}/unblock")
  public ResponseEntity<?> unblockSeat(
      @PathVariable UUID flightId,
      @PathVariable String seatNumber,
      @RequestHeader("Admin-Id") UUID adminId) {
    if (adminService.unblockSeat(flightId, seatNumber, adminId)) {
      return ResponseEntity.ok("Seat unblocked successfully");
    }
    return ResponseEntity.badRequest().body("Failed to unblock seat");
  }

  /**
   * Update seat availability count manually
   */
  @PutMapping("/flights/{flightId}/seats/availability")
  public ResponseEntity<?> updateSeatAvailability(
      @PathVariable UUID flightId,
      @RequestParam Integer newAvailableSeats,
      @RequestHeader("Admin-Id") UUID adminId) {
    if (adminService.updateSeatAvailability(flightId, newAvailableSeats, adminId)) {
      return ResponseEntity.ok("Seat availability updated");
    }
    return ResponseEntity.badRequest().body("Failed to update availability");
  }

  // =====================================================
  // REQUIREMENT 21: Booking Statistics & Reports
  // =====================================================

  /**
   * Get booking statistics for a date range
   */
  @GetMapping("/statistics/bookings")
  public ResponseEntity<?> getBookingStatistics(
      @RequestParam String startDate,
      @RequestParam String endDate) {
    Map<String, Object> stats = adminService.getBookingStatistics(startDate, endDate);
    return ResponseEntity.ok(stats);
  }

  /**
   * Get flight performance report
   */
  @GetMapping("/reports/flight-performance")
  public ResponseEntity<?> getFlightPerformance() {
    List<Map<String, Object>> performance = adminService.getFlightPerformance();
    return ResponseEntity.ok(performance);
  }

  /**
   * Get revenue by route
   */
  @GetMapping("/reports/revenue-by-route")
  public ResponseEntity<?> getRevenueByRoute() {
    List<Map<String, Object>> revenue = adminService.getRevenueByRoute();
    return ResponseEntity.ok(revenue);
  }

  /**
   * Get daily booking statistics
   */
  @GetMapping("/reports/daily-bookings")
  public ResponseEntity<?> getDailyBookings(@RequestParam(required = false) Integer days) {
    int daysToFetch = days != null ? days : 30;
    List<Map<String, Object>> dailyStats = adminService.getDailyBookingStats(daysToFetch);
    return ResponseEntity.ok(dailyStats);
  }

  // =====================================================
  // REQUIREMENT 22: Cancellation & Refund Policies
  // =====================================================

  /**
   * Get all cancellation policies
   */
  @GetMapping("/policies/cancellation")
  public List<CancellationPolicy> getAllCancellationPolicies() {
    return adminService.getAllCancellationPolicies();
  }

  /**
   * Add a new cancellation policy
   */
  @PostMapping("/policies/cancellation")
  public ResponseEntity<?> addCancellationPolicy(
      @RequestBody CancellationPolicy policy,
      @RequestHeader("Admin-Id") UUID adminId) {
    CancellationPolicy created = adminService.addCancellationPolicy(policy, adminId);
    return ResponseEntity.ok(created);
  }

  /**
   * Update a cancellation policy
   */
  @PutMapping("/policies/cancellation/{id}")
  public ResponseEntity<?> updateCancellationPolicy(
      @PathVariable UUID id,
      @RequestBody CancellationPolicy policy,
      @RequestHeader("Admin-Id") UUID adminId) {
    policy.setId(id);
    CancellationPolicy updated = adminService.updateCancellationPolicy(policy, adminId);
    if (updated != null) {
      return ResponseEntity.ok(updated);
    }
    return ResponseEntity.notFound().build();
  }

  /**
   * Delete a cancellation policy
   */
  @DeleteMapping("/policies/cancellation/{id}")
  public ResponseEntity<?> deleteCancellationPolicy(@PathVariable UUID id) {
    if (adminService.deleteCancellationPolicy(id)) {
      return ResponseEntity.ok("Policy deleted successfully");
    }
    return ResponseEntity.notFound().build();
  }

  /**
   * Process a refund request
   */
  @PostMapping("/refunds/{bookingId}/process")
  public ResponseEntity<?> processRefund(
      @PathVariable UUID bookingId,
      @RequestParam UUID policyId,
      @RequestHeader("Admin-Id") UUID adminId) {
    Map<String, Object> refund = adminService.processRefund(bookingId, policyId, adminId);
    if (refund != null) {
      return ResponseEntity.ok(refund);
    }
    return ResponseEntity.badRequest().body("Failed to process refund");
  }

  // =====================================================
  // REQUIREMENT 23: Promotional Codes & Discounts
  // =====================================================

  /**
   * Get all discount codes
   */
  @GetMapping("/discounts")
  public ResponseEntity<?> getAllDiscounts() {
    List<Map<String, Object>> discounts = adminService.getAllDiscounts();
    return ResponseEntity.ok(discounts);
  }

  /**
   * Add a new discount code
   */
  @PostMapping("/discounts")
  public ResponseEntity<?> addDiscount(
      @RequestBody Map<String, Object> discountData,
      @RequestHeader("Admin-Id") UUID adminId) {
    Map<String, Object> created = adminService.addDiscount(discountData, adminId);
    return ResponseEntity.ok(created);
  }

  /**
   * Update a discount code
   */
  @PutMapping("/discounts/{id}")
  public ResponseEntity<?> updateDiscount(
      @PathVariable UUID id,
      @RequestBody Map<String, Object> discountData,
      @RequestHeader("Admin-Id") UUID adminId) {
    discountData.put("id", id.toString());
    Map<String, Object> updated = adminService.updateDiscount(discountData, adminId);
    if (updated != null) {
      return ResponseEntity.ok(updated);
    }
    return ResponseEntity.notFound().build();
  }

  /**
   * Delete a discount code
   */
  @DeleteMapping("/discounts/{id}")
  public ResponseEntity<?> deleteDiscount(@PathVariable UUID id) {
    if (adminService.deleteDiscount(id)) {
      return ResponseEntity.ok("Discount deleted successfully");
    }
    return ResponseEntity.notFound().build();
  }

  /**
   * Get discount usage statistics
   */
  @GetMapping("/discounts/{id}/statistics")
  public ResponseEntity<?> getDiscountStatistics(@PathVariable UUID id) {
    Map<String, Object> stats = adminService.getDiscountStatistics(id);
    return ResponseEntity.ok(stats);
  }
}
