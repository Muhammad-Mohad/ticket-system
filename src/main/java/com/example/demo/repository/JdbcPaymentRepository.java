package com.example.demo.repository;

import com.example.demo.model.Payment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class JdbcPaymentRepository implements PaymentRepository {

  private final JdbcTemplate jdbcTemplate;

  public JdbcPaymentRepository(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  private final RowMapper<Payment> paymentRowMapper = (rs, rowNum) -> {
    Payment payment = new Payment();
    payment.setId(UUID.fromString(rs.getString("id")));
    payment.setBookingId(UUID.fromString(rs.getString("booking_id")));
    payment.setTransactionId(UUID.fromString(rs.getString("transaction_id")));
    payment.setAmount(rs.getBigDecimal("amount"));
    payment.setCurrency(rs.getString("currency"));
    payment.setPaymentMethod(rs.getString("payment_method"));
    payment.setPaymentStatus(rs.getString("payment_status"));

    Timestamp paymentDate = rs.getTimestamp("payment_date");
    if (paymentDate != null) {
      payment.setPaymentDate(paymentDate.toLocalDateTime());
    }

    payment.setCardLastFour(rs.getString("card_last_four"));
    payment.setCardType(rs.getString("card_type"));
    payment.setPaymentGatewayResponse(rs.getString("payment_gateway_response"));

    Timestamp createdAt = rs.getTimestamp("created_at");
    if (createdAt != null) {
      payment.setCreatedAt(createdAt.toLocalDateTime());
    }

    Timestamp updatedAt = rs.getTimestamp("updated_at");
    if (updatedAt != null) {
      payment.setUpdatedAt(updatedAt.toLocalDateTime());
    }

    return payment;
  };

  @Override
  public Payment save(Payment payment) {
    if (payment.getId() == null) {
      payment.setId(UUID.randomUUID());
    }

    String sql = "INSERT INTO payments (id, booking_id, transaction_id, amount, currency, payment_method, " +
        "payment_status, payment_date, card_last_four, card_type, payment_gateway_response, created_at) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?::jsonb, ?)";

    jdbcTemplate.update(sql,
        payment.getId(),
        payment.getBookingId(),
        payment.getTransactionId(),
        payment.getAmount(),
        payment.getCurrency(),
        payment.getPaymentMethod(),
        payment.getPaymentStatus(),
        payment.getPaymentDate() != null ? Timestamp.valueOf(payment.getPaymentDate()) : null,
        payment.getCardLastFour(),
        payment.getCardType(),
        payment.getPaymentGatewayResponse(),
        Timestamp.valueOf(java.time.LocalDateTime.now()));

    return payment;
  }

  @Override
  public Optional<Payment> findById(UUID id) {
    String sql = "SELECT * FROM payments WHERE id = ?";
    List<Payment> payments = jdbcTemplate.query(sql, paymentRowMapper, id);
    return payments.isEmpty() ? Optional.empty() : Optional.of(payments.get(0));
  }

  @Override
  public Optional<Payment> findByTransactionId(UUID transactionId) {
    String sql = "SELECT * FROM payments WHERE transaction_id = ?";
    List<Payment> payments = jdbcTemplate.query(sql, paymentRowMapper, transactionId);
    return payments.isEmpty() ? Optional.empty() : Optional.of(payments.get(0));
  }

  @Override
  public List<Payment> findByBookingId(UUID bookingId) {
    String sql = "SELECT * FROM payments WHERE booking_id = ?";
    return jdbcTemplate.query(sql, paymentRowMapper, bookingId);
  }

  @Override
  public void updateStatus(UUID id, String status) {
    String sql = "UPDATE payments SET payment_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?";
    jdbcTemplate.update(sql, status, id);
  }
}
