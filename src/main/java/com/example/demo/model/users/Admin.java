package com.example.demo.model.users;

import com.example.demo.model.base.Person;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/**
 * Admin class representing an administrator
 * Demonstrates: Inheritance, Polymorphism, Encapsulation
 */
public class Admin extends Person {
  private String username;
  private String password;
  private String department;
  private int accessLevel; // 1-5, higher = more access
  private Set<String> managedRoutes;

  public Admin() {
    super();
    this.accessLevel = 1;
    this.managedRoutes = new HashSet<>();
  }

  public Admin(UUID id) {
    super(id);
    this.accessLevel = 1;
    this.managedRoutes = new HashSet<>();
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
    if (password == null || password.length() < 8) {
      throw new IllegalArgumentException("Admin password must be at least 8 characters");
    }
    this.password = password;
  }

  public String getDepartment() {
    return department;
  }

  public void setDepartment(String department) {
    this.department = department;
  }

  public int getAccessLevel() {
    return accessLevel;
  }

  public void setAccessLevel(int accessLevel) {
    if (accessLevel < 1 || accessLevel > 5) {
      throw new IllegalArgumentException("Access level must be between 1 and 5");
    }
    this.accessLevel = accessLevel;
  }

  public Set<String> getManagedRoutes() {
    return new HashSet<>(managedRoutes);
  }

  public void addManagedRoute(String route) {
    this.managedRoutes.add(route);
  }

  public void removeManagedRoute(String route) {
    this.managedRoutes.remove(route);
  }

  /**
   * Polymorphic implementation of getRole
   * Demonstrates: Polymorphism
   */
  @Override
  public String getRole() {
    return "ADMIN";
  }

  /**
   * Polymorphic implementation of hasPermission
   * Demonstrates: Polymorphism
   */
  @Override
  public boolean hasPermission(String permission) {
    // Admins have all customer permissions plus admin-specific ones
    Set<String> adminPermissions = Set.of(
        "VIEW_FLIGHTS", "BOOK_FLIGHT", "CANCEL_BOOKING", "VIEW_OWN_BOOKINGS", "UPDATE_PROFILE",
        "MANAGE_FLIGHTS", "MANAGE_ROUTES", "MANAGE_USERS", "VIEW_REPORTS",
        "MANAGE_DISCOUNTS", "MANAGE_POLICIES", "BLOCK_SEATS", "PROCESS_REFUNDS");

    // Higher access level = more permissions
    if (accessLevel >= 5) {
      return true; // Super admin has all permissions
    } else if (accessLevel >= 3) {
      return adminPermissions.contains(permission);
    } else {
      // Limited admin permissions
      Set<String> limitedPermissions = Set.of(
          "VIEW_FLIGHTS", "MANAGE_FLIGHTS", "VIEW_REPORTS");
      return limitedPermissions.contains(permission);
    }
  }

  /**
   * Check if admin can manage a specific route
   * Demonstrates: Encapsulation
   */
  public boolean canManageRoute(String route) {
    return accessLevel >= 5 || managedRoutes.contains(route);
  }

  @Override
  public boolean validate() {
    return super.validate() &&
        username != null && username.length() >= 3 &&
        password != null && password.length() >= 8 &&
        accessLevel >= 1 && accessLevel <= 5;
  }
}
