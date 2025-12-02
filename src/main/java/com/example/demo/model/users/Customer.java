package com.example.demo.model.users;

import com.example.demo.model.base.Person;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/**
 * Customer class representing a regular user
 * Demonstrates: Inheritance, Polymorphism, Encapsulation
 */
public class Customer extends Person {
  private String username;
  private String password;
  private int loyaltyPoints;
  private String membershipTier; // bronze, silver, gold, platinum
  private Set<String> preferences;

  public Customer() {
    super();
    this.loyaltyPoints = 0;
    this.membershipTier = "bronze";
    this.preferences = new HashSet<>();
  }

  public Customer(UUID id) {
    super(id);
    this.loyaltyPoints = 0;
    this.membershipTier = "bronze";
    this.preferences = new HashSet<>();
  }

  // Getters and Setters
  public String getUsername() {
    return username;
  }

  public void setUsername(String username) {
    if (username == null || username.length() < 3) {
      throw new IllegalArgumentException("Username must be at least 3 characters");
    }
    this.username = username;
  }

  public String getPassword() {
    return password;
  }

  public void setPassword(String password) {
    if (password == null || password.length() < 6) {
      throw new IllegalArgumentException("Password must be at least 6 characters");
    }
    this.password = password;
  }

  public int getLoyaltyPoints() {
    return loyaltyPoints;
  }

  public void setLoyaltyPoints(int loyaltyPoints) {
    this.loyaltyPoints = Math.max(0, loyaltyPoints);
  }

  public String getMembershipTier() {
    return membershipTier;
  }

  public void setMembershipTier(String membershipTier) {
    this.membershipTier = membershipTier;
  }

  public Set<String> getPreferences() {
    return new HashSet<>(preferences); // Return copy for encapsulation
  }

  public void addPreference(String preference) {
    this.preferences.add(preference);
  }

  public void removePreference(String preference) {
    this.preferences.remove(preference);
  }

  /**
   * Polymorphic implementation of getRole
   * Demonstrates: Polymorphism
   */
  @Override
  public String getRole() {
    return "CUSTOMER";
  }

  /**
   * Polymorphic implementation of hasPermission
   * Demonstrates: Polymorphism
   */
  @Override
  public boolean hasPermission(String permission) {
    Set<String> customerPermissions = Set.of(
        "VIEW_FLIGHTS",
        "BOOK_FLIGHT",
        "CANCEL_BOOKING",
        "VIEW_OWN_BOOKINGS",
        "UPDATE_PROFILE");
    return customerPermissions.contains(permission);
  }

  /**
   * Business logic: Add loyalty points
   * Demonstrates: Encapsulation
   */
  public void addLoyaltyPoints(int points) {
    this.loyaltyPoints += points;
    updateMembershipTier();
  }

  /**
   * Business logic: Update membership tier based on points
   * Demonstrates: Encapsulation
   */
  private void updateMembershipTier() {
    if (loyaltyPoints >= 10000) {
      this.membershipTier = "platinum";
    } else if (loyaltyPoints >= 5000) {
      this.membershipTier = "gold";
    } else if (loyaltyPoints >= 2000) {
      this.membershipTier = "silver";
    } else {
      this.membershipTier = "bronze";
    }
  }

  @Override
  public boolean validate() {
    return super.validate() &&
        username != null && username.length() >= 3 &&
        password != null && password.length() >= 6;
  }
}
