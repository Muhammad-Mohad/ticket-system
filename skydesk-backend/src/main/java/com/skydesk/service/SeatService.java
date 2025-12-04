package com.skydesk.service;

import com.skydesk.model.Seat;
import com.skydesk.repository.SeatRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class SeatService {

  private final SeatRepository seatRepository;

  public SeatService(SeatRepository seatRepository) {
    this.seatRepository = seatRepository;
  }

  public List<Seat> getFlightSeats(UUID flightId) {
    return seatRepository.findByFlightId(flightId);
  }

  public List<Seat> getAvailableSeats(UUID flightId) {
    return seatRepository.findAvailableSeats(flightId);
  }

  public List<Seat> getAvailableSeatsByClass(UUID flightId, String seatClass) {
    return seatRepository.findAvailableSeatsByClass(flightId, seatClass);
  }

  public boolean isSeatAvailable(UUID flightId, String seatNumber) {
    return seatRepository.isSeatAvailable(flightId, seatNumber);
  }

  public void initializeSeatsForFlight(UUID flightId, int totalSeats) {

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
