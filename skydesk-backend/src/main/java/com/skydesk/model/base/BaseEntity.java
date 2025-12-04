package com.skydesk.model.base;

import java.time.LocalDateTime;
import java.util.UUID;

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

  public abstract boolean validate();

  public final void beforeSave() {
    this.updatedAt = LocalDateTime.now();
    if (!validate()) {
      throw new IllegalStateException("Entity validation failed");
    }
  }
}
