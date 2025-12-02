package com.example.demo.model.base;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Abstract base class for all person-related entities
 * Demonstrates: Abstraction, Inheritance, Encapsulation
 */
public abstract class Person extends BaseEntity {
  private String fullName;
  private String email;
  private String phoneNumber;
  private String address;
  private String city;
  private String country;
  private LocalDate dateOfBirth;
  private String gender;

  public Person() {
    super();
  }

  public Person(UUID id) {
    super(id);
  }

  // Getters and Setters with validation (Encapsulation)
  public String getFullName() {
    return fullName;
  }

  public void setFullName(String fullName) {
    if (fullName == null || fullName.trim().isEmpty()) {
      throw new IllegalArgumentException("Full name cannot be empty");
    }
    this.fullName = fullName;
  }

  public String getEmail() {
    return email;
  }

  public void setEmail(String email) {
    if (email == null || !email.matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
      throw new IllegalArgumentException("Invalid email format");
    }
    this.email = email;
  }

  public String getPhoneNumber() {
    return phoneNumber;
  }

  public void setPhoneNumber(String phoneNumber) {
    this.phoneNumber = phoneNumber;
  }

  public String getAddress() {
    return address;
  }

  public void setAddress(String address) {
    this.address = address;
  }

  public String getCity() {
    return city;
  }

  public void setCity(String city) {
    this.city = city;
  }

  public String getCountry() {
    return country;
  }

  public void setCountry(String country) {
    this.country = country;
  }

  public LocalDate getDateOfBirth() {
    return dateOfBirth;
  }

  public void setDateOfBirth(LocalDate dateOfBirth) {
    this.dateOfBirth = dateOfBirth;
  }

  public String getGender() {
    return gender;
  }

  public void setGender(String gender) {
    this.gender = gender;
  }

  /**
   * Abstract method for role-specific behavior
   * Demonstrates: Abstraction, Polymorphism
   */
  public abstract String getRole();

  /**
   * Abstract method for permission checking
   * Demonstrates: Abstraction, Polymorphism
   */
  public abstract boolean hasPermission(String permission);

  @Override
  public boolean validate() {
    return fullName != null && !fullName.trim().isEmpty() &&
        email != null && email.matches("^[A-Za-z0-9+_.-]+@(.+)$");
  }
}
