package com.example.demo.service.strategy;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Percentage-based discount strategy
 * Demonstrates: Polymorphism, Strategy Pattern, Encapsulation
 */
public class PercentageDiscountStrategy implements DiscountStrategy {

  @Override
  public BigDecimal calculateDiscount(BigDecimal originalAmount, BigDecimal discountValue) {
    if (originalAmount == null || discountValue == null) {
      return BigDecimal.ZERO;
    }

    // Validate percentage range (0-100)
    if (discountValue.compareTo(BigDecimal.ZERO) < 0 ||
        discountValue.compareTo(new BigDecimal("100")) > 0) {
      throw new IllegalArgumentException("Discount percentage must be between 0 and 100");
    }

    // Calculate percentage discount
    BigDecimal percentage = discountValue.divide(new BigDecimal("100"), 4, RoundingMode.HALF_UP);
    return originalAmount.multiply(percentage).setScale(2, RoundingMode.HALF_UP);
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
    return "PERCENTAGE";
  }

  @Override
  public BigDecimal applyDiscountCap(BigDecimal calculatedDiscount, BigDecimal maxDiscountAmount) {
    if (maxDiscountAmount == null) {
      return calculatedDiscount;
    }

    // Return the smaller of calculated discount and max discount
    return calculatedDiscount.min(maxDiscountAmount);
  }
}
