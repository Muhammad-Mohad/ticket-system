package com.example.demo.service;

import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final JdbcTemplate jdbcTemplate;

    public AuthService(UserRepository userRepository, JdbcTemplate jdbcTemplate) {
        this.userRepository = userRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    public User login(String usernameOrEmail, String password) {
        Optional<User> userOpt = userRepository.findByUsername(usernameOrEmail);
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByEmail(usernameOrEmail);
        }

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getPassword().equals(password)) {
                return user;
            }
        }
        return null;
    }

    public boolean register(User user) {
        if (userRepository.existsByUsername(user.getUsername()) || userRepository.existsByEmail(user.getEmail())) {
            return false;
        }
        user.setRole("user"); // Default role
        userRepository.save(user);
        return true;
    }

    public boolean changePassword(UUID userId, String currentPassword, String newPassword) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getPassword().equals(currentPassword)) {
                user.setPassword(newPassword);
                userRepository.update(user);
                return true;
            }
        }
        return false;
    }

    // Forgot Password - Generate reset token
    @Transactional
    public String generatePasswordResetToken(String email) {
        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            String token = UUID.randomUUID().toString();
            LocalDateTime expiresAt = LocalDateTime.now().plus(24, ChronoUnit.HOURS);

            String sql = "INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES (?::uuid, ?, ?)";
            jdbcTemplate.update(sql, user.getId().toString(), token, expiresAt);

            return token;
        }
        return null;
    }

    // Validate reset token
    public boolean validateResetToken(String token) {
        String sql = "SELECT COUNT(*) FROM password_reset_tokens WHERE token = ? AND expires_at > NOW() AND used = false";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, token);
        return count != null && count > 0;
    }

    // Reset password using token
    @Transactional
    public boolean resetPassword(String token, String newPassword) {
        String getUserIdSql = "SELECT user_id FROM password_reset_tokens WHERE token = ? AND expires_at > NOW() AND used = false";

        try {
            String userIdStr = jdbcTemplate.queryForObject(getUserIdSql, String.class, token);
            if (userIdStr != null) {
                UUID userId = UUID.fromString(userIdStr);

                // Update password
                Optional<User> userOpt = userRepository.findById(userId);
                if (userOpt.isPresent()) {
                    User user = userOpt.get();
                    user.setPassword(newPassword);
                    userRepository.update(user);

                    // Mark token as used
                    String markTokenUsedSql = "UPDATE password_reset_tokens SET used = true WHERE token = ?";
                    jdbcTemplate.update(markTokenUsedSql, token);

                    return true;
                }
            }
        } catch (Exception e) {
            System.out.println("Password reset error: " + e.getMessage());
        }
        return false;
    }

    // Clean up expired tokens
    public void cleanupExpiredTokens() {
        String sql = "DELETE FROM password_reset_tokens WHERE expires_at <= NOW() OR used = true";
        jdbcTemplate.update(sql);
    }

    // Get user email by token
    public String getUserEmailByToken(String token) {
        String sql = "SELECT u.email FROM users u " +
                "JOIN password_reset_tokens prt ON u.id = prt.user_id " +
                "WHERE prt.token = ? AND prt.expires_at > NOW() AND prt.used = false";

        try {
            return jdbcTemplate.queryForObject(sql, String.class, token);
        } catch (Exception e) {
            return null;
        }
    }
}