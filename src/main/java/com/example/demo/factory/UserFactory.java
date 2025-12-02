package com.example.demo.factory;

import com.example.demo.model.base.Person;
import com.example.demo.model.users.Admin;
import com.example.demo.model.users.Customer;
import com.example.demo.model.users.SupportAgent;

import java.util.UUID;

/**
 * Factory class for creating user objects
 * Demonstrates: Factory Pattern, Polymorphism, Encapsulation
 */
public class UserFactory {

  /**
   * Create user based on role
   * Demonstrates: Factory Pattern, Polymorphism
   * 
   * @param role     User role (CUSTOMER, ADMIN, SUPPORT)
   * @param username Username
   * @param password Password
   * @param email    Email address
   * @param fullName Full name
   * @return Person object (polymorphic return type)
   */
  public static Person createUser(String role, String username, String password,
      String email, String fullName) {
    return createUser(null, role, username, password, email, fullName);
  }

  /**
   * Create user with specific ID
   * Demonstrates: Factory Pattern, Polymorphism
   */
  public static Person createUser(UUID id, String role, String username, String password,
      String email, String fullName) {
    Person user;

    switch (role.toUpperCase()) {
      case "CUSTOMER":
        user = id != null ? new Customer(id) : new Customer();
        break;

      case "ADMIN":
        user = id != null ? new Admin(id) : new Admin();
        break;

      case "SUPPORT":
        user = id != null ? new SupportAgent(id) : new SupportAgent();
        break;

      default:
        throw new IllegalArgumentException("Invalid role: " + role);
    }

    // Set common properties
    user.setFullName(fullName);
    user.setEmail(email);

    // Set role-specific properties using polymorphism
    if (user instanceof Customer) {
      Customer customer = (Customer) user;
      customer.setUsername(username);
      customer.setPassword(password);
    } else if (user instanceof Admin) {
      Admin admin = (Admin) user;
      admin.setUsername(username);
      admin.setPassword(password);
    } else if (user instanceof SupportAgent) {
      SupportAgent agent = (SupportAgent) user;
      agent.setUsername(username);
      agent.setPassword(password);
    }

    return user;
  }

  /**
   * Create customer with additional properties
   * Demonstrates: Factory Pattern, Encapsulation
   */
  public static Customer createCustomer(String username, String password, String email,
      String fullName, String phoneNumber) {
    Customer customer = new Customer();
    customer.setUsername(username);
    customer.setPassword(password);
    customer.setEmail(email);
    customer.setFullName(fullName);
    customer.setPhoneNumber(phoneNumber);
    return customer;
  }

  /**
   * Create admin with access level
   * Demonstrates: Factory Pattern, Encapsulation
   */
  public static Admin createAdmin(String username, String password, String email,
      String fullName, String department, int accessLevel) {
    Admin admin = new Admin();
    admin.setUsername(username);
    admin.setPassword(password);
    admin.setEmail(email);
    admin.setFullName(fullName);
    admin.setDepartment(department);
    admin.setAccessLevel(accessLevel);
    return admin;
  }

  /**
   * Create support agent with specialization
   * Demonstrates: Factory Pattern, Encapsulation
   */
  public static SupportAgent createSupportAgent(String username, String password, String email,
      String fullName, String specialization) {
    SupportAgent agent = new SupportAgent();
    agent.setUsername(username);
    agent.setPassword(password);
    agent.setEmail(email);
    agent.setFullName(fullName);
    agent.setSpecialization(specialization);
    return agent;
  }

  /**
   * Validate user creation parameters
   * Demonstrates: Encapsulation
   */
  private static boolean validateUserParameters(String username, String password,
      String email, String fullName) {
    return username != null && !username.trim().isEmpty() &&
        password != null && password.length() >= 6 &&
        email != null && email.matches("^[A-Za-z0-9+_.-]+@(.+)$") &&
        fullName != null && !fullName.trim().isEmpty();
  }
}
