package com.example.demo.repository;

import com.example.demo.model.DiscountCode;
import java.util.Optional;
import java.util.UUID;

public interface DiscountCodeRepository {
  Optional<DiscountCode> findByCode(String code);

  void incrementUsage(UUID id);

  void recordUsage(UUID discountId, UUID userId, UUID bookingId, java.math.BigDecimal discountAmount);
}
