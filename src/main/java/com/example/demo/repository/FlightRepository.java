package com.example.demo.repository;

import com.example.demo.model.Flight;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FlightRepository {
  List<Flight> findAll();

  Optional<Flight> findById(UUID id);

  List<Flight> searchFlights(String origin, String destination, LocalDate date);

  Flight save(Flight flight);

  void updateAvailableSeats(UUID flightId, int change);

  boolean existsById(UUID id);
}
