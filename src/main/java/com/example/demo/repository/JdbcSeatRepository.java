package com.example.demo.repository;

import com.example.demo.model.Seat;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class JdbcSeatRepository implements SeatRepository {

  private final JdbcTemplate jdbcTemplate;

  public JdbcSeatRepository(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  private final RowMapper<Seat> seatRowMapper = new RowMapper<Seat>() {
    @Override
    public Seat mapRow(ResultSet rs, int rowNum) throws SQLException {
      Seat seat = new Seat();
      seat.setId(UUID.fromString(rs.getString("id")));
      seat.setFlightId(UUID.fromString(rs.getString("flight_id")));
      seat.setSeatNumber(rs.getString("seat_number"));
      seat.setOccupied(rs.getBoolean("is_occupied"));

      String bookingIdStr = rs.getString("booking_id");
      if (bookingIdStr != null) {
        seat.setBookingId(UUID.fromString(bookingIdStr));
      }

      seat.setSeatClass(rs.getString("seat_class"));
      return seat;
    }
  };

  @Override
  public List<Seat> findByFlightId(UUID flightId) {
    String sql = "SELECT * FROM seats WHERE flight_id = ?::uuid ORDER BY seat_number";
    return jdbcTemplate.query(sql, seatRowMapper, flightId.toString());
  }

  @Override
  public List<Seat> findAvailableSeats(UUID flightId) {
    String sql = "SELECT * FROM seats WHERE flight_id = ?::uuid AND is_occupied = false ORDER BY seat_number";
    return jdbcTemplate.query(sql, seatRowMapper, flightId.toString());
  }

  @Override
  public List<Seat> findAvailableSeatsByClass(UUID flightId, String seatClass) {
    String sql = "SELECT * FROM seats WHERE flight_id = ?::uuid AND is_occupied = false AND seat_class = ? ORDER BY seat_number";
    return jdbcTemplate.query(sql, seatRowMapper, flightId.toString(), seatClass);
  }

  @Override
  public boolean isSeatAvailable(UUID flightId, String seatNumber) {
    String sql = "SELECT COUNT(*) FROM seats WHERE flight_id = ?::uuid AND seat_number = ? AND is_occupied = false";
    Integer count = jdbcTemplate.queryForObject(sql, Integer.class, flightId.toString(), seatNumber);
    return count != null && count > 0;
  }

  @Override
  public Optional<Seat> findByFlightIdAndSeatNumber(UUID flightId, String seatNumber) {
    String sql = "SELECT * FROM seats WHERE flight_id = ?::uuid AND seat_number = ?";
    List<Seat> seats = jdbcTemplate.query(sql, seatRowMapper, flightId.toString(), seatNumber);
    return seats.isEmpty() ? Optional.empty() : Optional.of(seats.get(0));
  }

  @Override
  public Seat save(Seat seat) {
    if (seat.getId() == null) {
      seat.setId(UUID.randomUUID());
    }

    String sql = "INSERT INTO seats (id, flight_id, seat_number, is_occupied, booking_id, seat_class) " +
        "VALUES (?::uuid, ?::uuid, ?, ?, ?::uuid, ?) " +
        "ON CONFLICT (flight_id, seat_number) DO UPDATE SET " +
        "is_occupied = EXCLUDED.is_occupied, " +
        "booking_id = EXCLUDED.booking_id, " +
        "seat_class = EXCLUDED.seat_class";

    jdbcTemplate.update(sql,
        seat.getId().toString(),
        seat.getFlightId().toString(),
        seat.getSeatNumber(),
        seat.isOccupied(),
        seat.getBookingId() != null ? seat.getBookingId().toString() : null,
        seat.getSeatClass());

    return seat;
  }

  @Override
  public void markAsOccupied(UUID flightId, String seatNumber, UUID bookingId) {
    String sql = "UPDATE seats SET is_occupied = true, booking_id = ?::uuid WHERE flight_id = ?::uuid AND seat_number = ?";
    jdbcTemplate.update(sql, bookingId.toString(), flightId.toString(), seatNumber);
  }

  @Override
  public void markAsAvailable(UUID flightId, String seatNumber) {
    String sql = "UPDATE seats SET is_occupied = false, booking_id = NULL WHERE flight_id = ?::uuid AND seat_number = ?";
    jdbcTemplate.update(sql, flightId.toString(), seatNumber);
  }
}
