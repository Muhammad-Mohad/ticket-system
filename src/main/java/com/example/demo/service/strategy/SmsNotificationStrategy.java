package com.example.demo.service.strategy;

/**
 * SMS notification strategy
 * Demonstrates: Polymorphism, Strategy Pattern, Encapsulation
 */
public class SmsNotificationStrategy implements NotificationStrategy {

  @Override
  public boolean sendNotification(String recipient, String subject, String message) {
    if (!validateRecipient(recipient)) {
      return false;
    }

    if (!isChannelAvailable()) {
      return false;
    }

    // Combine subject and message for SMS
    String smsContent = subject + ": " + message;

    // Truncate if too long (SMS limit: 160 characters)
    if (smsContent.length() > 160) {
      smsContent = smsContent.substring(0, 157) + "...";
    }

    return simulateSmsSending(recipient, smsContent);
  }

  @Override
  public boolean validateRecipient(String recipient) {
    if (recipient == null || recipient.trim().isEmpty()) {
      return false;
    }

    // Validate phone number format (basic validation)
    String cleaned = recipient.replaceAll("[\\s\\-\\(\\)]", "");
    return cleaned.matches("^\\+?[1-9]\\d{9,14}$");
  }

  @Override
  public String getChannelName() {
    return "SMS";
  }

  @Override
  public boolean isChannelAvailable() {
    // Simulate checking SMS service availability
    return true;
  }

  /**
   * Simulate SMS sending
   * Demonstrates: Encapsulation
   */
  private boolean simulateSmsSending(String recipient, String message) {
    System.out.println("Sending SMS to: " + recipient);
    System.out.println("Message: " + message);

    // Simulate 97% success rate
    return Math.random() < 0.97;
  }
}
