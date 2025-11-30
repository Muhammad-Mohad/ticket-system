package com.example.demo.controller;

import com.example.demo.model.Flight;
import com.example.demo.service.FlightService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/flights")
public class FlightController {

  private final FlightService flightService;

  public FlightController(FlightService flightService) {
    this.flightService = flightService;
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
}
