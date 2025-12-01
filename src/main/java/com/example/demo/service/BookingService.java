package com.example.demo.service;

import com.example.demo.model.Booking;
import com.example.demo.model.Flight;
import com.example.demo.repository.BookingRepository;
import com.example.demo.repository.FlightRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final FlightRepository flightRepository;

    public BookingService(BookingRepository bookingRepository, FlightRepository flightRepository) {
        this.bookingRepository = bookingRepository;
        this.flightRepository = flightRepository;
    }

    @Transactional
    public UUID createBooking(Booking booking) {
        // Check if seat is available
        if (bookingRepository.isSeatOccupied(booking.getFlightId(), booking.getSeatNumber())) {
            System.out.println("Seat " + booking.getSeatNumber() + " is already occupied");
            return null;
        }

        // Check if flight exists and has available seats
        Flight flight = flightRepository.findById(booking.getFlightId()).orElse(null);
        if (flight == null || flight.getAvailableSeats() <= 0) {
            System.out.println("Flight not found or no seats available");
            return null;
        }

        // Set booking date if not set
        if (booking.getBookingDate() == null) {
            booking.setBookingDate(LocalDateTime.now());
        }

        // Save booking
        Booking savedBooking = bookingRepository.save(booking);

        // Mark seat as occupied
        bookingRepository.markSeatOccupied(booking.getFlightId(), booking.getSeatNumber(), savedBooking.getId());

        // Update available seats
        flightRepository.updateAvailableSeats(booking.getFlightId(), -1);

        return savedBooking.getId();
    }

    public List<Booking> getUserBookings(UUID userId) {
        List<Booking> bookings = bookingRepository.findByUserId(userId);

        // Populate flight details for each booking
        for (Booking booking : bookings) {
            Flight flight = flightRepository.findById(booking.getFlightId()).orElse(null);
            booking.setFlight(flight);
        }

        return bookings;
    }

    public Booking getBookingById(UUID bookingId) {
        return bookingRepository.findById(bookingId).orElse(null);
    }

    @Transactional
    public boolean cancelBooking(UUID bookingId) {
        Booking booking = bookingRepository.findById(bookingId).orElse(null);
        if (booking == null) {
            return false;
        }

        // Update status
        bookingRepository.updateStatus(bookingId, "cancelled");

        // Free up the seat
        bookingRepository.freeSeat(booking.getFlightId(), booking.getSeatNumber());

        // Update available seats
        flightRepository.updateAvailableSeats(booking.getFlightId(), 1);

        return true;
    }
}