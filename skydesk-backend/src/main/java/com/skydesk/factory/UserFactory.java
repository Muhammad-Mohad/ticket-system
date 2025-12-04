package com.skydesk.factory;

import com.skydesk.model.base.Person;
import com.skydesk.model.users.Admin;
import com.skydesk.model.users.Customer;
import com.skydesk.model.users.SupportAgent;

import java.util.UUID;

public class UserFactory {
  public static Person createUser(String role, String username, String password,
      String email, String fullName) {
    return createUser(null, role, username, password, email, fullName);
  }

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

    user.setFullName(fullName);
    user.setEmail(email);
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

  private static boolean validateUserParameters(String username, String password,
      String email, String fullName) {
    return username != null && !username.trim().isEmpty() &&
        password != null && password.length() >= 6 &&
        email != null && email.matches("^[A-Za-z0-9+_.-]+@(.+)$") &&
        fullName != null && !fullName.trim().isEmpty();
  }
}
