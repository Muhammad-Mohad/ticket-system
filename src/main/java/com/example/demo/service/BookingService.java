package com.example.demo.service;

import com.example.demo.model.Booking;
import com.example.demo.model.Database;
import com.example.demo.model.Flight;
import java.sql.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

public class BookingService {

    private static final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
    private FlightService flightService = new FlightService();

    public int createBooking(Booking booking) {
        String sql = "INSERT INTO bookings (user_id, flight_id, passenger_name, passenger_email, passenger_phone, seat_number, status, total_price, booking_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        try (Connection conn = Database.connect()) {
            conn.setAutoCommit(false);
            
            try (PreparedStatement pstmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
                pstmt.setInt(1, booking.getUserId());
                pstmt.setInt(2, booking.getFlightId());
                pstmt.setString(3, booking.getPassengerName());
                pstmt.setString(4, booking.getPassengerEmail());
                pstmt.setString(5, booking.getPassengerPhone());
                pstmt.setString(6, booking.getSeatNumber());
                pstmt.setString(7, booking.getStatus());
                pstmt.setDouble(8, booking.getTotalPrice());
                pstmt.setString(9, booking.getBookingDate().format(formatter));

                int affectedRows = pstmt.executeUpdate();
                
                if (affectedRows > 0) {
                    ResultSet rs = pstmt.getGeneratedKeys();
                    int bookingId = 0;
                    if (rs.next()) {
                        bookingId = rs.getInt(1);
                    }
                    
                    // Mark seat as occupied
                    markSeatOccupied(conn, booking.getFlightId(), booking.getSeatNumber(), bookingId);
                    
                    // Update available seats
                    updateAvailableSeats(conn, booking.getFlightId(), -1);
                    
                    conn.commit();
                    return bookingId;
                }
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            System.out.println("Error creating booking: " + e.getMessage());
            e.printStackTrace();
            return -1;
        }
        
        return -1;
    }

    public List<Booking> getUserBookings(int userId) {
        List<Booking> bookings = new ArrayList<>();
        String sql = "SELECT * FROM bookings WHERE user_id = ? ORDER BY booking_date DESC";

        try (Connection conn = Database.connect();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setInt(1, userId);
            ResultSet rs = pstmt.executeQuery();

            while (rs.next()) {
                Booking booking = mapResultSetToBooking(rs);
                Flight flight = flightService.getFlightById(booking.getFlightId());
                booking.setFlight(flight);
                bookings.add(booking);
            }
        } catch (SQLException e) {
            System.out.println("Error getting bookings: " + e.getMessage());
        }

        return bookings;
    }

    public Booking getBookingById(int bookingId) {
        String sql = "SELECT * FROM bookings WHERE id = ?";

        try (Connection conn = Database.connect();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setInt(1, bookingId);
            ResultSet rs = pstmt.executeQuery();

            if (rs.next()) {
                Booking booking = mapResultSetToBooking(rs);
                Flight flight = flightService.getFlightById(booking.getFlightId());
                booking.setFlight(flight);
                return booking;
            }
        } catch (SQLException e) {
            System.out.println("Error getting booking: " + e.getMessage());
        }

        return null;
    }

    public boolean cancelBooking(int bookingId) {
        String sql = "UPDATE bookings SET status = 'cancelled' WHERE id = ?";
        
        try (Connection conn = Database.connect()) {
            conn.setAutoCommit(false);
            
            // Get booking details first
            Booking booking = getBookingById(bookingId);
            if (booking == null) {
                return false;
            }
            
            try (PreparedStatement pstmt = conn.prepareStatement(sql)) {
                pstmt.setInt(1, bookingId);
                int affectedRows = pstmt.executeUpdate();
                
                if (affectedRows > 0) {
                    // Free up the seat
                    freeSeat(conn, booking.getFlightId(), booking.getSeatNumber());
                    
                    // Update available seats
                    updateAvailableSeats(conn, booking.getFlightId(), 1);
                    
                    conn.commit();
                    return true;
                }
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            System.out.println("Error cancelling booking: " + e.getMessage());
            return false;
        }
        
        return false;
    }

    private void markSeatOccupied(Connection conn, int flightId, String seatNumber, int bookingId) throws SQLException {
        String sql = "INSERT OR REPLACE INTO seats (flight_id, seat_number, is_occupied, booking_id) VALUES (?, ?, 1, ?)";
        
        try (PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setInt(1, flightId);
            pstmt.setString(2, seatNumber);
            pstmt.setInt(3, bookingId);
            pstmt.executeUpdate();
        }
    }

    private void freeSeat(Connection conn, int flightId, String seatNumber) throws SQLException {
        String sql = "UPDATE seats SET is_occupied = 0, booking_id = NULL WHERE flight_id = ? AND seat_number = ?";
        
        try (PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setInt(1, flightId);
            pstmt.setString(2, seatNumber);
            pstmt.executeUpdate();
        }
    }

    private void updateAvailableSeats(Connection conn, int flightId, int change) throws SQLException {
        String sql = "UPDATE flights SET available_seats = available_seats + ? WHERE id = ?";
        
        try (PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setInt(1, change);
            pstmt.setInt(2, flightId);
            pstmt.executeUpdate();
        }
    }

    private Booking mapResultSetToBooking(ResultSet rs) throws SQLException {
        Booking booking = new Booking();
        booking.setId(rs.getInt("id"));
        booking.setUserId(rs.getInt("user_id"));
        booking.setFlightId(rs.getInt("flight_id"));
        booking.setPassengerName(rs.getString("passenger_name"));
        booking.setPassengerEmail(rs.getString("passenger_email"));
        booking.setPassengerPhone(rs.getString("passenger_phone"));
        booking.setSeatNumber(rs.getString("seat_number"));
        booking.setStatus(rs.getString("status"));
        booking.setTotalPrice(rs.getDouble("total_price"));
        booking.setBookingDate(LocalDateTime.parse(rs.getString("booking_date"), formatter));
        return booking;
    }
}

