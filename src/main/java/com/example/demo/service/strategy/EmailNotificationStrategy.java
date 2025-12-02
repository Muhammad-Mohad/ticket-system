package com.example.demo.service.strategy;

/**
 * Email notification strategy
 * Demonstrates: Polymorphism, Strategy Pattern, Encapsulation
 */
public class EmailNotificationStrategy implements NotificationStrategy {

  @Override
  public boolean sendNotification(String recipient, String subject, String message) {
    if (!validateRecipient(recipient)) {
      return false;
    }

    if (!isChannelAvailable()) {
      return false;
    }

    // Simulate email sending
    return simulateEmailSending(recipient, subject, message);
  }

  @Override
  public boolean validateRecipient(String recipient) {
    if (recipient == null || recipient.trim().isEmpty()) {
      return false;
    }

    // Validate email format
    return recipient.matches("^[A-Za-z0-9+_.-]+@(.+)$");
  }

  @Override
  public String getChannelName() {
    return "EMAIL";
  }

  @Override
  public boolean isChannelAvailable() {
    // Simulate checking email service availability
    return true;
  }

  /**
   * Simulate email sending
   * Demonstrates: Encapsulation
   */
  private boolean simulateEmailSending(String recipient, String subject, String message) {
    System.out.println("Sending email to: " + recipient);
    System.out.println("Subject: " + subject);
    System.out.println("Message: " + message);

    // Simulate 99% success rate
    return Math.random() < 0.99;
  }
}
