package com.skydesk.service;

import com.skydesk.model.Booking;
import com.skydesk.model.Flight;
import com.skydesk.repository.BookingRepository;
import com.skydesk.repository.FlightRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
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

        // Set payment defaults
        if (booking.getPaymentStatus() == null) {
            booking.setPaymentStatus("pending");
        }
        if (booking.getPaymentDeadline() == null) {
            booking.setPaymentDeadline(LocalDateTime.now().plusHours(24));
        }

        // Calculate price if not set (fallback)
        if (booking.getTotalPrice() == null) {
            booking.setTotalPrice(flight.getPrice());
        }

        // Save booking
        Booking savedBooking = bookingRepository.save(booking);

        // Mark seat as occupied
        bookingRepository.markSeatOccupied(booking.getFlightId(), booking.getSeatNumber(), savedBooking.getId());

        // Update available seats
        flightRepository.updateAvailableSeats(booking.getFlightId(), -1);

        return savedBooking.getId();
    }

    /**
     * Create multiple bookings in one transaction
     * All bookings share the same transaction ID
     */
    @Transactional
    public Map<String, Object> createBulkBookings(List<Booking> bookings) {
        Map<String, Object> result = new HashMap<>();
        List<UUID> bookingIds = new ArrayList<>();
        UUID transactionId = UUID.randomUUID();

        try {
            for (Booking booking : bookings) {
                // Set transaction ID for all bookings
                booking.setTransactionId(transactionId);

                // Create individual booking
                UUID bookingId = createBooking(booking);
                if (bookingId == null) {
                    // If any booking fails, rollback all
                    throw new RuntimeException("Failed to book seat " + booking.getSeatNumber());
                }
                bookingIds.add(bookingId);
            }

            result.put("success", true);
            result.put("transactionId", transactionId);
            result.put("bookingIds", bookingIds);
            result.put("message", "Successfully booked " + bookingIds.size() + " ticket(s)");
            return result;

        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
            return result;
        }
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
        bookingRepository.updatePaymentStatus(bookingId, "cancelled"); // Also update payment status

        // Free up the seat
        bookingRepository.freeSeat(booking.getFlightId(), booking.getSeatNumber());

        // Update available seats
        flightRepository.updateAvailableSeats(booking.getFlightId(), 1);

        return true;
    }

    public BigDecimal calculateFare(UUID flightId, String seatClass, int passengers) {
        Flight flight = flightRepository.findById(flightId).orElseThrow(() -> new RuntimeException("Flight not found"));
        BigDecimal basePrice = flight.getPrice();

        if ("business".equalsIgnoreCase(seatClass) && flight.getBusinessPrice() != null) {
            basePrice = flight.getBusinessPrice();
        } else if ("first".equalsIgnoreCase(seatClass) && flight.getFirstClassPrice() != null) {
            basePrice = flight.getFirstClassPrice();
        } else if ("economy".equalsIgnoreCase(seatClass) && flight.getEconomyPrice() != null) {
            basePrice = flight.getEconomyPrice();
        }

        return basePrice.multiply(BigDecimal.valueOf(passengers));
    }

    /**
     * Get flight details formatted for email
     */
    public String getFlightDetailsForEmail(UUID flightId) {
        try {
            Flight flight = flightRepository.findById(flightId).orElse(null);
            if (flight == null) {
                return "FLIGHT DETAILS\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\nFlight information not available\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
            }

            return String.format(
                    "FLIGHT DETAILS\n" +
                            "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                            "Flight Number: %s\n" +
                            "Airline: %s\n" +
                            "Route: %s → %s\n" +
                            "Departure: %s\n" +
                            "Arrival: %s\n" +
                            "Aircraft: %s\n" +
                            "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n",
                    flight.getFlightNumber(),
                    flight.getAirline(),
                    flight.getOrigin(),
                    flight.getDestination(),
                    flight.getDepartureTime() != null ? flight.getDepartureTime().toString() : "TBD",
                    flight.getArrivalTime() != null ? flight.getArrivalTime().toString() : "TBD",
                    flight.getAircraftType() != null ? flight.getAircraftType() : "N/A");
        } catch (Exception e) {
            return "FLIGHT DETAILS\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\nError loading flight information\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
        }
    }
}
