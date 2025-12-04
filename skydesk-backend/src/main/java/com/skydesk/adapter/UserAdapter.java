package com.skydesk.adapter;

import com.skydesk.factory.UserFactory;
import com.skydesk.model.User;
import com.skydesk.model.base.Person;
import com.skydesk.model.users.Admin;
import com.skydesk.model.users.Customer;
import com.skydesk.model.users.SupportAgent;

public class UserAdapter {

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
    person.setPhoneNumber(user.getPhoneNumber());
    person.setAddress(user.getAddress());
    person.setCity(user.getCity());
    person.setCountry(user.getCountry());
    person.setDateOfBirth(user.getDateOfBirth());
    person.setGender(user.getGender());

    return person;
  }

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

  private static String normalizeRole(String role) {
    if (role == null || role.trim().isEmpty()) {
      return "CUSTOMER";
    }

    role = role.toUpperCase();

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

  public static boolean hasPermission(User user, String permission) {
    Person person = toPersonModel(user);
    return person != null && person.hasPermission(permission);
  }

  public static boolean validateUser(User user) {
    Person person = toPersonModel(user);
    return person != null && person.validate();
  }
}
