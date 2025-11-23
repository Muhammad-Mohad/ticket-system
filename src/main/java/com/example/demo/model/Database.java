package com.example.demo.model;

import java.sql.*;

public class Database {
    private static final String URL = "jdbc:sqlite:tickets.db";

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

        String createTicketsTable = "CREATE TABLE IF NOT EXISTS tickets (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                "title TEXT NOT NULL, " +
                "description TEXT, " +
                "status TEXT NOT NULL DEFAULT 'open', " +
                "priority TEXT NOT NULL DEFAULT 'medium', " +
                "created_by INTEGER NOT NULL, " +
                "assigned_to INTEGER, " +
                "created_at DATETIME DEFAULT CURRENT_TIMESTAMP, " +
                "updated_at DATETIME DEFAULT CURRENT_TIMESTAMP, " +
                "FOREIGN KEY (created_by) REFERENCES users (id), " +
                "FOREIGN KEY (assigned_to) REFERENCES users (id)" +
                ");";

        try (Connection conn = connect();
             Statement stmt = conn.createStatement()) {
            stmt.execute(createUsersTable);
            stmt.execute(createTicketsTable);

            // Insert default admin user
            String insertAdmin = "INSERT OR IGNORE INTO users (username, password, email, role) " +
                    "VALUES ('admin', 'admin123', 'admin@ticketsystem.com', 'admin')";
            stmt.execute(insertAdmin);

        } catch (SQLException e) {
            System.out.println(e.getMessage());
        }
    }
}