package com.example.demo.controller;

import com.example.demo.model.Booking;
import com.example.demo.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    /**
     * Create a single booking
     */
    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody Booking booking) {
        try {
            UUID bookingId = bookingService.createBooking(booking);
            if (bookingId != null) {
                Map<String, Object> response = new HashMap<>();
                response.put("bookingId", bookingId);
                response.put("message", "Booking created successfully");
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body("Booking failed - seat may be occupied or flight unavailable");
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    /**
     * Create multiple bookings in one transaction
     */
    @PostMapping("/bulk")
    public ResponseEntity<?> createBulkBookings(@RequestBody List<Booking> bookings) {
        try {
            Map<String, Object> result = bookingService.createBulkBookings(bookings);
            if ((boolean) result.get("success")) {
                return ResponseEntity.ok(result);
            } else {
                return ResponseEntity.badRequest().body(result);
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    /**
     * Get all bookings for a user
     */
    @GetMapping("/user/{userId}")
    public List<Booking> getUserBookings(@PathVariable UUID userId) {
        return bookingService.getUserBookings(userId);
    }

    /**
     * Get a specific booking by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getBookingById(@PathVariable UUID id) {
        Booking booking = bookingService.getBookingById(id);
        if (booking != null) {
            return ResponseEntity.ok(booking);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Cancel a booking
     */
    @PostMapping("/{id}/cancel")
    public ResponseEntity<?> cancelBooking(@PathVariable UUID id) {
        if (bookingService.cancelBooking(id)) {
            return ResponseEntity.ok("Booking cancelled successfully");
        } else {
            return ResponseEntity.badRequest().body("Cancellation failed - booking not found");
        }
    }
}