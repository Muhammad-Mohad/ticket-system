package com.example.demo.service.strategy;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Fixed amount discount strategy
 * Demonstrates: Polymorphism, Strategy Pattern, Encapsulation
 */
public class FixedAmountDiscountStrategy implements DiscountStrategy {

  @Override
  public BigDecimal calculateDiscount(BigDecimal originalAmount, BigDecimal discountValue) {
    if (originalAmount == null || discountValue == null) {
      return BigDecimal.ZERO;
    }

    // Validate discount value is positive
    if (discountValue.compareTo(BigDecimal.ZERO) < 0) {
      throw new IllegalArgumentException("Discount amount must be positive");
    }

    // Ensure discount doesn't exceed original amount
    if (discountValue.compareTo(originalAmount) > 0) {
      return originalAmount; // Maximum discount is the full amount
    }

    return discountValue.setScale(2, RoundingMode.HALF_UP);
  }

  @Override
  public boolean canApplyDiscount(BigDecimal originalAmount, BigDecimal minPurchaseAmount) {
    if (originalAmount == null) {
      return false;
    }

    if (minPurchaseAmount == null) {
      return true;
    }

    return originalAmount.compareTo(minPurchaseAmount) >= 0;
  }

  @Override
  public String getDiscountType() {
    return "FIXED_AMOUNT";
  }

  @Override
  public BigDecimal applyDiscountCap(BigDecimal calculatedDiscount, BigDecimal maxDiscountAmount) {
    // For fixed amount, the calculated discount is already the final amount
    // But we still apply the cap if specified
    if (maxDiscountAmount == null) {
      return calculatedDiscount;
    }

    return calculatedDiscount.min(maxDiscountAmount);
  }
}
