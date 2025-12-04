package com.skydesk.service.strategy;

public class SmsNotificationStrategy implements NotificationStrategy {

  @Override
  public boolean sendNotification(String recipient, String subject, String message) {
    if (!validateRecipient(recipient)) {
      return false;
    }

    if (!isChannelAvailable()) {
      return false;
    }
    String smsContent = subject + ": " + message;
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
    String cleaned = recipient.replaceAll("[\\s\\-\\(\\)]", "");
    return cleaned.matches("^\\+?[1-9]\\d{9,14}$");
  }

  @Override
  public String getChannelName() {
    return "SMS";
  }

  @Override
  public boolean isChannelAvailable() {
    return true;
  }

  private boolean simulateSmsSending(String recipient, String message) {
    System.out.println("Sending SMS to: " + recipient);
    System.out.println("Message: " + message);
    return Math.random() < 0.97;
  }
}
