package com.example.demo.service.strategy;

import java.math.BigDecimal;

/**
 * Digital Wallet payment strategy implementation
 * Demonstrates: Polymorphism, Strategy Pattern, Encapsulation
 */
public class WalletPaymentStrategy implements PaymentStrategy {
  private static final BigDecimal PROCESSING_FEE_PERCENTAGE = new BigDecimal("0.01"); // 1%
  private static final BigDecimal MAX_FEE = new BigDecimal("5.00");

  @Override
  public boolean processPayment(BigDecimal amount, PaymentDetails paymentDetails) {
    if (!validatePaymentDetails(paymentDetails)) {
      return false;
    }

    // Simulate wallet processing
    String walletId = paymentDetails.getDetail("walletId");
    String otp = paymentDetails.getDetail("otp");

    // Simulate payment gateway call
    return simulateWalletPayment(walletId, otp, amount);
  }

  @Override
  public boolean validatePaymentDetails(PaymentDetails paymentDetails) {
    if (!paymentDetails.hasDetail("walletId") ||
        !paymentDetails.hasDetail("otp")) {
      return false;
    }

    String walletId = paymentDetails.getDetail("walletId");
    String otp = paymentDetails.getDetail("otp");

    // Validate wallet ID (email or phone)
    if (walletId == null || walletId.trim().isEmpty()) {
      return false;
    }

    // Validate OTP
    if (otp == null || otp.length() != 6 || !otp.matches("\\d{6}")) {
      return false;
    }

    return true;
  }

  @Override
  public String getPaymentMethod() {
    return "DIGITAL_WALLET";
  }

  @Override
  public BigDecimal calculateProcessingFee(BigDecimal amount) {
    BigDecimal percentageFee = amount.multiply(PROCESSING_FEE_PERCENTAGE);
    // Cap the fee at maximum
    return percentageFee.min(MAX_FEE);
  }

  /**
   * Simulate wallet payment processing
   * Demonstrates: Encapsulation
   */
  private boolean simulateWalletPayment(String walletId, String otp, BigDecimal amount) {
    // Simulate 98% success rate for wallet payments
    return Math.random() < 0.98;
  }
}
