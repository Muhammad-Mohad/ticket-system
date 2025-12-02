package com.example.demo.repository;

import com.example.demo.model.Seat;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SeatRepository {
  List<Seat> findByFlightId(UUID flightId);

  List<Seat> findAvailableSeats(UUID flightId);

  List<Seat> findAvailableSeatsByClass(UUID flightId, String seatClass);

  boolean isSeatAvailable(UUID flightId, String seatNumber);

  Optional<Seat> findByFlightIdAndSeatNumber(UUID flightId, String seatNumber);

  Seat save(Seat seat);

  void markAsOccupied(UUID flightId, String seatNumber, UUID bookingId);

  void markAsAvailable(UUID flightId, String seatNumber);
}
