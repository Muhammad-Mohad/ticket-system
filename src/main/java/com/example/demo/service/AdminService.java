package com.example.demo.service;

import com.example.demo.model.Flight;
import com.example.demo.model.Route;
import com.example.demo.model.CancellationPolicy;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.*;

@Service
public class AdminService {

  private final JdbcTemplate jdbcTemplate;

  public AdminService(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  // =====================================================
  // REQUIREMENT 19: Route, Schedule & Price Management
  // =====================================================

  public List<Route> getAllRoutes() {
    String sql = "SELECT * FROM routes ORDER BY origin, destination";
    return jdbcTemplate.query(sql, (rs, rowNum) -> {
      Route route = new Route();
      route.setId(UUID.fromString(rs.getString("id")));
      route.setOrigin(rs.getString("origin"));
      route.setDestination(rs.getString("destination"));
      route.setDistanceKm(rs.getInt("distance_km"));
      route.setEstimatedDurationMinutes(rs.getInt("estimated_duration_minutes"));
      route.setIsActive(rs.getBoolean("is_active"));
      return route;
    });
  }

  @Transactional
  public Route addRoute(Route route, UUID adminId) {
    if (route.getId() == null) {
      route.setId(UUID.randomUUID());
    }
    String sql = "INSERT INTO routes (id, origin, destination, distance_km, estimated_duration_minutes, is_active, created_by) "
        +
        "VALUES (?::uuid, ?, ?, ?, ?, ?, ?::uuid)";
    jdbcTemplate.update(sql,
        route.getId().toString(),
        route.getOrigin(),
        route.getDestination(),
        route.getDistanceKm(),
        route.getEstimatedDurationMinutes(),
        route.getIsActive() != null ? route.getIsActive() : true,
        adminId.toString());
    return route;
  }

  @Transactional
  public Route updateRoute(Route route, UUID adminId) {
    String sql = "UPDATE routes SET origin = ?, destination = ?, distance_km = ?, " +
        "estimated_duration_minutes = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP " +
        "WHERE id = ?::uuid";
    int updated = jdbcTemplate.update(sql,
        route.getOrigin(),
        route.getDestination(),
        route.getDistanceKm(),
        route.getEstimatedDurationMinutes(),
        route.getIsActive(),
        route.getId().toString());
    return updated > 0 ? route : null;
  }

  @Transactional
  public boolean deleteRoute(UUID id) {
    String sql = "DELETE FROM routes WHERE id = ?::uuid";
    return jdbcTemplate.update(sql, id.toString()) > 0;
  }

  @Transactional
  public Flight addFlight(Flight flight, UUID adminId) {
    if (flight.getId() == null) {
      flight.setId(UUID.randomUUID());
    }
    String sql = "INSERT INTO flights (id, flight_number, origin, destination, departure_time, arrival_time, " +
        "price, total_seats, available_seats, aircraft_type, airline, is_active, created_by) " +
        "VALUES (?::uuid, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?::uuid)";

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
        true,
        adminId.toString());
    return flight;
  }

  @Transactional
  public Flight updateFlight(Flight flight, UUID adminId) {
    String sql = "UPDATE flights SET flight_number = ?, origin = ?, destination = ?, " +
        "departure_time = ?, arrival_time = ?, price = ?, total_seats = ?, " +
        "available_seats = ?, aircraft_type = ?, airline = ?, updated_by = ?::uuid, " +
        "updated_at = CURRENT_TIMESTAMP WHERE id = ?::uuid";

    OffsetDateTime departureTime = flight.getDepartureTime().atOffset(java.time.ZoneOffset.UTC);
    OffsetDateTime arrivalTime = flight.getArrivalTime().atOffset(java.time.ZoneOffset.UTC);

    int updated = jdbcTemplate.update(sql,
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
        adminId.toString(),
        flight.getId().toString());
    return updated > 0 ? flight : null;
  }

  @Transactional
  public boolean deleteFlight(UUID id) {
    String sql = "UPDATE flights SET is_active = false WHERE id = ?::uuid";
    return jdbcTemplate.update(sql, id.toString()) > 0;
  }

  @Transactional
  public boolean updateFlightPrice(UUID flightId, Double newPrice, String reason, UUID adminId) {
    // Get old price
    String getPriceSql = "SELECT price FROM flights WHERE id = ?::uuid";
    Double oldPrice = jdbcTemplate.queryForObject(getPriceSql, Double.class, flightId.toString());

    // Update price
    String updateSql = "UPDATE flights SET price = ?, updated_by = ?::uuid, updated_at = CURRENT_TIMESTAMP WHERE id = ?::uuid";
    jdbcTemplate.update(updateSql, newPrice, adminId.toString(), flightId.toString());

    // Log price change
    String logSql = "INSERT INTO price_history (flight_id, old_price, new_price, changed_by, change_reason) " +
        "VALUES (?::uuid, ?, ?, ?::uuid, ?)";
    jdbcTemplate.update(logSql, flightId.toString(), oldPrice, newPrice, adminId.toString(), reason);

    return true;
  }

  // =====================================================
  // REQUIREMENT 20: Real-time Seat Availability Management
  // =====================================================

  public Map<String, Object> getSeatAvailability(UUID flightId) {
    String sql = "SELECT total_seats, available_seats, " +
        "(SELECT COUNT(*) FROM seats WHERE flight_id = ?::uuid AND is_blocked = true) as blocked_seats " +
        "FROM flights WHERE id = ?::uuid";

    return jdbcTemplate.queryForMap(sql, flightId.toString(), flightId.toString());
  }

  @Transactional
  public boolean blockSeat(UUID flightId, String seatNumber, String reason, UUID adminId) {
    String sql = "SELECT manage_seat_block(?::uuid, ?, true, ?, ?::uuid)";
    Boolean result = jdbcTemplate.queryForObject(sql, Boolean.class,
        flightId.toString(), seatNumber, reason, adminId.toString());
    return result != null && result;
  }

  @Transactional
  public boolean unblockSeat(UUID flightId, String seatNumber, UUID adminId) {
    String sql = "SELECT manage_seat_block(?::uuid, ?, false, NULL, ?::uuid)";
    Boolean result = jdbcTemplate.queryForObject(sql, Boolean.class,
        flightId.toString(), seatNumber, adminId.toString());
    return result != null && result;
  }

  @Transactional
  public boolean updateSeatAvailability(UUID flightId, Integer newAvailableSeats, UUID adminId) {
    String sql = "UPDATE flights SET available_seats = ?, updated_by = ?::uuid, " +
        "updated_at = CURRENT_TIMESTAMP WHERE id = ?::uuid";
    return jdbcTemplate.update(sql, newAvailableSeats, adminId.toString(), flightId.toString()) > 0;
  }

  // =====================================================
  // REQUIREMENT 21: Booking Statistics & Reports
  // =====================================================

  public Map<String, Object> getBookingStatistics(String startDate, String endDate) {
    String sql = "SELECT * FROM get_booking_stats(?::timestamp with time zone, ?::timestamp with time zone)";
    return jdbcTemplate.queryForMap(sql, startDate, endDate);
  }

  public List<Map<String, Object>> getFlightPerformance() {
    String sql = "SELECT * FROM flight_performance ORDER BY total_revenue DESC";
    return jdbcTemplate.queryForList(sql);
  }

  public List<Map<String, Object>> getRevenueByRoute() {
    String sql = "SELECT * FROM revenue_by_route";
    return jdbcTemplate.queryForList(sql);
  }

  public List<Map<String, Object>> getDailyBookingStats(int days) {
    String sql = "SELECT * FROM booking_statistics WHERE booking_day >= CURRENT_DATE - INTERVAL '" + days + " days' " +
        "ORDER BY booking_day DESC";
    return jdbcTemplate.queryForList(sql);
  }

  // =====================================================
  // REQUIREMENT 22: Cancellation & Refund Policies
  // =====================================================

  public List<CancellationPolicy> getAllCancellationPolicies() {
    String sql = "SELECT * FROM cancellation_policies ORDER BY hours_before_departure";
    return jdbcTemplate.query(sql, (rs, rowNum) -> {
      CancellationPolicy policy = new CancellationPolicy();
      policy.setId(UUID.fromString(rs.getString("id")));
      policy.setPolicyName(rs.getString("policy_name"));
      policy.setDescription(rs.getString("description"));
      policy.setHoursBeforeDeparture(rs.getInt("hours_before_departure"));
      policy.setRefundPercentage(rs.getDouble("refund_percentage"));
      policy.setCancellationFee(rs.getDouble("cancellation_fee"));
      policy.setIsActive(rs.getBoolean("is_active"));
      return policy;
    });
  }

  @Transactional
  public CancellationPolicy addCancellationPolicy(CancellationPolicy policy, UUID adminId) {
    if (policy.getId() == null) {
      policy.setId(UUID.randomUUID());
    }
    String sql = "INSERT INTO cancellation_policies (id, policy_name, description, hours_before_departure, " +
        "refund_percentage, cancellation_fee, is_active, created_by) " +
        "VALUES (?::uuid, ?, ?, ?, ?, ?, ?, ?::uuid)";
    jdbcTemplate.update(sql,
        policy.getId().toString(),
        policy.getPolicyName(),
        policy.getDescription(),
        policy.getHoursBeforeDeparture(),
        policy.getRefundPercentage(),
        policy.getCancellationFee(),
        policy.getIsActive() != null ? policy.getIsActive() : true,
        adminId.toString());
    return policy;
  }

  @Transactional
  public CancellationPolicy updateCancellationPolicy(CancellationPolicy policy, UUID adminId) {
    String sql = "UPDATE cancellation_policies SET policy_name = ?, description = ?, " +
        "hours_before_departure = ?, refund_percentage = ?, cancellation_fee = ?, " +
        "is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?::uuid";
    int updated = jdbcTemplate.update(sql,
        policy.getPolicyName(),
        policy.getDescription(),
        policy.getHoursBeforeDeparture(),
        policy.getRefundPercentage(),
        policy.getCancellationFee(),
        policy.getIsActive(),
        policy.getId().toString());
    return updated > 0 ? policy : null;
  }

  @Transactional
  public boolean deleteCancellationPolicy(UUID id) {
    String sql = "UPDATE cancellation_policies SET is_active = false WHERE id = ?::uuid";
    return jdbcTemplate.update(sql, id.toString()) > 0;
  }

  @Transactional
  public Map<String, Object> processRefund(UUID bookingId, UUID policyId, UUID adminId) {
    String sql = "SELECT * FROM calculate_refund_amount(?::uuid, ?::uuid)";
    Map<String, Object> refundCalc = jdbcTemplate.queryForMap(sql, bookingId.toString(), policyId.toString());

    // Create refund record
    UUID refundId = UUID.randomUUID();
    String insertSql = "INSERT INTO refunds (id, booking_id, refund_amount, refund_percentage, " +
        "cancellation_fee, policy_id, refund_status, requested_by, approved_by) " +
        "VALUES (?::uuid, ?::uuid, ?, ?, ?, ?::uuid, 'approved', ?::uuid, ?::uuid)";
    jdbcTemplate.update(insertSql,
        refundId.toString(),
        bookingId.toString(),
        refundCalc.get("refund_amount"),
        refundCalc.get("refund_percentage"),
        refundCalc.get("cancellation_fee"),
        policyId.toString(),
        adminId.toString(),
        adminId.toString());

    refundCalc.put("refundId", refundId);
    return refundCalc;
  }

  // =====================================================
  // REQUIREMENT 23: Promotional Codes & Discounts
  // =====================================================

  public List<Map<String, Object>> getAllDiscounts() {
    String sql = "SELECT * FROM discount_codes ORDER BY created_at DESC";
    return jdbcTemplate.queryForList(sql);
  }

  @Transactional
  public Map<String, Object> addDiscount(Map<String, Object> discountData, UUID adminId) {
    UUID id = UUID.randomUUID();
    String sql = "INSERT INTO discount_codes (id, code, description, discount_type, discount_value, " +
        "min_purchase_amount, max_discount_amount, valid_from, valid_until, usage_limit, " +
        "is_active, created_by) VALUES (?::uuid, ?, ?, ?, ?, ?, ?, ?::timestamp, ?::timestamp, ?, ?, ?::uuid)";

    jdbcTemplate.update(sql,
        id.toString(),
        discountData.get("code"),
        discountData.get("description"),
        discountData.get("discountType"),
        discountData.get("discountValue"),
        discountData.get("minPurchaseAmount"),
        discountData.get("maxDiscountAmount"),
        discountData.get("validFrom"),
        discountData.get("validUntil"),
        discountData.get("usageLimit"),
        discountData.getOrDefault("isActive", true),
        adminId.toString());

    discountData.put("id", id);
    return discountData;
  }

  @Transactional
  public Map<String, Object> updateDiscount(Map<String, Object> discountData, UUID adminId) {
    String sql = "UPDATE discount_codes SET code = ?, description = ?, discount_type = ?, " +
        "discount_value = ?, min_purchase_amount = ?, max_discount_amount = ?, " +
        "valid_from = ?::timestamp, valid_until = ?::timestamp, usage_limit = ?, " +
        "is_active = ?, updated_by = ?::uuid, updated_at = CURRENT_TIMESTAMP " +
        "WHERE id = ?::uuid";

    int updated = jdbcTemplate.update(sql,
        discountData.get("code"),
        discountData.get("description"),
        discountData.get("discountType"),
        discountData.get("discountValue"),
        discountData.get("minPurchaseAmount"),
        discountData.get("maxDiscountAmount"),
        discountData.get("validFrom"),
        discountData.get("validUntil"),
        discountData.get("usageLimit"),
        discountData.get("isActive"),
        adminId.toString(),
        discountData.get("id"));

    return updated > 0 ? discountData : null;
  }

  @Transactional
  public boolean deleteDiscount(UUID id) {
    String sql = "UPDATE discount_codes SET is_active = false WHERE id = ?::uuid";
    return jdbcTemplate.update(sql, id.toString()) > 0;
  }

  public Map<String, Object> getDiscountStatistics(UUID id) {
    String sql = "SELECT dc.code, dc.times_used, dc.usage_limit, " +
        "COUNT(du.id) as total_uses, SUM(du.discount_amount) as total_discount_given " +
        "FROM discount_codes dc " +
        "LEFT JOIN discount_usage du ON dc.id = du.discount_code_id " +
        "WHERE dc.id = ?::uuid GROUP BY dc.id, dc.code, dc.times_used, dc.usage_limit";
    return jdbcTemplate.queryForMap(sql, id.toString());
  }
}
