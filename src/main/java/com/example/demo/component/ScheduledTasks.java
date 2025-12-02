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
}
