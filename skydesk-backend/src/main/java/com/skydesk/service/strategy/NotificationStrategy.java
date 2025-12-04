package com.skydesk.service.strategy;

public interface NotificationStrategy {
  boolean sendNotification(String recipient, String subject, String message);

  boolean validateRecipient(String recipient);

  String getChannelName();

  boolean isChannelAvailable();
}
