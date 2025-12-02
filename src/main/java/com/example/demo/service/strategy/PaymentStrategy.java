package com.example.demo.service.strategy;

import java.math.BigDecimal;

/**
 * Strategy interface for payment processing
 * Demonstrates: Abstraction, Polymorphism, Strategy Pattern
 */
public interface PaymentStrategy {
  /**
   * Process payment using specific payment method
   * 
   * @param amount         Amount to be paid
   * @param paymentDetails Payment-specific details
   * @return true if payment successful, false otherwise
   */
  boolean processPayment(BigDecimal amount, PaymentDetails paymentDetails);

  /**
   * Validate payment details before processing
   * 
   * @param paymentDetails Payment details to validate
   * @return true if valid, false otherwise
   */
  boolean validatePaymentDetails(PaymentDetails paymentDetails);

  /**
   * Get payment method name
   * 
   * @return Payment method identifier
   */
  String getPaymentMethod();

  /**
   * Calculate processing fee for this payment method
   * 
   * @param amount Transaction amount
   * @return Processing fee
   */
  BigDecimal calculateProcessingFee(BigDecimal amount);
}
