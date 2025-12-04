package com.skydesk.service.strategy;

import java.math.BigDecimal;
import java.math.RoundingMode;

public class FixedAmountDiscountStrategy implements DiscountStrategy {

  @Override
  public BigDecimal calculateDiscount(BigDecimal originalAmount, BigDecimal discountValue) {
    if (originalAmount == null || discountValue == null) {
      return BigDecimal.ZERO;
    }
    if (discountValue.compareTo(BigDecimal.ZERO) < 0) {
      throw new IllegalArgumentException("Discount amount must be positive");
    }
    if (discountValue.compareTo(originalAmount) > 0) {
      return originalAmount;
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
    if (maxDiscountAmount == null) {
      return calculatedDiscount;
    }

    return calculatedDiscount.min(maxDiscountAmount);
  }
}
