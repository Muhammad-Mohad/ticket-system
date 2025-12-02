package com.example.demo.repository;

import com.example.demo.model.DiscountCode;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class JdbcDiscountCodeRepository implements DiscountCodeRepository {

  private final JdbcTemplate jdbcTemplate;

  public JdbcDiscountCodeRepository(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  private final RowMapper<DiscountCode> discountCodeRowMapper = (rs, rowNum) -> {
    DiscountCode code = new DiscountCode();
    code.setId(UUID.fromString(rs.getString("id")));
    code.setCode(rs.getString("code"));
    code.setDescription(rs.getString("description"));
    code.setDiscountType(rs.getString("discount_type"));
    code.setDiscountValue(rs.getBigDecimal("discount_value"));
    code.setMinPurchaseAmount(rs.getBigDecimal("min_purchase_amount"));
    code.setMaxDiscountAmount(rs.getBigDecimal("max_discount_amount"));

    Timestamp validFrom = rs.getTimestamp("valid_from");
    if (validFrom != null)
      code.setValidFrom(validFrom.toLocalDateTime());

    Timestamp validUntil = rs.getTimestamp("valid_until");
    if (validUntil != null)
      code.setValidUntil(validUntil.toLocalDateTime());

    code.setUsageLimit(rs.getObject("usage_limit") != null ? rs.getInt("usage_limit") : null);
    code.setTimesUsed(rs.getInt("times_used"));
    code.setActive(rs.getBoolean("is_active"));

    Timestamp createdAt = rs.getTimestamp("created_at");
    if (createdAt != null)
      code.setCreatedAt(createdAt.toLocalDateTime());

    return code;
  };

  @Override
  public Optional<DiscountCode> findByCode(String code) {
    String sql = "SELECT * FROM discount_codes WHERE code = ?";
    List<DiscountCode> codes = jdbcTemplate.query(sql, discountCodeRowMapper, code);
    return codes.isEmpty() ? Optional.empty() : Optional.of(codes.get(0));
  }

  @Override
  public void incrementUsage(UUID id) {
    String sql = "UPDATE discount_codes SET times_used = times_used + 1 WHERE id = ?";
    jdbcTemplate.update(sql, id);
  }

  @Override
  public void recordUsage(UUID discountId, UUID userId, UUID bookingId, java.math.BigDecimal discountAmount) {
    String sql = "INSERT INTO discount_usage (discount_code_id, user_id, booking_id, discount_amount) VALUES (?, ?, ?, ?)";
    jdbcTemplate.update(sql, discountId, userId, bookingId, discountAmount);
  }
}
