package com.skydesk.repository;

import com.skydesk.model.Booking;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class JdbcBookingRepository implements BookingRepository {

  private final JdbcTemplate jdbcTemplate;

  public JdbcBookingRepository(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  private final RowMapper<Booking> bookingRowMapper = (rs, rowNum) -> {
    OffsetDateTime bookingDateODT = rs.getObject("booking_date", OffsetDateTime.class);

    Booking booking = new Booking(
        UUID.fromString(rs.getString("id")),
        UUID.fromString(rs.getString("user_id")),
        UUID.fromString(rs.getString("flight_id")),
        rs.getString("passenger_name"),
        rs.getString("passenger_email"),
        rs.getString("passenger_phone"),
        rs.getString("seat_number"),
        rs.getString("status"),
        rs.getBigDecimal("total_price"),
        bookingDateODT != null ? bookingDateODT.toLocalDateTime() : null);

    booking.setPaymentStatus(rs.getString("payment_status"));
    booking.setDiscountAmount(rs.getBigDecimal("discount_amount"));
    booking.setDiscountCode(rs.getString("discount_code"));

    OffsetDateTime deadlineODT = rs.getObject("payment_deadline", OffsetDateTime.class);
    if (deadlineODT != null) {
      booking.setPaymentDeadline(deadlineODT.toLocalDateTime());
    }

    String transactionIdStr = rs.getString("transaction_id");
    if (transactionIdStr != null) {
      booking.setTransactionId(UUID.fromString(transactionIdStr));
    }

    return booking;
  };

  @Override
  public Booking save(Booking booking) {
    if (booking.getId() == null) {
      booking.setId(UUID.randomUUID());
    }
    String sql = "INSERT INTO bookings (id, user_id, flight_id, passenger_name, passenger_email, passenger_phone, seat_number, status, total_price, booking_date, payment_status, discount_amount, discount_code, payment_deadline, transaction_id) "
        +
        "VALUES (?::uuid, ?::uuid, ?::uuid, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?::uuid)";

    OffsetDateTime bookingDate = booking.getBookingDate() != null
        ? booking.getBookingDate().atOffset(java.time.ZoneOffset.UTC)
        : null;
    OffsetDateTime paymentDeadline = booking.getPaymentDeadline() != null
        ? booking.getPaymentDeadline().atOffset(java.time.ZoneOffset.UTC)
        : null;

    jdbcTemplate.update(sql,
        booking.getId().toString(),
        booking.getUserId().toString(),
        booking.getFlightId().toString(),
        booking.getPassengerName(),
        booking.getPassengerEmail(),
        booking.getPassengerPhone(),
        booking.getSeatNumber(),
        booking.getStatus(),
        booking.getTotalPrice(),
        bookingDate,
        booking.getPaymentStatus(),
        booking.getDiscountAmount(),
        booking.getDiscountCode(),
        paymentDeadline,
        booking.getTransactionId() != null ? booking.getTransactionId().toString() : null);
    return booking;
  }

  @Override
  public Optional<Booking> findById(UUID id) {
    String sql = "SELECT * FROM bookings WHERE id = ?::uuid";
    return jdbcTemplate.query(sql, bookingRowMapper, id.toString()).stream().findFirst();
  }

  @Override
  public List<Booking> findByUserId(UUID userId) {
    String sql = "SELECT * FROM bookings WHERE user_id = ?::uuid ORDER BY booking_date DESC";
    return jdbcTemplate.query(sql, bookingRowMapper, userId.toString());
  }

  @Override
  public void updateStatus(UUID id, String status) {
    String sql = "UPDATE bookings SET status = ? WHERE id = ?::uuid";
    jdbcTemplate.update(sql, status, id.toString());
  }

  @Override
  public void updatePaymentStatus(UUID id, String paymentStatus) {
    String sql = "UPDATE bookings SET payment_status = ? WHERE id = ?::uuid";
    jdbcTemplate.update(sql, paymentStatus, id.toString());
  }

  @Override
  public void updatePrice(UUID id, java.math.BigDecimal newPrice) {
    String sql = "UPDATE bookings SET total_price = ? WHERE id = ?::uuid";
    jdbcTemplate.update(sql, newPrice, id.toString());
  }

  @Override
  public void updateDiscountDetails(UUID id, java.math.BigDecimal discountAmount, String discountCode) {
    String sql = "UPDATE bookings SET discount_amount = ?, discount_code = ? WHERE id = ?::uuid";
    jdbcTemplate.update(sql, discountAmount, discountCode, id.toString());
  }

  @Override
  public boolean isSeatOccupied(UUID flightId, String seatNumber) {
    String sql = "SELECT COUNT(*) FROM seats WHERE flight_id = ?::uuid AND seat_number = ? AND is_occupied = true";
    Integer count = jdbcTemplate.queryForObject(sql, Integer.class, flightId.toString(), seatNumber);
    return count != null && count > 0;
  }

  @Override
  public void markSeatOccupied(UUID flightId, String seatNumber, UUID bookingId) {
    String sql = "INSERT INTO seats (flight_id, seat_number, is_occupied, booking_id) VALUES (?::uuid, ?, true, ?::uuid) "
        +
        "ON CONFLICT (flight_id, seat_number) DO UPDATE SET is_occupied = true, booking_id = ?::uuid";
    jdbcTemplate.update(sql, flightId.toString(), seatNumber, bookingId.toString(), bookingId.toString());
  }

  @Override
  public void freeSeat(UUID flightId, String seatNumber) {
    String sql = "UPDATE seats SET is_occupied = false, booking_id = NULL WHERE flight_id = ?::uuid AND seat_number = ?";
    jdbcTemplate.update(sql, flightId.toString(), seatNumber);
  }

  @Override
  public List<String> getOccupiedSeats(UUID flightId) {
    String sql = "SELECT seat_number FROM seats WHERE flight_id = ?::uuid AND is_occupied = true";
    return jdbcTemplate.queryForList(sql, String.class, flightId.toString());
  }

  @Override
  public List<Booking> findUnpaidBookingsPastDeadline(java.time.LocalDateTime currentTime) {
    String sql = "SELECT * FROM bookings WHERE payment_status = 'pending' " +
        "AND payment_deadline < ? " +
        "AND status != 'cancelled' " +
        "ORDER BY payment_deadline ASC";

    OffsetDateTime currentTimeODT = currentTime.atOffset(java.time.ZoneOffset.UTC);
    return jdbcTemplate.query(sql, bookingRowMapper, currentTimeODT);
  }
}
