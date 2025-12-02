package com.example.demo.adapter;

import com.example.demo.factory.UserFactory;
import com.example.demo.model.User;
import com.example.demo.model.base.Person;
import com.example.demo.model.users.Admin;
import com.example.demo.model.users.Customer;
import com.example.demo.model.users.SupportAgent;

/**
 * Adapter class to convert between old User model and new Person hierarchy
 * Demonstrates: Adapter Pattern, Polymorphism, Encapsulation
 */
public class UserAdapter {

  /**
   * Convert old User model to new Person hierarchy
   * Demonstrates: Adapter Pattern, Polymorphism
   */
  public static Person toPersonModel(User user) {
    if (user == null) {
      return null;
    }

    String role = normalizeRole(user.getRole());
    Person person = UserFactory.createUser(
        user.getId(),
        role,
        user.getUsername(),
        user.getPassword(),
        user.getEmail(),
        user.getFullName());

    // Set additional common properties
    person.setPhoneNumber(user.getPhoneNumber());
    person.setAddress(user.getAddress());
    person.setCity(user.getCity());
    person.setCountry(user.getCountry());
    person.setDateOfBirth(user.getDateOfBirth());
    person.setGender(user.getGender());

    return person;
  }

  /**
   * Convert Person hierarchy back to old User model
   * Demonstrates: Adapter Pattern, Polymorphism
   */
  public static User toUserModel(Person person) {
    if (person == null) {
      return null;
    }

    User user = new User();
    user.setId(person.getId());
    user.setEmail(person.getEmail());
    user.setFullName(person.getFullName());
    user.setPhoneNumber(person.getPhoneNumber());
    user.setAddress(person.getAddress());
    user.setCity(person.getCity());
    user.setCountry(person.getCountry());
    user.setDateOfBirth(person.getDateOfBirth());
    user.setGender(person.getGender());
    user.setRole(person.getRole().toLowerCase());

    // Extract role-specific properties using polymorphism
    if (person instanceof Customer) {
      Customer customer = (Customer) person;
      user.setUsername(customer.getUsername());
      user.setPassword(customer.getPassword());
    } else if (person instanceof Admin) {
      Admin admin = (Admin) person;
      user.setUsername(admin.getUsername());
      user.setPassword(admin.getPassword());
    } else if (person instanceof SupportAgent) {
      SupportAgent agent = (SupportAgent) person;
      user.setUsername(agent.getUsername());
      user.setPassword(agent.getPassword());
    }

    return user;
  }

  /**
   * Normalize role string to standard format
   * Demonstrates: Encapsulation
   */
  private static String normalizeRole(String role) {
    if (role == null || role.trim().isEmpty()) {
      return "CUSTOMER";
    }

    role = role.toUpperCase();

    // Map various role names to standard ones
    switch (role) {
      case "USER":
      case "CUSTOMER":
        return "CUSTOMER";
      case "ADMIN":
      case "ADMINISTRATOR":
        return "ADMIN";
      case "SUPPORT":
      case "SUPPORT_AGENT":
      case "AGENT":
        return "SUPPORT";
      default:
        return "CUSTOMER";
    }
  }

  /**
   * Check if user has specific permission
   * Demonstrates: Polymorphism
   */
  public static boolean hasPermission(User user, String permission) {
    Person person = toPersonModel(user);
    return person != null && person.hasPermission(permission);
  }

  /**
   * Validate user data
   * Demonstrates: Polymorphism
   */
  public static boolean validateUser(User user) {
    Person person = toPersonModel(user);
    return person != null && person.validate();
  }
}
