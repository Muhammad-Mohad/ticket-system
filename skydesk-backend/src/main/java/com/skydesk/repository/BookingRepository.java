package com.skydesk.repository;

import com.skydesk.model.Booking;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BookingRepository {
  Booking save(Booking booking);

  Optional<Booking> findById(UUID id);

  List<Booking> findByUserId(UUID userId);

  void updateStatus(UUID id, String status);

  void updatePaymentStatus(UUID id, String paymentStatus);

  void updatePrice(UUID id, java.math.BigDecimal newPrice);

  void updateDiscountDetails(UUID id, java.math.BigDecimal discountAmount, String discountCode);

  boolean isSeatOccupied(UUID flightId, String seatNumber);

  void markSeatOccupied(UUID flightId, String seatNumber, UUID bookingId);

  void freeSeat(UUID flightId, String seatNumber);

  List<String> getOccupiedSeats(UUID flightId);

  List<Booking> findUnpaidBookingsPastDeadline(java.time.LocalDateTime currentTime);
}
