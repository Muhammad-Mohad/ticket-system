package com.example.demo.component;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class ScheduledTasks {

  private final JdbcTemplate jdbcTemplate;

  public ScheduledTasks(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  @Scheduled(fixedRate = 60000) // Check every minute
  public void cancelUnpaidBookings() {
    try {
      jdbcTemplate.execute("SELECT cancel_unpaid_bookings()");
      // System.out.println("Ran auto-cancellation task");
    } catch (Exception e) {
      System.err.println("Error running auto-cancellation task: " + e.getMessage());
    }
  }

  @Scheduled(cron = "0 0 9 * * *") // Run daily at 9 AM
  public void sendDepartureReminders() {
    try {
      jdbcTemplate.execute("SELECT send_departure_reminders()");
      System.out.println("Departure reminders sent");
    } catch (Exception e) {
      System.err.println("Error sending departure reminders: " + e.getMessage());
    }
  }
}
