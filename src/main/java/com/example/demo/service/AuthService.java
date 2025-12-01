package com.example.demo.service;

import com.example.demo.model.User;
import com.example.demo.model.Database;
import java.sql.*;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

public class AuthService {

    public User login(String usernameOrEmail, String password) {
        // Try login with username first, then email
        String sql = "SELECT * FROM users WHERE (username = ? OR email = ?) AND password = ?";

        try (Connection conn = Database.connect();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, usernameOrEmail);
            pstmt.setString(2, usernameOrEmail);
            pstmt.setString(3, password);
            ResultSet rs = pstmt.executeQuery();

            if (rs.next()) {
                return new User(
                        rs.getInt("id"),
                        rs.getString("username"),
                        rs.getString("password"),
                        rs.getString("email"),
                        rs.getString("role")
                );
            }
        } catch (SQLException e) {
            System.out.println("Login error: " + e.getMessage());
        }
        return null;
    }

    public boolean register(User user) {
        String sql = "INSERT INTO users(username, password, email, role) VALUES(?, ?, ?, ?)";

        try (Connection conn = Database.connect();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, user.getUsername());
            pstmt.setString(2, user.getPassword());
            pstmt.setString(3, user.getEmail());
            pstmt.setString(4, "user"); // Default role

            int affectedRows = pstmt.executeUpdate();
            return affectedRows > 0;

        } catch (SQLException e) {
            System.out.println(e.getMessage());
            return false;
        }
    }
    public boolean changePassword(int userId, String currentPassword, String newPassword) {
        String sql = "UPDATE users SET password = ? WHERE id = ? AND password = ?";

        try (Connection conn = Database.connect();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, newPassword);
            pstmt.setInt(2, userId);
            pstmt.setString(3, currentPassword);

            int affectedRows = pstmt.executeUpdate();
            return affectedRows > 0;

        } catch (SQLException e) {
            System.out.println("Password change error: " + e.getMessage());
            return false;
        }
    }
    // Forgot Password - Generate reset token
    public String generatePasswordResetToken(String email) {
        String checkEmailSql = "SELECT id FROM users WHERE email = ?";
        String insertTokenSql = "INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES (?, ?, ?)";

        try (Connection conn = Database.connect();
             PreparedStatement checkStmt = conn.prepareStatement(checkEmailSql)) {

            // Check if email exists
            checkStmt.setString(1, email);
            ResultSet rs = checkStmt.executeQuery();

            if (rs.next()) {
                int userId = rs.getInt("id");

                // Generate unique token
                String token = UUID.randomUUID().toString();

                // Set expiration time (24 hours from now)
                LocalDateTime expiresAt = LocalDateTime.now().plus(24, ChronoUnit.HOURS);

                // Insert token into database
                try (PreparedStatement insertStmt = conn.prepareStatement(insertTokenSql)) {
                    insertStmt.setInt(1, userId);
                    insertStmt.setString(2, token);
                    insertStmt.setString(3, expiresAt.toString());

                    int affectedRows = insertStmt.executeUpdate();
                    if (affectedRows > 0) {
                        return token;
                    }
                }
            }
        } catch (SQLException e) {
            System.out.println("Token generation error: " + e.getMessage());
        }
        return null;
    }

    // Validate reset token
    public boolean validateResetToken(String token) {
        String sql = "SELECT * FROM password_reset_tokens WHERE token = ? AND expires_at > datetime('now') AND used = 0";

        try (Connection conn = Database.connect();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, token);

            ResultSet rs = pstmt.executeQuery();
            return rs.next(); // Returns true if valid token exists

        } catch (SQLException e) {
            System.out.println("Token validation error: " + e.getMessage());
            return false;
        }
    }

    // Reset password using token
    public boolean resetPassword(String token, String newPassword) {
        String getUserIdSql = "SELECT user_id FROM password_reset_tokens WHERE token = ? AND expires_at > datetime('now') AND used = 0";
        String updatePasswordSql = "UPDATE users SET password = ? WHERE id = ?";
        String markTokenUsedSql = "UPDATE password_reset_tokens SET used = 1 WHERE token = ?";

        try (Connection conn = Database.connect()) {
            conn.setAutoCommit(false); // Start transaction

            try {
                // Get user ID from token
                int userId = -1;
                try (PreparedStatement getUserIdStmt = conn.prepareStatement(getUserIdSql)) {
                    getUserIdStmt.setString(1, token);
                    ResultSet rs = getUserIdStmt.executeQuery();

                    if (rs.next()) {
                        userId = rs.getInt("user_id");
                    } else {
                        conn.rollback();
                        return false;
                    }
                }

                // Update password
                try (PreparedStatement updatePasswordStmt = conn.prepareStatement(updatePasswordSql)) {
                    updatePasswordStmt.setString(1, newPassword);
                    updatePasswordStmt.setInt(2, userId);
                    int affectedRows = updatePasswordStmt.executeUpdate();

                    if (affectedRows > 0) {
                        // Mark token as used
                        try (PreparedStatement markTokenUsedStmt = conn.prepareStatement(markTokenUsedSql)) {
                            markTokenUsedStmt.setString(1, token);
                            markTokenUsedStmt.executeUpdate();
                        }

                        conn.commit();
                        return true;
                    } else {
                        conn.rollback();
                        return false;
                    }
                }

            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            System.out.println("Password reset error: " + e.getMessage());
            return false;
        }
    }

    // Clean up expired tokens (can be called periodically)
    public void cleanupExpiredTokens() {
        String sql = "DELETE FROM password_reset_tokens WHERE expires_at <= datetime('now') OR used = 1";

        try (Connection conn = Database.connect();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.executeUpdate();

        } catch (SQLException e) {
            System.out.println("Token cleanup error: " + e.getMessage());
        }
    }

    // Get user email by token (useful for sending emails)
    public String getUserEmailByToken(String token) {
        String sql = "SELECT u.email FROM users u " +
                "JOIN password_reset_tokens prt ON u.id = prt.user_id " +
                "WHERE prt.token = ? AND prt.expires_at > datetime('now') AND prt.used = 0";

        try (Connection conn = Database.connect();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, token);
            ResultSet rs = pstmt.executeQuery();

            if (rs.next()) {
                return rs.getString("email");
            }
        } catch (SQLException e) {
            System.out.println("Get user email error: " + e.getMessage());
        }
        return null;
    }
}