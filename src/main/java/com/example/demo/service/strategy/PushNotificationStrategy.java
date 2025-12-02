package com.example.demo.service.strategy;

/**
 * Push notification strategy
 * Demonstrates: Polymorphism, Strategy Pattern, Encapsulation
 */
public class PushNotificationStrategy implements NotificationStrategy {

  @Override
  public boolean sendNotification(String recipient, String subject, String message) {
    if (!validateRecipient(recipient)) {
      return false;
    }

    if (!isChannelAvailable()) {
      return false;
    }

    return simulatePushNotification(recipient, subject, message);
  }

  @Override
  public boolean validateRecipient(String recipient) {
    if (recipient == null || recipient.trim().isEmpty()) {
      return false;
    }

    // Validate device token format (simplified)
    return recipient.length() >= 32;
  }

  @Override
  public String getChannelName() {
    return "PUSH";
  }

  @Override
  public boolean isChannelAvailable() {
    // Simulate checking push notification service availability
    return true;
  }

  /**
   * Simulate push notification sending
   * Demonstrates: Encapsulation
   */
  private boolean simulatePushNotification(String deviceToken, String title, String body) {
    System.out.println("Sending push notification to device: " + deviceToken.substring(0, 8) + "...");
    System.out.println("Title: " + title);
    System.out.println("Body: " + body);

    // Simulate 95% success rate
    return Math.random() < 0.95;
  }
}
