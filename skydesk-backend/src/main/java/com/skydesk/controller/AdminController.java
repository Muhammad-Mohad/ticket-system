package com.skydesk.controller;

import com.skydesk.model.Flight;
import com.skydesk.model.Route;
import com.skydesk.model.CancellationPolicy;
import com.skydesk.service.AdminService;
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

  @GetMapping("/routes")
  public List<Route> getAllRoutes() {
    return adminService.getAllRoutes();
  }

  @PostMapping("/routes")
  public ResponseEntity<?> addRoute(@RequestBody Route route, @RequestHeader("Admin-Id") UUID adminId) {
    Route created = adminService.addRoute(route, adminId);
    return ResponseEntity.ok(created);
  }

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

  @DeleteMapping("/routes/{id}")
  public ResponseEntity<?> deleteRoute(@PathVariable UUID id) {
    if (adminService.deleteRoute(id)) {
      return ResponseEntity.ok("Route deleted successfully");
    }
    return ResponseEntity.notFound().build();
  }

  @PostMapping("/flights")
  public ResponseEntity<?> addFlight(@RequestBody Flight flight, @RequestHeader("Admin-Id") UUID adminId) {
    Flight created = adminService.addFlight(flight, adminId);
    return ResponseEntity.ok(created);
  }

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

  @DeleteMapping("/flights/{id}")
  public ResponseEntity<?> deleteFlight(@PathVariable UUID id) {
    if (adminService.deleteFlight(id)) {
      return ResponseEntity.ok("Flight deleted successfully");
    }
    return ResponseEntity.notFound().build();
  }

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

  @GetMapping("/flights/{flightId}/seats/availability")
  public ResponseEntity<?> getSeatAvailability(@PathVariable UUID flightId) {
    Map<String, Object> availability = adminService.getSeatAvailability(flightId);
    return ResponseEntity.ok(availability);
  }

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

  @GetMapping("/statistics/bookings")
  public ResponseEntity<?> getBookingStatistics(
      @RequestParam String startDate,
      @RequestParam String endDate) {
    Map<String, Object> stats = adminService.getBookingStatistics(startDate, endDate);
    return ResponseEntity.ok(stats);
  }

  @GetMapping("/reports/flight-performance")
  public ResponseEntity<?> getFlightPerformance() {
    List<Map<String, Object>> performance = adminService.getFlightPerformance();
    return ResponseEntity.ok(performance);
  }

  @GetMapping("/reports/revenue-by-route")
  public ResponseEntity<?> getRevenueByRoute() {
    List<Map<String, Object>> revenue = adminService.getRevenueByRoute();
    return ResponseEntity.ok(revenue);
  }

  @GetMapping("/reports/daily-bookings")
  public ResponseEntity<?> getDailyBookings(@RequestParam(required = false) Integer days) {
    int daysToFetch = days != null ? days : 30;
    List<Map<String, Object>> dailyStats = adminService.getDailyBookingStats(daysToFetch);
    return ResponseEntity.ok(dailyStats);
  }

  @GetMapping("/policies/cancellation")
  public List<CancellationPolicy> getAllCancellationPolicies() {
    return adminService.getAllCancellationPolicies();
  }

  @PostMapping("/policies/cancellation")
  public ResponseEntity<?> addCancellationPolicy(
      @RequestBody CancellationPolicy policy,
      @RequestHeader("Admin-Id") UUID adminId) {
    CancellationPolicy created = adminService.addCancellationPolicy(policy, adminId);
    return ResponseEntity.ok(created);
  }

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

  @DeleteMapping("/policies/cancellation/{id}")
  public ResponseEntity<?> deleteCancellationPolicy(@PathVariable UUID id) {
    if (adminService.deleteCancellationPolicy(id)) {
      return ResponseEntity.ok("Policy deleted successfully");
    }
    return ResponseEntity.notFound().build();
  }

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

  @GetMapping("/discounts")
  public ResponseEntity<?> getAllDiscounts() {
    List<Map<String, Object>> discounts = adminService.getAllDiscounts();
    return ResponseEntity.ok(discounts);
  }

  @PostMapping("/discounts")
  public ResponseEntity<?> addDiscount(
      @RequestBody Map<String, Object> discountData,
      @RequestHeader("Admin-Id") UUID adminId) {
    Map<String, Object> created = adminService.addDiscount(discountData, adminId);
    return ResponseEntity.ok(created);
  }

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

  @DeleteMapping("/discounts/{id}")
  public ResponseEntity<?> deleteDiscount(@PathVariable UUID id) {
    if (adminService.deleteDiscount(id)) {
      return ResponseEntity.ok("Discount deleted successfully");
    }
    return ResponseEntity.notFound().build();
  }

  @GetMapping("/discounts/{id}/statistics")
  public ResponseEntity<?> getDiscountStatistics(@PathVariable UUID id) {
    Map<String, Object> stats = adminService.getDiscountStatistics(id);
    return ResponseEntity.ok(stats);
  }
}
