package com.example.demo.model;
import java.util.Random;

import java.sql.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class Database {
    private static final String URL = "jdbc:sqlite:data.db";

    public static Connection connect() {
        Connection conn = null;
        try {
            conn = DriverManager.getConnection(URL);
        } catch (SQLException e) {
            System.out.println(e.getMessage());
        }
        return conn;
    }

    public static void initializeDatabase() {
        String createUsersTable = "CREATE TABLE IF NOT EXISTS users (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                "username TEXT UNIQUE NOT NULL, " +
                "password TEXT NOT NULL, " +
                "email TEXT NOT NULL, " +
                "role TEXT NOT NULL DEFAULT 'user', " +
                "created_at DATETIME DEFAULT CURRENT_TIMESTAMP" +
                ");";

        String createFlightsTable = "CREATE TABLE IF NOT EXISTS flights (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                "flight_number TEXT NOT NULL, " +
                "origin TEXT NOT NULL, " +
                "destination TEXT NOT NULL, " +
                "departure_time TEXT NOT NULL, " +
                "arrival_time TEXT NOT NULL, " +
                "price REAL NOT NULL, " +
                "total_seats INTEGER NOT NULL, " +
                "available_seats INTEGER NOT NULL, " +
                "aircraft_type TEXT, " +
                "airline TEXT NOT NULL" +
                ");";

        String createBookingsTable = "CREATE TABLE IF NOT EXISTS bookings (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                "user_id INTEGER NOT NULL, " +
                "flight_id INTEGER NOT NULL, " +
                "passenger_name TEXT NOT NULL, " +
                "passenger_email TEXT NOT NULL, " +
                "passenger_phone TEXT NOT NULL, " +
                "seat_number TEXT NOT NULL, " +
                "status TEXT NOT NULL DEFAULT 'confirmed', " +
                "total_price REAL NOT NULL, " +
                "booking_date TEXT NOT NULL, " +
                "FOREIGN KEY (user_id) REFERENCES users (id), " +
                "FOREIGN KEY (flight_id) REFERENCES flights (id)" +
                ");";

        String createSeatsTable = "CREATE TABLE IF NOT EXISTS seats (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                "flight_id INTEGER NOT NULL, " +
                "seat_number TEXT NOT NULL, " +
                "is_occupied INTEGER NOT NULL DEFAULT 0, " +
                "booking_id INTEGER, " +
                "FOREIGN KEY (flight_id) REFERENCES flights (id), " +
                "FOREIGN KEY (booking_id) REFERENCES bookings (id), " +
                "UNIQUE(flight_id, seat_number)" +
                ");";
        String createPasswordResetTokensTable = "CREATE TABLE IF NOT EXISTS password_reset_tokens (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                "user_id INTEGER NOT NULL, " +
                "token TEXT NOT NULL UNIQUE, " +
                "expires_at TIMESTAMP NOT NULL, " +
                "used INTEGER NOT NULL DEFAULT 0, " +
                "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE" +
                ");";

        String createTokenIndex = "CREATE INDEX IF NOT EXISTS idx_token ON password_reset_tokens(token);";
        String createExpiresAtIndex = "CREATE INDEX IF NOT EXISTS idx_expires_at ON password_reset_tokens(expires_at);";

        try (Connection conn = connect();
             Statement stmt = conn.createStatement()) {
            stmt.execute(createUsersTable);
            stmt.execute(createFlightsTable);
            stmt.execute(createBookingsTable);
            stmt.execute(createSeatsTable);
            stmt.execute(createPasswordResetTokensTable);

            stmt.execute(createTokenIndex);
            stmt.execute(createExpiresAtIndex);

            // Insert default admin user
            String insertAdmin = "INSERT OR IGNORE INTO users (username, password, email, role) " +
                    "VALUES ('admin', 'admin123', 'admin@skybook.com', 'admin')";
            stmt.execute(insertAdmin);

            // Insert sample flights
            seedSampleFlights(conn);

        } catch (SQLException e) {
            System.out.println("Database initialization error: " + e.getMessage());
        }
    }

    private static void seedSampleFlights(Connection conn) throws SQLException {

        String checkFlights = "SELECT COUNT(*) FROM flights";
        try (Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(checkFlights)) {
            if (rs.next() && rs.getInt(1) > 0) {
                return;
            }
        }

        // Hardcoded flights with full datetime strings
        String[][] flights = {
                {"SK101", "New York", "Los Angeles", "2025-12-03 08:00", "2025-12-03 11:30", "299.99", "Boeing 737", "SkyBook Airlines"},
                {"SK102", "Los Angeles", "New York", "2025-12-03 14:00", "2025-12-03 21:30", "299.99", "Boeing 737", "SkyBook Airlines"},
                {"SK201", "New York", "London",     "2025-12-04 22:00", "2025-12-05 10:30", "799.99", "Boeing 787", "SkyBook Airlines"},
                {"SK202", "London", "New York",     "2025-12-05 18:00", "2025-12-05 21:30", "799.99", "Boeing 787", "SkyBook Airlines"},
                {"SK301", "Chicago", "Miami",       "2025-12-06 09:30", "2025-12-06 13:00", "249.99", "Airbus A320", "SkyBook Airlines"},
                {"SK302", "Miami", "Chicago",       "2025-12-06 15:30", "2025-12-06 19:00", "249.99", "Airbus A320", "SkyBook Airlines"},
                {"SK401", "San Francisco", "Tokyo", "2025-12-07 13:00", "2025-12-08 08:30", "1299.99", "Boeing 777", "SkyBook Airlines"},
                {"SK402", "Tokyo", "San Francisco", "2025-12-08 11:00", "2025-12-08 06:30", "1299.99", "Boeing 777", "SkyBook Airlines"},
                {"SK501", "Boston", "Paris",        "2025-12-09 20:00", "2025-12-10 09:00", "899.99", "Boeing 787", "SkyBook Airlines"},
                {"SK502", "Paris", "Boston",        "2025-12-10 14:00", "2025-12-10 16:30", "899.99", "Boeing 787", "SkyBook Airlines"}
        };

        String insertFlight = "INSERT INTO flights " +
                "(flight_number, origin, destination, departure_time, arrival_time, price, total_seats, available_seats, aircraft_type, airline) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

        try (PreparedStatement pstmt = conn.prepareStatement(insertFlight)) {
            for (String[] flight : flights) {

                pstmt.setString(1, flight[0]);   // flight number
                pstmt.setString(2, flight[1]);   // origin
                pstmt.setString(3, flight[2]);   // destination
                pstmt.setString(4, flight[3]);   // departure_time (already full datetime)
                pstmt.setString(5, flight[4]);   // arrival_time (already full datetime)
                pstmt.setDouble(6, Double.parseDouble(flight[5])); // price
                pstmt.setInt(7, 180);           // total seats
                pstmt.setInt(8, 180);           // available seats
                pstmt.setString(9, flight[6]);  // aircraft type
                pstmt.setString(10, flight[7]); // airline

                pstmt.executeUpdate();
            }
        }
    }
}