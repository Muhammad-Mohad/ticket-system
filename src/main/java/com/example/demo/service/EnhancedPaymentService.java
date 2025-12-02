package com.example.demo.service;

import com.example.demo.model.Booking;
import com.example.demo.model.DiscountCode;
import com.example.demo.model.Payment;
import com.example.demo.repository.BookingRepository;
import com.example.demo.repository.DiscountCodeRepository;
import com.example.demo.repository.PaymentRepository;
import com.example.demo.service.strategy.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * Enhanced Payment Service using Strategy Pattern
 * Demonstrates: Polymorphism, Strategy Pattern, Encapsulation
 */
@Service
public class EnhancedPaymentService {

  private final PaymentRepository paymentRepository;
  private final BookingRepository bookingRepository;
  private final DiscountCodeRepository discountCodeRepository;
  private final EmailService emailService;
  private final BookingService bookingService;

  // Strategy pattern: Map of payment strategies
  private final Map<String, PaymentStrategy> paymentStrategies;

  // Strategy pattern: Map of discount strategies
  private final Map<String, DiscountStrategy> discountStrategies;

  public EnhancedPaymentService(PaymentRepository paymentRepository,
      BookingRepository bookingRepository,
      DiscountCodeRepository discountCodeRepository,
      EmailService emailService,
      BookingService bookingService) {
    this.paymentRepository = paymentRepository;
    this.bookingRepository = bookingRepository;
    this.discountCodeRepository = discountCodeRepository;
    this.emailService = emailService;
    this.bookingService = bookingService;

    // Initialize payment strategies
    this.paymentStrategies = new HashMap<>();
    this.paymentStrategies.put("CREDIT_CARD", new CreditCardPaymentStrategy());
    this.paymentStrategies.put("DEBIT_CARD", new DebitCardPaymentStrategy());
    this.paymentStrategies.put("DIGITAL_WALLET", new WalletPaymentStrategy());

    // Initialize discount strategies
    this.discountStrategies = new HashMap<>();
    this.discountStrategies.put("PERCENTAGE", new PercentageDiscountStrategy());
    this.discountStrategies.put("FIXED_AMOUNT", new FixedAmountDiscountStrategy());
  }

  /**
   * Process payment using appropriate strategy
   * Demonstrates: Polymorphism, Strategy Pattern
   */
  @Transactional
  public Payment processPayment(UUID bookingId, String paymentMethod, BigDecimal amount,
      PaymentDetails paymentDetails) {
    // 1. Validate Booking
    Booking booking = bookingService.getBookingById(bookingId);
    if (booking == null) {
      throw new RuntimeException("Booking not found");
    }

    if ("confirmed".equals(booking.getStatus()) && "completed".equals(booking.getPaymentStatus())) {
      throw new RuntimeException("Booking is already paid");
    }

    // 2. Get appropriate payment strategy
    PaymentStrategy strategy = getPaymentStrategy(paymentMethod);
    if (strategy == null) {
      throw new RuntimeException("Unsupported payment method: " + paymentMethod);
    }

    // 3. Calculate processing fee
    BigDecimal processingFee = strategy.calculateProcessingFee(amount);
    BigDecimal totalAmount = amount.add(processingFee);

    // 4. Process payment using strategy (Polymorphism)
    boolean paymentSuccess = strategy.processPayment(totalAmount, paymentDetails);

    // 5. Create Payment Record
    Payment payment = new Payment();
    payment.setBookingId(bookingId);
    payment.setTransactionId(UUID.randomUUID());
    payment.setAmount(totalAmount);
    payment.setCurrency("USD");
    payment.setPaymentMethod(strategy.getPaymentMethod());
    payment.setPaymentDate(LocalDateTime.now());

    if (paymentDetails.hasDetail("cardLastFour")) {
      payment.setCardLastFour(paymentDetails.getDetail("cardLastFour"));
    }

    if (paymentSuccess) {
      payment.setPaymentStatus("completed");
      payment.setPaymentGatewayResponse("{\"status\": \"success\", \"message\": \"Transaction approved\"}");

      // 6. Update Booking
      bookingRepository.updateStatus(bookingId, "confirmed");
      bookingRepository.updatePaymentStatus(bookingId, "completed");

      // 7. Send Confirmation Email
      sendConfirmationEmail(booking);

    } else {
      payment.setPaymentStatus("failed");
      payment.setPaymentGatewayResponse("{\"status\": \"failed\", \"message\": \"Transaction declined\"}");
    }

    return paymentRepository.save(payment);
  }

  /**
   * Calculate discount using appropriate strategy
   * Demonstrates: Polymorphism, Strategy Pattern
   */
  public BigDecimal calculateDiscount(String code, BigDecimal amount) {
    Optional<DiscountCode> discountCodeOpt = discountCodeRepository.findByCode(code);
    if (discountCodeOpt.isEmpty()) {
      return BigDecimal.ZERO;
    }

    DiscountCode discountCode = discountCodeOpt.get();

    // Validate discount code
    if (!isDiscountCodeValid(discountCode)) {
      return BigDecimal.ZERO;
    }

    // Get appropriate discount strategy
    DiscountStrategy strategy = getDiscountStrategy(discountCode.getDiscountType());
    if (strategy == null) {
      return BigDecimal.ZERO;
    }

    // Check if discount can be applied (Polymorphism)
    if (!strategy.canApplyDiscount(amount, discountCode.getMinPurchaseAmount())) {
      return BigDecimal.ZERO;
    }

    // Calculate discount (Polymorphism)
    BigDecimal calculatedDiscount = strategy.calculateDiscount(amount, discountCode.getDiscountValue());

    // Apply discount cap (Polymorphism)
    return strategy.applyDiscountCap(calculatedDiscount, discountCode.getMaxDiscountAmount());
  }

  /**
   * Apply discount to booking
   * Demonstrates: Encapsulation
   */
  @Transactional
  public void applyDiscount(UUID bookingId, String code) {
    Booking booking = bookingService.getBookingById(bookingId);
    if (booking == null) {
      throw new RuntimeException("Booking not found");
    }

    BigDecimal discount = calculateDiscount(code, booking.getTotalPrice());
    if (discount.compareTo(BigDecimal.ZERO) > 0) {
      // Update booking price
      BigDecimal newPrice = booking.getTotalPrice().subtract(discount);
      if (newPrice.compareTo(BigDecimal.ZERO) < 0) {
        newPrice = BigDecimal.ZERO;
      }

      bookingRepository.updatePrice(bookingId, newPrice);
      bookingRepository.updateDiscountDetails(bookingId, discount, code);

      // Update discount usage
      Optional<DiscountCode> dc = discountCodeRepository.findByCode(code);
      dc.ifPresent(d -> {
        discountCodeRepository.incrementUsage(d.getId());
        discountCodeRepository.recordUsage(d.getId(), booking.getUserId(), bookingId, discount);
      });
    }
  }

  /**
   * Get payment strategy by method name
   * Demonstrates: Encapsulation, Factory Pattern
   */
  private PaymentStrategy getPaymentStrategy(String paymentMethod) {
    return paymentStrategies.get(paymentMethod.toUpperCase());
  }

  /**
   * Get discount strategy by type
   * Demonstrates: Encapsulation, Factory Pattern
   */
  private DiscountStrategy getDiscountStrategy(String discountType) {
    return discountStrategies.get(discountType.toUpperCase());
  }

  /**
   * Validate discount code
   * Demonstrates: Encapsulation
   */
  private boolean isDiscountCodeValid(DiscountCode discountCode) {
    if (!discountCode.isActive()) {
      return false;
    }

    if (discountCode.getValidUntil() != null &&
        discountCode.getValidUntil().isBefore(LocalDateTime.now())) {
      return false;
    }

    if (discountCode.getUsageLimit() != null &&
        discountCode.getTimesUsed() >= discountCode.getUsageLimit()) {
      return false;
    }

    return true;
  }

  /**
   * Send confirmation email
   * Demonstrates: Encapsulation
   */
  private void sendConfirmationEmail(Booking booking) {
    String subject = "Booking Confirmation - " + booking.getId();
    String body = "Dear " + booking.getPassengerName() + ",\n\n" +
        "Your booking has been confirmed!\n" +
        "Booking ID: " + booking.getId() + "\n" +
        "Seat: " + booking.getSeatNumber() + "\n\n" +
        "Thank you for choosing TicketFlow.";
    emailService.sendEmail(booking.getPassengerEmail(), subject, body);
  }

  /**
   * Get available payment methods
   * Demonstrates: Encapsulation
   */
  public Map<String, String> getAvailablePaymentMethods() {
    Map<String, String> methods = new HashMap<>();
    paymentStrategies.forEach((key, strategy) -> {
      methods.put(key, strategy.getPaymentMethod());
    });
    return methods;
  }

  /**
   * Calculate processing fee for a payment method
   * Demonstrates: Polymorphism
   */
  public BigDecimal calculateProcessingFee(String paymentMethod, BigDecimal amount) {
    PaymentStrategy strategy = getPaymentStrategy(paymentMethod);
    if (strategy == null) {
      return BigDecimal.ZERO;
    }
    return strategy.calculateProcessingFee(amount);
  }
}
