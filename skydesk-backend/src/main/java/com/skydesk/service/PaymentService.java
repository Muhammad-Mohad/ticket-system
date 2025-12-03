package com.skydesk.service;

import com.skydesk.model.Booking;
import com.skydesk.model.DiscountCode;
import com.skydesk.model.Payment;
import com.skydesk.repository.BookingRepository;
import com.skydesk.repository.DiscountCodeRepository;
import com.skydesk.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
public class PaymentService {

  private final PaymentRepository paymentRepository;
  private final BookingRepository bookingRepository;
  private final DiscountCodeRepository discountCodeRepository;
  private final EmailService emailService;
  private final BookingService bookingService; // To get booking details

  public PaymentService(PaymentRepository paymentRepository,
      BookingRepository bookingRepository,
      DiscountCodeRepository discountCodeRepository,
      EmailService emailService,
      BookingService bookingService) {
    this.paymentRepository = paymentRepository;
    this.bookingRepository = bookingRepository;
    this.discountCodeRepository = discountCodeRepository;
    this.emailService = emailService;
    this.bookingService = bookingService;
  }

  @Transactional
  public Payment processPayment(UUID bookingId, String paymentMethod, BigDecimal amount, String cardLastFour) {
    // 1. Validate Booking
    Booking booking = bookingService.getBookingById(bookingId);
    if (booking == null) {
      throw new RuntimeException("Booking not found");
    }

    if ("confirmed".equals(booking.getStatus()) && "completed".equals(booking.getPaymentStatus())) {
      throw new RuntimeException("Booking is already paid");
    }

    // 2. Simulate Payment Gateway
    boolean paymentSuccess = simulatePaymentGateway(amount, paymentMethod);

    // 3. Create Payment Record
    Payment payment = new Payment();
    payment.setBookingId(bookingId);
    payment.setTransactionId(UUID.randomUUID());
    payment.setAmount(amount);
    payment.setCurrency("USD");
    payment.setPaymentMethod(paymentMethod);
    payment.setPaymentDate(LocalDateTime.now());
    payment.setCardLastFour(cardLastFour);

    if (paymentSuccess) {
      payment.setPaymentStatus("completed");
      payment.setPaymentGatewayResponse("{\"status\": \"success\", \"message\": \"Transaction approved\"}");

      // 4. Update Booking
      bookingRepository.updateStatus(bookingId, "confirmed");
      bookingRepository.updatePaymentStatus(bookingId, "completed");

      // 5. Send Confirmation Email
      sendConfirmationEmail(booking);

    } else {
      payment.setPaymentStatus("failed");
      payment.setPaymentGatewayResponse("{\"status\": \"failed\", \"message\": \"Transaction declined\"}");
    }

    return paymentRepository.save(payment);
  }

  public BigDecimal calculateDiscount(String code, BigDecimal amount) {
    Optional<DiscountCode> discountCodeOpt = discountCodeRepository.findByCode(code);
    if (discountCodeOpt.isEmpty()) {
      return BigDecimal.ZERO;
    }

    DiscountCode discountCode = discountCodeOpt.get();
    if (!discountCode.isActive() ||
        (discountCode.getValidUntil() != null && discountCode.getValidUntil().isBefore(LocalDateTime.now())) ||
        (discountCode.getUsageLimit() != null && discountCode.getTimesUsed() >= discountCode.getUsageLimit())) {
      return BigDecimal.ZERO;
    }

    if (discountCode.getMinPurchaseAmount() != null && amount.compareTo(discountCode.getMinPurchaseAmount()) < 0) {
      return BigDecimal.ZERO;
    }

    BigDecimal discountAmount = BigDecimal.ZERO;
    if ("percentage".equals(discountCode.getDiscountType())) {
      discountAmount = amount.multiply(discountCode.getDiscountValue().divide(BigDecimal.valueOf(100)));
      if (discountCode.getMaxDiscountAmount() != null
          && discountAmount.compareTo(discountCode.getMaxDiscountAmount()) > 0) {
        discountAmount = discountCode.getMaxDiscountAmount();
      }
    } else {
      discountAmount = discountCode.getDiscountValue();
    }

    return discountAmount;
  }

  @Transactional
  public void applyDiscount(UUID bookingId, String code) {
    Booking booking = bookingService.getBookingById(bookingId);
    if (booking == null)
      throw new RuntimeException("Booking not found");

    BigDecimal discount = calculateDiscount(code, booking.getTotalPrice());
    if (discount.compareTo(BigDecimal.ZERO) > 0) {
      // Update booking price
      BigDecimal newPrice = booking.getTotalPrice().subtract(discount);
      if (newPrice.compareTo(BigDecimal.ZERO) < 0)
        newPrice = BigDecimal.ZERO;

      bookingRepository.updatePrice(bookingId, newPrice);
      bookingRepository.updateDiscountDetails(bookingId, discount, code);

      System.out.println("Applying discount " + discount + " to booking " + bookingId);

      Optional<DiscountCode> dc = discountCodeRepository.findByCode(code);
      dc.ifPresent(d -> {
        discountCodeRepository.incrementUsage(d.getId());
        discountCodeRepository.recordUsage(d.getId(), booking.getUserId(), bookingId, discount);
      });
    }
  }

  private boolean simulatePaymentGateway(BigDecimal amount, String method) {
    // Simulate 90% success rate
    return Math.random() < 0.9;
  }

  private void sendConfirmationEmail(Booking booking) {
    try {
      // Fetch flight details for the email
      String flightDetails = bookingService.getFlightDetailsForEmail(booking.getFlightId());

      String subject = "✈️ Payment Confirmed - Your Flight is Booked!";
      String body = String.format(
          "Dear %s,\n\n" +
              "🎉 Great news! Your payment has been successfully processed and your flight is confirmed!\n\n" +
              "BOOKING CONFIRMATION\n" +
              "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
              "Booking ID: %s\n" +
              "Confirmation Code: %s\n" +
              "Booking Date: %s\n" +
              "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
              "PASSENGER DETAILS\n" +
              "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
              "Name: %s\n" +
              "Email: %s\n" +
              "Phone: %s\n" +
              "Seat Number: %s\n" +
              "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
              "%s\n" +
              "PAYMENT DETAILS\n" +
              "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
              "Total Amount Paid: $%.2f USD\n" +
              "%s" +
              "Payment Status: ✅ CONFIRMED\n" +
              "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
              "IMPORTANT INFORMATION:\n" +
              "• Please arrive at the airport at least 2 hours before departure\n" +
              "• Bring a valid government-issued photo ID\n" +
              "• Check-in opens 24 hours before departure\n" +
              "• Baggage allowance: 1 carry-on + 1 checked bag\n\n" +
              "Need to make changes? Visit our website or contact support.\n\n" +
              "Thank you for choosing SkyDesk Airlines!\n" +
              "Have a wonderful flight! ✈️\n\n" +
              "Best regards,\n" +
              "SkyDesk Airlines Team\n" +
              "support@skydesk.com | +1-800-SKYDESK",
          booking.getPassengerName(),
          booking.getId(),
          booking.getId().toString().substring(0, 8).toUpperCase(),
          booking.getBookingDate() != null ? booking.getBookingDate().toString() : "N/A",
          booking.getPassengerName(),
          booking.getPassengerEmail(),
          booking.getPassengerPhone(),
          booking.getSeatNumber(),
          flightDetails,
          booking.getTotalPrice(),
          booking.getDiscountAmount() != null && booking.getDiscountAmount().compareTo(java.math.BigDecimal.ZERO) > 0
              ? String.format("Discount Applied (%s): -$%.2f\n", booking.getDiscountCode(), booking.getDiscountAmount())
              : "");

      emailService.sendEmail(booking.getPassengerEmail(), subject, body);
      System.out.println("Payment confirmation email sent to: " + booking.getPassengerEmail());
    } catch (Exception e) {
      System.err.println("Error sending confirmation email: " + e.getMessage());
      // Don't fail the payment if email fails
    }
  }
}
