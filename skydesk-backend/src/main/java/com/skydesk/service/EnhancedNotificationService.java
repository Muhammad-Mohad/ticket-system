package com.skydesk.service;

import com.skydesk.service.strategy.*;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class EnhancedNotificationService {

  private final Map<String, NotificationStrategy> notificationStrategies;

  public EnhancedNotificationService() {
    this.notificationStrategies = new HashMap<>();
    this.notificationStrategies.put("EMAIL", new EmailNotificationStrategy());
    this.notificationStrategies.put("SMS", new SmsNotificationStrategy());
    this.notificationStrategies.put("PUSH", new PushNotificationStrategy());
  }

  public boolean sendNotification(String channel, String recipient, String subject, String message) {
    NotificationStrategy strategy = getNotificationStrategy(channel);
    if (strategy == null) {
      throw new RuntimeException("Unsupported notification channel: " + channel);
    }

    return strategy.sendNotification(recipient, subject, message);
  }

  public Map<String, Boolean> sendMultiChannelNotification(List<String> channels, String recipient,
      String subject, String message) {
    Map<String, Boolean> results = new HashMap<>();

    for (String channel : channels) {
      try {
        boolean success = sendNotification(channel, recipient, subject, message);
        results.put(channel, success);
      } catch (Exception e) {
        results.put(channel, false);
      }
    }

    return results;
  }

  public boolean sendNotificationWithFallback(List<String> channels, String recipient,
      String subject, String message) {
    for (String channel : channels) {
      try {
        NotificationStrategy strategy = getNotificationStrategy(channel);
        if (strategy != null && strategy.isChannelAvailable()) {
          boolean success = strategy.sendNotification(recipient, subject, message);
          if (success) {
            return true;
          }
        }
      } catch (Exception e) {
        continue;
      }
    }

    return false;
  }

  public List<String> getAvailableChannels() {
    List<String> channels = new ArrayList<>();
    notificationStrategies.forEach((key, strategy) -> {
      if (strategy.isChannelAvailable()) {
        channels.add(key);
      }
    });
    return channels;
  }

  public boolean validateRecipient(String channel, String recipient) {
    NotificationStrategy strategy = getNotificationStrategy(channel);
    if (strategy == null) {
      return false;
    }
    return strategy.validateRecipient(recipient);
  }

  private NotificationStrategy getNotificationStrategy(String channel) {
    return notificationStrategies.get(channel.toUpperCase());
  }

  public boolean sendDepartureReminder(String email, String phone, String passengerName,
      String flightNumber, String departureTime) {
    String subject = "Flight Departure Reminder";
    String message = String.format(
        "Dear %s,\n\nThis is a reminder that your flight %s departs at %s.\n\nPlease arrive at the airport at least 2 hours before departure.\n\nSafe travels!",
        passengerName, flightNumber, departureTime);

    List<String> channels = List.of("EMAIL", "SMS");
    List<String> recipients = List.of(email, phone);

    for (int i = 0; i < channels.size(); i++) {
      try {
        if (sendNotification(channels.get(i), recipients.get(i), subject, message)) {
          return true;
        }
      } catch (Exception e) {
        continue;
      }
    }

    return false;
  }

  public boolean sendScheduleChangeNotification(String email, String phone, String passengerName,
      String flightNumber, String oldTime, String newTime) {
    String subject = "Flight Schedule Change";
    String message = String.format(
        "Dear %s,\n\nImportant: Your flight %s schedule has been changed.\n\nOld departure time: %s\nNew departure time: %s\n\nPlease adjust your plans accordingly.",
        passengerName, flightNumber, oldTime, newTime);
    List<String> channels = List.of("EMAIL", "SMS", "PUSH");
    Map<String, Boolean> results = sendMultiChannelNotification(channels, email, subject, message);

    return results.values().stream().anyMatch(success -> success);
  }

  public boolean sendCancellationNotification(String email, String phone, String passengerName,
      String flightNumber, String reason) {
    String subject = "Flight Cancellation Notice";
    String message = String.format(
        "Dear %s,\n\nWe regret to inform you that flight %s has been cancelled.\n\nReason: %s\n\nPlease contact customer support for rebooking or refund options.",
        passengerName, flightNumber, reason);

    List<String> channels = List.of("EMAIL", "SMS");
    Map<String, Boolean> results = sendMultiChannelNotification(channels, email, subject, message);

    return results.values().stream().anyMatch(success -> success);
  }
}
