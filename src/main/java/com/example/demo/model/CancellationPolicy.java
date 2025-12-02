package com.example.demo.model;

import java.time.LocalDateTime;
import java.util.UUID;

public class CancellationPolicy {
  private UUID id;
  private String policyName;
  private String description;
  private Integer hoursBeforeDeparture;
  private Double refundPercentage;
  private Double cancellationFee;
  private Boolean isActive;
  private UUID createdBy;
  private LocalDateTime createdAt;
  private LocalDateTime updatedAt;

  public CancellationPolicy() {
  }

  // Getters and Setters
  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public String getPolicyName() {
    return policyName;
  }

  public void setPolicyName(String policyName) {
    this.policyName = policyName;
  }

  public String getDescription() {
    return description;
  }

  public void setDescription(String description) {
    this.description = description;
  }

  public Integer getHoursBeforeDeparture() {
    return hoursBeforeDeparture;
  }

  public void setHoursBeforeDeparture(Integer hoursBeforeDeparture) {
    this.hoursBeforeDeparture = hoursBeforeDeparture;
  }

  public Double getRefundPercentage() {
    return refundPercentage;
  }

  public void setRefundPercentage(Double refundPercentage) {
    this.refundPercentage = refundPercentage;
  }

  public Double getCancellationFee() {
    return cancellationFee;
  }

  public void setCancellationFee(Double cancellationFee) {
    this.cancellationFee = cancellationFee;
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
