package com.example.demo.controller;

import com.example.demo.model.Booking;
import com.example.demo.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

  private final BookingService bookingService = new BookingService();

  @PostMapping
  public ResponseEntity<?> createBooking(@RequestBody Booking booking) {
    int bookingId = bookingService.createBooking(booking);
    if (bookingId != -1) {
      return ResponseEntity.ok(bookingId);
    } else {
      return ResponseEntity.badRequest().body("Booking failed");
    }
  }

  @GetMapping("/user/{userId}")
  public List<Booking> getUserBookings(@PathVariable int userId) {
    return bookingService.getUserBookings(userId);
  }

  @PostMapping("/{id}/cancel")
  public ResponseEntity<?> cancelBooking(@PathVariable int id) {
    if (bookingService.cancelBooking(id)) {
      return ResponseEntity.ok("Booking cancelled successfully");
    } else {
      return ResponseEntity.badRequest().body("Cancellation failed");
    }
  }
}
