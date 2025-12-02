package com.example.demo.service.strategy;

/**
 * Strategy interface for notification delivery
 * Demonstrates: Abstraction, Polymorphism, Strategy Pattern
 */
public interface NotificationStrategy {
  /**
   * Send notification using specific channel
   * 
   * @param recipient Recipient identifier (email, phone, etc.)
   * @param subject   Notification subject/title
   * @param message   Notification message
   * @return true if sent successfully
   */
  boolean sendNotification(String recipient, String subject, String message);

  /**
   * Validate recipient information
   * 
   * @param recipient Recipient identifier
   * @return true if valid
   */
  boolean validateRecipient(String recipient);

  /**
   * Get notification channel name
   * 
   * @return Channel identifier
   */
  String getChannelName();

  /**
   * Check if notification channel is available
   * 
   * @return true if channel is operational
   */
  boolean isChannelAvailable();
}
