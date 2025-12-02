package com.example.demo.repository;

import com.example.demo.model.Flight;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class JdbcFlightRepository implements FlightRepository {

  private final JdbcTemplate jdbcTemplate;

  public JdbcFlightRepository(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  private final RowMapper<Flight> flightRowMapper = (rs, rowNum) -> {
    // Handle timestamp with time zone from PostgreSQL
    OffsetDateTime departureODT = rs.getObject("departure_time", OffsetDateTime.class);
    OffsetDateTime arrivalODT = rs.getObject("arrival_time", OffsetDateTime.class);

    Flight flight = new Flight(
        UUID.fromString(rs.getString("id")),
        rs.getString("flight_number"),
        rs.getString("origin"),
        rs.getString("destination"),
        departureODT.toLocalDateTime(),
        arrivalODT.toLocalDateTime(),
        rs.getBigDecimal("price"),
        rs.getInt("total_seats"),
        rs.getInt("available_seats"),
        rs.getString("aircraft_type"),
        rs.getString("airline"));

    flight.setEconomyPrice(rs.getBigDecimal("economy_price"));
    flight.setBusinessPrice(rs.getBigDecimal("business_price"));
    flight.setFirstClassPrice(rs.getBigDecimal("first_class_price"));

    return flight;
  };

  @Override
  public List<Flight> findAll() {
    String sql = "SELECT * FROM flights ORDER BY departure_time";
    return jdbcTemplate.query(sql, flightRowMapper);
  }

  @Override
  public Optional<Flight> findById(UUID id) {
    String sql = "SELECT * FROM flights WHERE id = ?::uuid";
    return jdbcTemplate.query(sql, flightRowMapper, id.toString()).stream().findFirst();
  }

  @Override
  public List<Flight> searchFlights(String origin, String destination, LocalDate date) {
    String sql = "SELECT * FROM flights WHERE origin = ? AND destination = ? AND date(departure_time AT TIME ZONE 'UTC') = ?";
    return jdbcTemplate.query(sql, flightRowMapper, origin, destination, java.sql.Date.valueOf(date));
  }

  @Override
  public Flight save(Flight flight) {
    if (flight.getId() == null) {
      flight.setId(UUID.randomUUID());
    }
    String sql = "INSERT INTO flights (id, flight_number, origin, destination, departure_time, arrival_time, price, total_seats, available_seats, aircraft_type, airline, economy_price, business_price, first_class_price) "
        +
        "VALUES (?::uuid, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    OffsetDateTime departureTime = flight.getDepartureTime().atOffset(java.time.ZoneOffset.UTC);
    OffsetDateTime arrivalTime = flight.getArrivalTime().atOffset(java.time.ZoneOffset.UTC);

    jdbcTemplate.update(sql,
        flight.getId().toString(),
        flight.getFlightNumber(),
        flight.getOrigin(),
        flight.getDestination(),
        departureTime,
        arrivalTime,
        flight.getPrice(),
        flight.getTotalSeats(),
        flight.getAvailableSeats(),
        flight.getAircraftType(),
        flight.getAirline(),
        flight.getEconomyPrice(),
        flight.getBusinessPrice(),
        flight.getFirstClassPrice());
    return flight;
  }

  @Override
  public void updateAvailableSeats(UUID flightId, int change) {
    String sql = "UPDATE flights SET available_seats = available_seats + ? WHERE id = ?::uuid";
    jdbcTemplate.update(sql, change, flightId.toString());
  }

  @Override
  public boolean existsById(UUID id) {
    String sql = "SELECT COUNT(*) FROM flights WHERE id = ?::uuid";
    Integer count = jdbcTemplate.queryForObject(sql, Integer.class, id.toString());
    return count != null && count > 0;
  }
}
