package com.example.demo.service.strategy;

import java.math.BigDecimal;

/**
 * Strategy interface for discount calculation
 * Demonstrates: Abstraction, Polymorphism, Strategy Pattern
 */
public interface DiscountStrategy {
  /**
   * Calculate discount amount
   * 
   * @param originalAmount Original price
   * @param discountValue  Discount value (percentage or fixed amount)
   * @return Discount amount
   */
  BigDecimal calculateDiscount(BigDecimal originalAmount, BigDecimal discountValue);

  /**
   * Validate if discount can be applied
   * 
   * @param originalAmount    Original price
   * @param minPurchaseAmount Minimum purchase requirement
   * @return true if discount can be applied
   */
  boolean canApplyDiscount(BigDecimal originalAmount, BigDecimal minPurchaseAmount);

  /**
   * Get discount type identifier
   * 
   * @return Discount type name
   */
  String getDiscountType();

  /**
   * Apply maximum discount cap if applicable
   * 
   * @param calculatedDiscount Calculated discount amount
   * @param maxDiscountAmount  Maximum allowed discount
   * @return Final discount amount after applying cap
   */
  BigDecimal applyDiscountCap(BigDecimal calculatedDiscount, BigDecimal maxDiscountAmount);
}
