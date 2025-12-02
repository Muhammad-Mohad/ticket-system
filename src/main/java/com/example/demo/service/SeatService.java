package com.example.demo.service;

import com.example.demo.model.Seat;
import com.example.demo.repository.SeatRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class SeatService {

  private final SeatRepository seatRepository;

  public SeatService(SeatRepository seatRepository) {
    this.seatRepository = seatRepository;
  }

  /**
   * Get all seats for a flight with their occupancy status
   */
  public List<Seat> getFlightSeats(UUID flightId) {
    return seatRepository.findByFlightId(flightId);
  }

  /**
   * Get available seats for a flight
   */
  public List<Seat> getAvailableSeats(UUID flightId) {
    return seatRepository.findAvailableSeats(flightId);
  }

  /**
   * Get available seats by class
   */
  public List<Seat> getAvailableSeatsByClass(UUID flightId, String seatClass) {
    return seatRepository.findAvailableSeatsByClass(flightId, seatClass);
  }

  /**
   * Check if a specific seat is available
   */
  public boolean isSeatAvailable(UUID flightId, String seatNumber) {
    return seatRepository.isSeatAvailable(flightId, seatNumber);
  }

  /**
   * Initialize seats for a new flight
   * Creates seats in a standard aircraft configuration
   */
  public void initializeSeatsForFlight(UUID flightId, int totalSeats) {
    // Standard configuration: 6 seats per row (A-F)
    // First 2 rows: First Class
    // Next 4 rows: Business Class
    // Remaining: Economy Class

    int seatsPerRow = 6;
    char[] seatLetters = { 'A', 'B', 'C', 'D', 'E', 'F' };
    int rowNumber = 1;
    int seatCount = 0;

    while (seatCount < totalSeats) {
      for (char letter : seatLetters) {
        if (seatCount >= totalSeats)
          break;

        String seatNumber = rowNumber + String.valueOf(letter);
        String seatClass;

        if (rowNumber <= 2) {
          seatClass = "first";
        } else if (rowNumber <= 6) {
          seatClass = "business";
        } else {
          seatClass = "economy";
        }

        Seat seat = new Seat();
        seat.setId(UUID.randomUUID());
        seat.setFlightId(flightId);
        seat.setSeatNumber(seatNumber);
        seat.setOccupied(false);
        seat.setSeatClass(seatClass);

        seatRepository.save(seat);
        seatCount++;
      }
      rowNumber++;
    }
  }
}
