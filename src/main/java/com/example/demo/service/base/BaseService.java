package com.example.demo.service.base;

import org.springframework.jdbc.core.JdbcTemplate;
import java.util.UUID;

/**
 * Abstract base service class
 * Demonstrates: Abstraction, Template Method Pattern, Encapsulation
 */
public abstract class BaseService<T> {

  protected final JdbcTemplate jdbcTemplate;

  public BaseService(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  /**
   * Template method for entity validation
   * Demonstrates: Template Method Pattern
   */
  protected final boolean validateAndProcess(T entity, Runnable processAction) {
    if (!validateEntity(entity)) {
      throw new IllegalArgumentException("Entity validation failed");
    }

    beforeProcess(entity);
    processAction.run();
    afterProcess(entity);

    return true;
  }

  /**
   * Abstract method for entity validation
   * Demonstrates: Abstraction
   */
  protected abstract boolean validateEntity(T entity);

  /**
   * Hook method called before processing
   * Demonstrates: Template Method Pattern
   */
  protected void beforeProcess(T entity) {
    // Default implementation - can be overridden
    logOperation("Processing entity: " + entity.getClass().getSimpleName());
  }

  /**
   * Hook method called after processing
   * Demonstrates: Template Method Pattern
   */
  protected void afterProcess(T entity) {
    // Default implementation - can be overridden
    logOperation("Completed processing entity: " + entity.getClass().getSimpleName());
  }

  /**
   * Common logging method
   * Demonstrates: Encapsulation
   */
  protected void logOperation(String message) {
    System.out.println("[" + this.getClass().getSimpleName() + "] " + message);
  }

  /**
   * Common error handling
   * Demonstrates: Encapsulation
   */
  protected void handleError(String operation, Exception e) {
    String errorMessage = String.format("Error in %s: %s - %s",
        operation, e.getClass().getSimpleName(), e.getMessage());
    logOperation(errorMessage);
  }

  /**
   * Validate UUID
   * Demonstrates: Encapsulation
   */
  protected boolean isValidUUID(UUID id) {
    return id != null;
  }

  /**
   * Validate string is not empty
   * Demonstrates: Encapsulation
   */
  protected boolean isValidString(String value) {
    return value != null && !value.trim().isEmpty();
  }

  /**
   * Abstract method to get entity name for logging
   * Demonstrates: Abstraction
   */
  protected abstract String getEntityName();
}
