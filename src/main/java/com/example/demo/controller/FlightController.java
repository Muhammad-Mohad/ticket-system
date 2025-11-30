package com.example.demo.controller;

import com.example.demo.model.Flight;
import com.example.demo.service.FlightService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/flights")
public class FlightController {

  private final FlightService flightService = new FlightService();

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
  public Flight getFlightById(@PathVariable int id) {
    return flightService.getFlightById(id);
  }

  @GetMapping("/{id}/occupied-seats")
  public List<String> getOccupiedSeats(@PathVariable int id) {
    return flightService.getOccupiedSeats(id);
  }
}
