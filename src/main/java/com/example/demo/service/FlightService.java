package com.example.demo.service;

import com.example.demo.model.Flight;
import com.example.demo.repository.BookingRepository;
import com.example.demo.repository.FlightRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class FlightService {

    private final FlightRepository flightRepository;
    private final BookingRepository bookingRepository;

    public FlightService(FlightRepository flightRepository, BookingRepository bookingRepository) {
        this.flightRepository = flightRepository;
        this.bookingRepository = bookingRepository;
    }

    public List<Flight> searchFlights(String origin, String destination, String dateStr) {
        LocalDate date = LocalDate.parse(dateStr);
        return flightRepository.searchFlights(origin, destination, date);
    }

    public List<Flight> getAllFlights() {
        return flightRepository.findAll();
    }

    public Flight getFlightById(UUID flightId) {
        return flightRepository.findById(flightId).orElse(null);
    }

    public List<String> getOccupiedSeats(UUID flightId) {
        return bookingRepository.getOccupiedSeats(flightId);
    }
}
