package com.example.demo.model.base;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Abstract base class for all entities
 * Demonstrates: Abstraction, Encapsulation
 */
public abstract class BaseEntity {
  private UUID id;
  private LocalDateTime createdAt;
  private LocalDateTime updatedAt;

  public BaseEntity() {
    this.id = UUID.randomUUID();
    this.createdAt = LocalDateTime.now();
    this.updatedAt = LocalDateTime.now();
  }

  public BaseEntity(UUID id) {
    this.id = id;
    this.createdAt = LocalDateTime.now();
    this.updatedAt = LocalDateTime.now();
  }

  // Getters and Setters with encapsulation
  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public LocalDateTime getCreatedAt() {
    return createdAt;
  }

  public void setCreatedAt(LocalDateTime createdAt) {
    this.createdAt = createdAt;
  }

  public LocalDateTime getUpdatedAt() {
    return updatedAt;
  }

  public void setUpdatedAt(LocalDateTime updatedAt) {
    this.updatedAt = updatedAt;
  }

  /**
   * Abstract method to be implemented by subclasses
   * Demonstrates: Abstraction
   */
  public abstract boolean validate();

  /**
   * Template method for entity lifecycle
   * Demonstrates: Template Method Pattern
   */
  public final void beforeSave() {
    this.updatedAt = LocalDateTime.now();
    if (!validate()) {
      throw new IllegalStateException("Entity validation failed");
    }
  }
}
