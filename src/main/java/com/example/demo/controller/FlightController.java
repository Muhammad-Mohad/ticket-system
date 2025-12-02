package com.example.demo.controller;

import com.example.demo.model.Flight;
import com.example.demo.model.Seat;
import com.example.demo.service.FlightService;
import com.example.demo.service.SeatService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/flights")
@CrossOrigin(origins = "http://localhost:5173")
public class FlightController {

  private final FlightService flightService;
  private final SeatService seatService;

  public FlightController(FlightService flightService, SeatService seatService) {
    this.flightService = flightService;
    this.seatService = seatService;
  }

  @GetMapping("/search")
  public List<Flight> searchFlights(@RequestParam String origin,
      @RequestParam String destination,
      @RequestParam String date) {
    return flightService.searchFlights(origin, destination, date);
  }

  @GetMapping("/all")
  public List<Flight> getAllFlights() {
    return flightService.getAllFlights();
  }

  @GetMapping("/{id}")
  public Flight getFlightById(@PathVariable UUID id) {
    return flightService.getFlightById(id);
  }

  @GetMapping("/{id}/occupied-seats")
  public List<String> getOccupiedSeats(@PathVariable UUID id) {
    return flightService.getOccupiedSeats(id);
  }

  /**
   * Get all seats for a flight with occupancy status
   */
  @GetMapping("/{id}/seats")
  public List<Seat> getFlightSeats(@PathVariable UUID id) {
    return seatService.getFlightSeats(id);
  }

  /**
   * Get available seats for a flight
   */
  @GetMapping("/{id}/seats/available")
  public List<Seat> getAvailableSeats(@PathVariable UUID id,
      @RequestParam(required = false) String seatClass) {
    if (seatClass != null && !seatClass.isEmpty()) {
      return seatService.getAvailableSeatsByClass(id, seatClass);
    }
    return seatService.getAvailableSeats(id);
  }

  /**
   * Check if a specific seat is available
   */
  @GetMapping("/{id}/seats/{seatNumber}/available")
  public boolean isSeatAvailable(@PathVariable UUID id, @PathVariable String seatNumber) {
    return seatService.isSeatAvailable(id, seatNumber);
  }
}
