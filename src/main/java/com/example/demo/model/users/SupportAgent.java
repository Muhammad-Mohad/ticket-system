package com.example.demo.model.users;

import com.example.demo.model.base.Person;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/**
 * SupportAgent class representing a customer support agent
 * Demonstrates: Inheritance, Polymorphism, Encapsulation
 */
public class SupportAgent extends Person {
  private String username;
  private String password;
  private String specialization; // booking, technical, billing, general
  private int ticketsResolved;
  private double averageRating;
  private Set<String> supportedLanguages;

  public SupportAgent() {
    super();
    this.ticketsResolved = 0;
    this.averageRating = 0.0;
    this.supportedLanguages = new HashSet<>();
    this.specialization = "general";
  }

  public SupportAgent(UUID id) {
    super(id);
    this.ticketsResolved = 0;
    this.averageRating = 0.0;
    this.supportedLanguages = new HashSet<>();
    this.specialization = "general";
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

  public String getSpecialization() {
    return specialization;
  }

  public void setSpecialization(String specialization) {
    Set<String> validSpecializations = Set.of("booking", "technical", "billing", "general");
    if (!validSpecializations.contains(specialization)) {
      throw new IllegalArgumentException("Invalid specialization");
    }
    this.specialization = specialization;
  }

  public int getTicketsResolved() {
    return ticketsResolved;
  }

  public void setTicketsResolved(int ticketsResolved) {
    this.ticketsResolved = Math.max(0, ticketsResolved);
  }

  public double getAverageRating() {
    return averageRating;
  }

  public void setAverageRating(double averageRating) {
    this.averageRating = Math.max(0.0, Math.min(5.0, averageRating));
  }

  public Set<String> getSupportedLanguages() {
    return new HashSet<>(supportedLanguages);
  }

  public void addSupportedLanguage(String language) {
    this.supportedLanguages.add(language);
  }

  public void removeSupportedLanguage(String language) {
    this.supportedLanguages.remove(language);
  }

  /**
   * Polymorphic implementation of getRole
   * Demonstrates: Polymorphism
   */
  @Override
  public String getRole() {
    return "SUPPORT";
  }

  /**
   * Polymorphic implementation of hasPermission
   * Demonstrates: Polymorphism
   */
  @Override
  public boolean hasPermission(String permission) {
    Set<String> supportPermissions = Set.of(
        "VIEW_FLIGHTS",
        "VIEW_ALL_BOOKINGS",
        "CANCEL_BOOKING",
        "PROCESS_REFUNDS",
        "VIEW_CUSTOMER_DETAILS",
        "SEND_NOTIFICATIONS",
        "MANAGE_SUPPORT_TICKETS");
    return supportPermissions.contains(permission);
  }

  /**
   * Business logic: Increment tickets resolved
   * Demonstrates: Encapsulation
   */
  public void resolveTicket() {
    this.ticketsResolved++;
  }

  /**
   * Business logic: Update rating
   * Demonstrates: Encapsulation
   */
  public void updateRating(double newRating) {
    if (ticketsResolved == 0) {
      this.averageRating = newRating;
    } else {
      this.averageRating = ((averageRating * ticketsResolved) + newRating) / (ticketsResolved + 1);
    }
  }

  /**
   * Check if agent can handle a specific ticket type
   * Demonstrates: Encapsulation
   */
  public boolean canHandleTicket(String ticketType) {
    return specialization.equals("general") || specialization.equals(ticketType);
  }

  @Override
  public boolean validate() {
    return super.validate() &&
        username != null && username.length() >= 3 &&
        password != null && password.length() >= 6 &&
        specialization != null;
  }
}
