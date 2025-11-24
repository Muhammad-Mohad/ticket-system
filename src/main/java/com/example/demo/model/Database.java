package com.example.demo.model;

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

        try (Connection conn = connect();
             Statement stmt = conn.createStatement()) {
            stmt.execute(createUsersTable);
            stmt.execute(createFlightsTable);
            stmt.execute(createBookingsTable);
            stmt.execute(createSeatsTable);

            // Insert default admin user
            String insertAdmin = "INSERT OR IGNORE INTO users (username, password, email, role) " +
                    "VALUES ('admin', 'admin123', 'admin@skybook.com', 'admin')";
            stmt.execute(insertAdmin);

            // Insert sample flights
            seedSampleFlights(conn);

        } catch (SQLException e) {
            System.out.println("Database initialization error: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private static void seedSampleFlights(Connection conn) throws SQLException {
        // Check if flights already exist
        String checkFlights = "SELECT COUNT(*) FROM flights";
        try (Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(checkFlights)) {
            if (rs.next() && rs.getInt(1) > 0) {
                return; // Flights already seeded
            }
        }

        // Sample flights data
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
        LocalDateTime now = LocalDateTime.now();
        
        String[][] flights = {
            {"SK101", "New York", "Los Angeles", "08:00", "11:30", "299.99", "Boeing 737", "SkyBook Airlines"},
            {"SK102", "Los Angeles", "New York", "14:00", "21:30", "299.99", "Boeing 737", "SkyBook Airlines"},
            {"SK201", "New York", "London", "22:00", "10:30", "799.99", "Boeing 787", "SkyBook Airlines"},
            {"SK202", "London", "New York", "18:00", "21:30", "799.99", "Boeing 787", "SkyBook Airlines"},
            {"SK301", "Chicago", "Miami", "09:30", "13:00", "249.99", "Airbus A320", "SkyBook Airlines"},
            {"SK302", "Miami", "Chicago", "15:30", "19:00", "249.99", "Airbus A320", "SkyBook Airlines"},
            {"SK401", "San Francisco", "Tokyo", "13:00", "08:30", "1299.99", "Boeing 777", "SkyBook Airlines"},
            {"SK402", "Tokyo", "San Francisco", "11:00", "06:30", "1299.99", "Boeing 777", "SkyBook Airlines"},
            {"SK501", "Boston", "Paris", "20:00", "09:00", "899.99", "Boeing 787", "SkyBook Airlines"},
            {"SK502", "Paris", "Boston", "14:00", "16:30", "899.99", "Boeing 787", "SkyBook Airlines"}
        };

        String insertFlight = "INSERT INTO flights (flight_number, origin, destination, departure_time, arrival_time, price, total_seats, available_seats, aircraft_type, airline) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        try (PreparedStatement pstmt = conn.prepareStatement(insertFlight)) {
            int index = 0;
            for (String[] flight : flights) {
                // Calculate dates (some today, some tomorrow)
                int dayOffset = index % 2;
                LocalDateTime depTime = now.plusDays(dayOffset + 1)
                        .withHour(Integer.parseInt(flight[3].split(":")[0]))
                        .withMinute(Integer.parseInt(flight[3].split(":")[1]))
                        .withSecond(0)
                        .withNano(0);
                
                String[] arrTimeParts = flight[4].split(":");
                int arrHours = Integer.parseInt(arrTimeParts[0]);
                int arrMinutes = Integer.parseInt(arrTimeParts[1]);
                
                // Handle next day arrivals
                LocalDateTime arrTime = depTime.plusHours(arrHours).plusMinutes(arrMinutes);
                
                pstmt.setString(1, flight[0]);
                pstmt.setString(2, flight[1]);
                pstmt.setString(3, flight[2]);
                pstmt.setString(4, depTime.format(formatter));
                pstmt.setString(5, arrTime.format(formatter));
                pstmt.setDouble(6, Double.parseDouble(flight[5]));
                pstmt.setInt(7, 180); // Total seats
                pstmt.setInt(8, 180); // Available seats
                pstmt.setString(9, flight[6]);
                pstmt.setString(10, flight[7]);
                pstmt.executeUpdate();
                index++;
            }
        }
    }
}