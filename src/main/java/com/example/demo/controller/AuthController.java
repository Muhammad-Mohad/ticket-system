package com.example.demo.controller;

import com.example.demo.model.User;
import com.example.demo.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> payload) {
        String username = payload.get("username");
        String password = payload.get("password");

        if (username == null || password == null) {
            return ResponseEntity.badRequest().body("Username and password are required");
        }

        User user = authService.login(username, password);
        if (user != null) {
            return ResponseEntity.ok(user);
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody User user) {
        if (authService.register(user)) {
            return ResponseEntity.ok("User registered successfully");
        } else {
            return ResponseEntity.badRequest().body("Registration failed");
        }
    }

    @PostMapping("/change-password-by-id")
    public ResponseEntity<?> changePasswordById(@RequestBody Map<String, Object> request) {
        String userIdStr = (String) request.get("userId");
        String currentPassword = (String) request.get("currentPassword");
        String newPassword = (String) request.get("newPassword");

        if (userIdStr == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "User ID is required"));
        }

        try {
            UUID userId = UUID.fromString(userIdStr);
            boolean success = authService.changePassword(userId, currentPassword, newPassword);

            if (success) {
                return ResponseEntity.ok().body(Map.of("message", "Password changed successfully"));
            } else {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Current password is incorrect or user not found"));
            }
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid User ID format"));
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");

        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email is required");
        }

        String token = authService.generatePasswordResetToken(email);
        if (token != null) {
            return ResponseEntity.ok().body(Map.of(
                    "message", "Password reset instructions sent to your email",
                    "token", token));
        } else {
            return ResponseEntity.badRequest().body("Error generating reset token or email not found");
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> payload) {
        String token = payload.get("token");
        String newPassword = payload.get("newPassword");

        if (token == null || newPassword == null) {
            return ResponseEntity.badRequest().body("Token and new password are required");
        }

        if (newPassword.length() < 6) {
            return ResponseEntity.badRequest().body("Password must be at least 6 characters long");
        }

        boolean success = authService.resetPassword(token, newPassword);
        if (success) {
            return ResponseEntity.ok().body(Map.of("message", "Password reset successfully"));
        } else {
            return ResponseEntity.badRequest().body("Invalid or expired reset token");
        }
    }

    @PostMapping("/validate-reset-token")
    public ResponseEntity<?> validateResetToken(@RequestBody Map<String, String> payload) {
        String token = payload.get("token");

        if (token == null) {
            return ResponseEntity.badRequest().body("Token is required");
        }

        boolean isValid = authService.validateResetToken(token);
        if (isValid) {
            return ResponseEntity.ok().body(Map.of("valid", true, "message", "Token is valid"));
        } else {
            return ResponseEntity.ok().body(Map.of("valid", false, "message", "Invalid or expired token"));
        }
    }
}