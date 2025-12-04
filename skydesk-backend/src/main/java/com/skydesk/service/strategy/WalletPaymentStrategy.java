package com.skydesk.service.strategy;

import java.math.BigDecimal;

public class WalletPaymentStrategy implements PaymentStrategy {
  private static final BigDecimal PROCESSING_FEE_PERCENTAGE = new BigDecimal("0.01"); // 1%
  private static final BigDecimal MAX_FEE = new BigDecimal("5.00");

  @Override
  public boolean processPayment(BigDecimal amount, PaymentDetails paymentDetails) {
    if (!validatePaymentDetails(paymentDetails)) {
      return false;
    }

    String walletId = paymentDetails.getDetail("walletId");
    String otp = paymentDetails.getDetail("otp");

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

    if (walletId == null || walletId.trim().isEmpty()) {
      return false;
    }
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
    return percentageFee.min(MAX_FEE);
  }

  private boolean simulateWalletPayment(String walletId, String otp, BigDecimal amount) {
    return Math.random() < 0.98;
  }
}
