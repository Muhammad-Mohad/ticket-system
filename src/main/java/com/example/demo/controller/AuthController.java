package com.example.demo.controller;

import com.example.demo.model.User;
import com.example.demo.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

  private final AuthService authService = new AuthService();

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
}
