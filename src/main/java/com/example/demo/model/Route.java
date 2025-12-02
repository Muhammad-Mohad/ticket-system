package com.example.demo.model;

import java.time.LocalDateTime;
import java.util.UUID;

public class Route {
  private UUID id;
  private String origin;
  private String destination;
  private Integer distanceKm;
  private Integer estimatedDurationMinutes;
  private Boolean isActive;
  private UUID createdBy;
  private LocalDateTime createdAt;
  private LocalDateTime updatedAt;

  public Route() {
  }

  public Route(UUID id, String origin, String destination, Integer distanceKm,
      Integer estimatedDurationMinutes, Boolean isActive) {
    this.id = id;
    this.origin = origin;
    this.destination = destination;
    this.distanceKm = distanceKm;
    this.estimatedDurationMinutes = estimatedDurationMinutes;
    this.isActive = isActive;
  }

  // Getters and Setters
  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public String getOrigin() {
    return origin;
  }

  public void setOrigin(String origin) {
    this.origin = origin;
  }

  public String getDestination() {
    return destination;
  }

  public void setDestination(String destination) {
    this.destination = destination;
  }

  public Integer getDistanceKm() {
    return distanceKm;
  }

  public void setDistanceKm(Integer distanceKm) {
    this.distanceKm = distanceKm;
  }

  public Integer getEstimatedDurationMinutes() {
    return estimatedDurationMinutes;
  }

  public void setEstimatedDurationMinutes(Integer estimatedDurationMinutes) {
    this.estimatedDurationMinutes = estimatedDurationMinutes;
  }

  public Boolean getIsActive() {
    return isActive;
  }

  public void setIsActive(Boolean isActive) {
    this.isActive = isActive;
  }

  public UUID getCreatedBy() {
    return createdBy;
  }

  public void setCreatedBy(UUID createdBy) {
    this.createdBy = createdBy;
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
}
