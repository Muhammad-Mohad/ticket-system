package com.example.demo.service;

import com.example.demo.model.Database;
import com.example.demo.model.Flight;
import java.sql.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

public class FlightService {

    private static final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    public List<Flight> searchFlights(String origin, String destination, String date) {
        List<Flight> flights = new ArrayList<>();
        String sql = "SELECT * FROM flights WHERE origin = ? AND destination = ? AND date(departure_time) = date(?)";

        try (Connection conn = Database.connect();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, origin);
            pstmt.setString(2, destination);
            pstmt.setString(3, date);

            ResultSet rs = pstmt.executeQuery();
            while (rs.next()) {
                flights.add(mapResultSetToFlight(rs));
            }
        } catch (SQLException e) {
            System.out.println("Error searching flights: " + e.getMessage());
        }

        return flights;
    }

    public List<Flight> getAllFlights() {
        List<Flight> flights = new ArrayList<>();
        String sql = "SELECT * FROM flights ORDER BY departure_time";

        try (Connection conn = Database.connect();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {

            while (rs.next()) {
                flights.add(mapResultSetToFlight(rs));
            }
        } catch (SQLException e) {
            System.out.println("Error getting flights: " + e.getMessage());
        }

        return flights;
    }

    public Flight getFlightById(int flightId) {
        String sql = "SELECT * FROM flights WHERE id = ?";

        try (Connection conn = Database.connect();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setInt(1, flightId);
            ResultSet rs = pstmt.executeQuery();

            if (rs.next()) {
                return mapResultSetToFlight(rs);
            }
        } catch (SQLException e) {
            System.out.println("Error getting flight: " + e.getMessage());
        }

        return null;
    }

    public List<String> getOccupiedSeats(int flightId) {
        List<String> occupiedSeats = new ArrayList<>();
        String sql = "SELECT seat_number FROM seats WHERE flight_id = ? AND is_occupied = 1";

        try (Connection conn = Database.connect();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setInt(1, flightId);
            ResultSet rs = pstmt.executeQuery();

            while (rs.next()) {
                occupiedSeats.add(rs.getString("seat_number"));
            }
        } catch (SQLException e) {
            System.out.println("Error getting occupied seats: " + e.getMessage());
        }

        return occupiedSeats;
    }

    private Flight mapResultSetToFlight(ResultSet rs) throws SQLException {
        Flight flight = new Flight();
        flight.setId(rs.getInt("id"));
        flight.setFlightNumber(rs.getString("flight_number"));
        flight.setOrigin(rs.getString("origin"));
        flight.setDestination(rs.getString("destination"));
        flight.setDepartureTime(LocalDateTime.parse(rs.getString("departure_time"), formatter));
        flight.setArrivalTime(LocalDateTime.parse(rs.getString("arrival_time"), formatter));
        flight.setPrice(rs.getDouble("price"));
        flight.setTotalSeats(rs.getInt("total_seats"));
        flight.setAvailableSeats(rs.getInt("available_seats"));
        flight.setAircraftType(rs.getString("aircraft_type"));
        flight.setAirline(rs.getString("airline"));
        return flight;
    }
}

