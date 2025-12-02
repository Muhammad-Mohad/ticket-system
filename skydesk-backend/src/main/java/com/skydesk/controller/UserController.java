package com.skydesk.controller;

import com.skydesk.model.User;
import com.skydesk.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

  private final UserRepository userRepository;

  public UserController(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  @GetMapping("/{id}")
  public ResponseEntity<?> getUser(@PathVariable String id) {
    try {
      UUID userId = UUID.fromString(id);
      Optional<User> userOpt = userRepository.findById(userId);
      if (userOpt.isPresent()) {
        return ResponseEntity.ok(userOpt.get());
      } else {
        return ResponseEntity.notFound().build();
      }
    } catch (IllegalArgumentException e) {
      return ResponseEntity.badRequest().body("Invalid User ID format");
    }
  }

  @PutMapping("/{id}")
  public ResponseEntity<?> updateUser(@PathVariable String id, @RequestBody User updatedUser) {
    try {
      UUID userId = UUID.fromString(id);
      Optional<User> userOpt = userRepository.findById(userId);
      if (userOpt.isPresent()) {
        User existingUser = userOpt.get();

        // Update fields if provided
        if (updatedUser.getFullName() != null) {
          existingUser.setFullName(updatedUser.getFullName());
        }
        if (updatedUser.getPhoneNumber() != null) {
          existingUser.setPhoneNumber(updatedUser.getPhoneNumber());
        }
        if (updatedUser.getEmail() != null) {
          existingUser.setEmail(updatedUser.getEmail());
        }
        if (updatedUser.getAddress() != null) {
          existingUser.setAddress(updatedUser.getAddress());
        }
        if (updatedUser.getCity() != null) {
          existingUser.setCity(updatedUser.getCity());
        }
        if (updatedUser.getCountry() != null) {
          existingUser.setCountry(updatedUser.getCountry());
        }
        if (updatedUser.getDateOfBirth() != null) {
          existingUser.setDateOfBirth(updatedUser.getDateOfBirth());
        }
        if (updatedUser.getGender() != null) {
          existingUser.setGender(updatedUser.getGender());
        }
        // Allow username updates
        if (updatedUser.getUsername() != null && !updatedUser.getUsername().trim().isEmpty()) {
          String newUsername = updatedUser.getUsername().trim();
          if (!newUsername.equals(existingUser.getUsername())) {
            if (userRepository.existsByUsername(newUsername)) {
              return ResponseEntity.badRequest().body("Username already taken");
            }
            existingUser.setUsername(newUsername);
          }
        }

        // Note: Role updates should be handled through admin endpoints

        userRepository.update(existingUser);
        return ResponseEntity.ok(existingUser);
      } else {
        return ResponseEntity.notFound().build();
      }
    } catch (IllegalArgumentException e) {
      return ResponseEntity.badRequest().body("Invalid User ID format");
    }
  }
}
