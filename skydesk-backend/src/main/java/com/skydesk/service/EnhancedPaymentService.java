package com.skydesk.service;

import com.skydesk.model.Booking;
import com.skydesk.model.DiscountCode;
import com.skydesk.model.Payment;
import com.skydesk.repository.BookingRepository;
import com.skydesk.repository.DiscountCodeRepository;
import com.skydesk.repository.PaymentRepository;
import com.skydesk.service.strategy.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class EnhancedPaymentService {

  private final PaymentRepository paymentRepository;
  private final BookingRepository bookingRepository;
  private final DiscountCodeRepository discountCodeRepository;
  private final EmailService emailService;
  private final BookingService bookingService;

  private final Map<String, PaymentStrategy> paymentStrategies;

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

    this.paymentStrategies = new HashMap<>();
    this.paymentStrategies.put("CREDIT_CARD", new CreditCardPaymentStrategy());
    this.paymentStrategies.put("DEBIT_CARD", new DebitCardPaymentStrategy());
    this.paymentStrategies.put("DIGITAL_WALLET", new WalletPaymentStrategy());

    this.discountStrategies = new HashMap<>();
    this.discountStrategies.put("PERCENTAGE", new PercentageDiscountStrategy());
    this.discountStrategies.put("FIXED_AMOUNT", new FixedAmountDiscountStrategy());
  }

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
    PaymentStrategy strategy = getPaymentStrategy(paymentMethod);
    if (strategy == null) {
      throw new RuntimeException("Unsupported payment method: " + paymentMethod);
    }

    BigDecimal processingFee = strategy.calculateProcessingFee(amount);
    BigDecimal totalAmount = amount.add(processingFee);

    boolean paymentSuccess = strategy.processPayment(totalAmount, paymentDetails);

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

      bookingRepository.updateStatus(bookingId, "confirmed");
      bookingRepository.updatePaymentStatus(bookingId, "completed");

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

    if (!isDiscountCodeValid(discountCode)) {
      return BigDecimal.ZERO;
    }

    DiscountStrategy strategy = getDiscountStrategy(discountCode.getDiscountType());
    if (strategy == null) {
      return BigDecimal.ZERO;
    }

    if (!strategy.canApplyDiscount(amount, discountCode.getMinPurchaseAmount())) {
      return BigDecimal.ZERO;
    }

    BigDecimal calculatedDiscount = strategy.calculateDiscount(amount, discountCode.getDiscountValue());

    return strategy.applyDiscountCap(calculatedDiscount, discountCode.getMaxDiscountAmount());
  }

  @Transactional
  public void applyDiscount(UUID bookingId, String code) {
    Booking booking = bookingService.getBookingById(bookingId);
    if (booking == null) {
      throw new RuntimeException("Booking not found");
    }

    BigDecimal discount = calculateDiscount(code, booking.getTotalPrice());
    if (discount.compareTo(BigDecimal.ZERO) > 0) {
      BigDecimal newPrice = booking.getTotalPrice().subtract(discount);
      if (newPrice.compareTo(BigDecimal.ZERO) < 0) {
        newPrice = BigDecimal.ZERO;
      }

      bookingRepository.updatePrice(bookingId, newPrice);
      bookingRepository.updateDiscountDetails(bookingId, discount, code);

      Optional<DiscountCode> dc = discountCodeRepository.findByCode(code);
      dc.ifPresent(d -> {
        discountCodeRepository.incrementUsage(d.getId());
        discountCodeRepository.recordUsage(d.getId(), booking.getUserId(), bookingId, discount);
      });
    }
  }

  private PaymentStrategy getPaymentStrategy(String paymentMethod) {
    return paymentStrategies.get(paymentMethod.toUpperCase());
  }

  private DiscountStrategy getDiscountStrategy(String discountType) {
    return discountStrategies.get(discountType.toUpperCase());
  }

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

  private void sendConfirmationEmail(Booking booking) {
    String subject = "Booking Confirmation - " + booking.getId();
    String body = "Dear " + booking.getPassengerName() + ",\n\n" +
        "Your booking has been confirmed!\n" +
        "Booking ID: " + booking.getId() + "\n" +
        "Seat: " + booking.getSeatNumber() + "\n\n" +
        "Thank you for choosing TicketFlow.";
    emailService.sendEmail(booking.getPassengerEmail(), subject, body);
  }

  public Map<String, String> getAvailablePaymentMethods() {
    Map<String, String> methods = new HashMap<>();
    paymentStrategies.forEach((key, strategy) -> {
      methods.put(key, strategy.getPaymentMethod());
    });
    return methods;
  }

  public BigDecimal calculateProcessingFee(String paymentMethod, BigDecimal amount) {
    PaymentStrategy strategy = getPaymentStrategy(paymentMethod);
    if (strategy == null) {
      return BigDecimal.ZERO;
    }
    return strategy.calculateProcessingFee(amount);
  }
}
