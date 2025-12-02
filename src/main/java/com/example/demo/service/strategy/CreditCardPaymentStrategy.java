package com.example.demo.service.strategy;

import java.math.BigDecimal;

/**
 * Credit Card payment strategy implementation
 * Demonstrates: Polymorphism, Strategy Pattern, Encapsulation
 */
public class CreditCardPaymentStrategy implements PaymentStrategy {
  private static final BigDecimal PROCESSING_FEE_PERCENTAGE = new BigDecimal("0.029"); // 2.9%
  private static final BigDecimal FIXED_FEE = new BigDecimal("0.30");

  @Override
  public boolean processPayment(BigDecimal amount, PaymentDetails paymentDetails) {
    if (!validatePaymentDetails(paymentDetails)) {
      return false;
    }

    // Simulate credit card processing
    String cardNumber = paymentDetails.getDetail("cardNumber");
    String cvv = paymentDetails.getDetail("cvv");
    String expiryDate = paymentDetails.getDetail("expiryDate");

    // Simulate payment gateway call
    return simulateGatewayCall(cardNumber, cvv, expiryDate, amount);
  }

  @Override
  public boolean validatePaymentDetails(PaymentDetails paymentDetails) {
    if (!paymentDetails.hasDetail("cardNumber") ||
        !paymentDetails.hasDetail("cvv") ||
        !paymentDetails.hasDetail("expiryDate") ||
        !paymentDetails.hasDetail("cardHolderName")) {
      return false;
    }

    String cardNumber = paymentDetails.getDetail("cardNumber");
    String cvv = paymentDetails.getDetail("cvv");

    // Validate card number (basic Luhn algorithm check)
    if (!isValidCardNumber(cardNumber)) {
      return false;
    }

    // Validate CVV
    if (cvv == null || cvv.length() < 3 || cvv.length() > 4) {
      return false;
    }

    return true;
  }

  @Override
  public String getPaymentMethod() {
    return "CREDIT_CARD";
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
  private boolean simulateGatewayCall(String cardNumber, String cvv, String expiryDate, BigDecimal amount) {
    // Simulate 95% success rate for credit cards
    return Math.random() < 0.95;
  }

  /**
   * Validate card number using Luhn algorithm
   * Demonstrates: Encapsulation
   */
  private boolean isValidCardNumber(String cardNumber) {
    if (cardNumber == null || cardNumber.length() < 13 || cardNumber.length() > 19) {
      return false;
    }

    // Remove spaces and dashes
    cardNumber = cardNumber.replaceAll("[\\s-]", "");

    // Check if all digits
    if (!cardNumber.matches("\\d+")) {
      return false;
    }

    // Luhn algorithm
    int sum = 0;
    boolean alternate = false;
    for (int i = cardNumber.length() - 1; i >= 0; i--) {
      int digit = Integer.parseInt(cardNumber.substring(i, i + 1));
      if (alternate) {
        digit *= 2;
        if (digit > 9) {
          digit = (digit % 10) + 1;
        }
      }
      sum += digit;
      alternate = !alternate;
    }
    return (sum % 10 == 0);
  }
}
