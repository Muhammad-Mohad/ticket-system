package com.skydesk.service.base;

import org.springframework.jdbc.core.JdbcTemplate;
import java.util.UUID;

public abstract class BaseService<T> {

  protected final JdbcTemplate jdbcTemplate;

  public BaseService(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  protected final boolean validateAndProcess(T entity, Runnable processAction) {
    if (!validateEntity(entity)) {
      throw new IllegalArgumentException("Entity validation failed");
    }

    beforeProcess(entity);
    processAction.run();
    afterProcess(entity);

    return true;
  }

  protected abstract boolean validateEntity(T entity);

  protected void beforeProcess(T entity) {
    logOperation("Processing entity: " + entity.getClass().getSimpleName());
  }

  protected void afterProcess(T entity) {
    logOperation("Completed processing entity: " + entity.getClass().getSimpleName());
  }

  protected void logOperation(String message) {
    System.out.println("[" + this.getClass().getSimpleName() + "] " + message);
  }

  protected void handleError(String operation, Exception e) {
    String errorMessage = String.format("Error in %s: %s - %s",
        operation, e.getClass().getSimpleName(), e.getMessage());
    logOperation(errorMessage);
  }

  protected boolean isValidUUID(UUID id) {
    return id != null;
  }

  protected boolean isValidString(String value) {
    return value != null && !value.trim().isEmpty();
  }

  protected abstract String getEntityName();
}
