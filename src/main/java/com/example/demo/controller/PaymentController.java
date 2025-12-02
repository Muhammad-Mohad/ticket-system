package com.example.demo.controller;

import com.example.demo.model.Payment;
import com.example.demo.service.BookingService;
import com.example.demo.service.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:5173") // Allow frontend access
public class PaymentController {

  private final PaymentService paymentService;
  private final BookingService bookingService;

  public PaymentController(PaymentService paymentService, BookingService bookingService) {
    this.paymentService = paymentService;
    this.bookingService = bookingService;
  }

  @PostMapping("/process")
  public ResponseEntity<?> processPayment(@RequestBody Map<String, Object> request) {
    try {
      String bookingIdStr = (String) request.get("bookingId");
      String paymentMethod = (String) request.get("paymentMethod");
      String amountStr = request.get("amount").toString();
      String cardLastFour = (String) request.get("cardLastFour");
      String discountCode = (String) request.get("discountCode");

      UUID bookingId = UUID.fromString(bookingIdStr);
      BigDecimal amount = new BigDecimal(amountStr);

      // Apply discount if provided
      if (discountCode != null && !discountCode.isEmpty()) {
        paymentService.applyDiscount(bookingId, discountCode);
        // Re-fetch booking to get updated price if needed, or trust the frontend sent
        // the discounted amount
        // Ideally backend should recalculate, but for simplicity we trust the amount
        // for now or check
      }

      Payment payment = paymentService.processPayment(bookingId, paymentMethod, amount, cardLastFour);
      return ResponseEntity.ok(payment);
    } catch (Exception e) {
      return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }
  }

  @PostMapping("/validate-discount")
  public ResponseEntity<?> validateDiscount(@RequestBody Map<String, Object> request) {
    try {
      String code = (String) request.get("code");
      String amountStr = request.get("amount").toString();
      BigDecimal amount = new BigDecimal(amountStr);

      BigDecimal discountAmount = paymentService.calculateDiscount(code, amount);
      return ResponseEntity.ok(Map.of(
          "valid", discountAmount.compareTo(BigDecimal.ZERO) > 0,
          "discountAmount", discountAmount));
    } catch (Exception e) {
      return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }
  }

  @GetMapping("/fare")
  public ResponseEntity<?> calculateFare(@RequestParam UUID flightId,
      @RequestParam String seatClass,
      @RequestParam int passengers) {
    try {
      BigDecimal fare = bookingService.calculateFare(flightId, seatClass, passengers);
      return ResponseEntity.ok(Map.of("fare", fare));
    } catch (Exception e) {
      return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }
  }
}
