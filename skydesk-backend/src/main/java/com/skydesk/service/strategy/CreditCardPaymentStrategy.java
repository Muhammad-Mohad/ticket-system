package com.skydesk.service.strategy;

import java.math.BigDecimal;

public class CreditCardPaymentStrategy implements PaymentStrategy {
  private static final BigDecimal PROCESSING_FEE_PERCENTAGE = new BigDecimal("0.029"); // 2.9%
  private static final BigDecimal FIXED_FEE = new BigDecimal("0.30");

  @Override
  public boolean processPayment(BigDecimal amount, PaymentDetails paymentDetails) {
    if (!validatePaymentDetails(paymentDetails)) {
      return false;
    }
    String cardNumber = paymentDetails.getDetail("cardNumber");
    String cvv = paymentDetails.getDetail("cvv");
    String expiryDate = paymentDetails.getDetail("expiryDate");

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

    if (!isValidCardNumber(cardNumber)) {
      return false;
    }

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

  private boolean simulateGatewayCall(String cardNumber, String cvv, String expiryDate, BigDecimal amount) {
    return Math.random() < 0.95;
  }

  private boolean isValidCardNumber(String cardNumber) {
    if (cardNumber == null || cardNumber.length() < 13 || cardNumber.length() > 19) {
      return false;
    }

    cardNumber = cardNumber.replaceAll("[\\s-]", "");

    if (!cardNumber.matches("\\d+")) {
      return false;
    }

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
