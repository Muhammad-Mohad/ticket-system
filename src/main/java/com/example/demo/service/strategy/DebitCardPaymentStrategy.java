package com.example.demo.service.strategy;

import java.math.BigDecimal;

/**
 * Debit Card payment strategy implementation
 * Demonstrates: Polymorphism, Strategy Pattern, Encapsulation
 */
public class DebitCardPaymentStrategy implements PaymentStrategy {
  private static final BigDecimal PROCESSING_FEE_PERCENTAGE = new BigDecimal("0.015"); // 1.5%
  private static final BigDecimal FIXED_FEE = new BigDecimal("0.25");

  @Override
  public boolean processPayment(BigDecimal amount, PaymentDetails paymentDetails) {
    if (!validatePaymentDetails(paymentDetails)) {
      return false;
    }

    // Simulate debit card processing
    String cardNumber = paymentDetails.getDetail("cardNumber");
    String pin = paymentDetails.getDetail("pin");

    // Simulate payment gateway call
    return simulateGatewayCall(cardNumber, pin, amount);
  }

  @Override
  public boolean validatePaymentDetails(PaymentDetails paymentDetails) {
    if (!paymentDetails.hasDetail("cardNumber") ||
        !paymentDetails.hasDetail("pin") ||
        !paymentDetails.hasDetail("cardHolderName")) {
      return false;
    }

    String cardNumber = paymentDetails.getDetail("cardNumber");
    String pin = paymentDetails.getDetail("pin");

    // Validate card number
    if (cardNumber == null || cardNumber.length() < 13 || cardNumber.length() > 19) {
      return false;
    }

    // Validate PIN
    if (pin == null || pin.length() != 4 || !pin.matches("\\d{4}")) {
      return false;
    }

    return true;
  }

  @Override
  public String getPaymentMethod() {
    return "DEBIT_CARD";
  }

  @Override
  public BigDecimal calculateProcessingFee(BigDecimal amount) {
    BigDecimal percentageFee = amount.multiply(PROCESSING_FEE_PERCENTAGE);
    return percentageFee.add(FIXED_FEE);
  }

  /**
   * Simulate payment gateway call
   * Demonstrates: Encapsulation
   */
  private boolean simulateGatewayCall(String cardNumber, String pin, BigDecimal amount) {
    // Simulate 92% success rate for debit cards
    return Math.random() < 0.92;
  }
}
