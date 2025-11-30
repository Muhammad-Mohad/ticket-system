package com.example.demo.repository;

import com.example.demo.model.Booking;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BookingRepository {
  Booking save(Booking booking);

  Optional<Booking> findById(UUID id);

  List<Booking> findByUserId(UUID userId);

  void updateStatus(UUID id, String status);

  boolean isSeatOccupied(UUID flightId, String seatNumber);

  void markSeatOccupied(UUID flightId, String seatNumber, UUID bookingId);

  void freeSeat(UUID flightId, String seatNumber);

  List<String> getOccupiedSeats(UUID flightId);
}
