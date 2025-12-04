package com.skydesk.service.strategy;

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

    return recipient.matches("^[A-Za-z0-9+_.-]+@(.+)$");
  }

  @Override
  public String getChannelName() {
    return "EMAIL";
  }

  @Override
  public boolean isChannelAvailable() {
    return true;
  }

  private boolean simulateEmailSending(String recipient, String subject, String message) {
    System.out.println("Sending email to: " + recipient);
    System.out.println("Subject: " + subject);
    System.out.println("Message: " + message);
    return Math.random() < 0.99;
  }
}
