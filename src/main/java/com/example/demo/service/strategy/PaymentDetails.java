package com.example.demo.service.strategy;

import java.util.HashMap;
import java.util.Map;

/**
 * Payment details container
 * Demonstrates: Encapsulation
 */
public class PaymentDetails {
  private final Map<String, String> details;

  public PaymentDetails() {
    this.details = new HashMap<>();
  }

  public void addDetail(String key, String value) {
    this.details.put(key, value);
  }

  public String getDetail(String key) {
    return this.details.get(key);
  }

  public boolean hasDetail(String key) {
    return this.details.containsKey(key);
  }

  public Map<String, String> getAllDetails() {
    return new HashMap<>(details); // Return copy for encapsulation
  }
}
