package com.skydesk.service.strategy;

import java.math.BigDecimal;

public interface PaymentStrategy {
  boolean processPayment(BigDecimal amount, PaymentDetails paymentDetails);

  boolean validatePaymentDetails(PaymentDetails paymentDetails);

  String getPaymentMethod();

  BigDecimal calculateProcessingFee(BigDecimal amount);
}
