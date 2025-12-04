package com.skydesk.service.strategy;

import java.math.BigDecimal;

public interface DiscountStrategy {
  BigDecimal calculateDiscount(BigDecimal originalAmount, BigDecimal discountValue);

  boolean canApplyDiscount(BigDecimal originalAmount, BigDecimal minPurchaseAmount);

  String getDiscountType();

  BigDecimal applyDiscountCap(BigDecimal calculatedDiscount, BigDecimal maxDiscountAmount);
}
