package com.skydesk.service;

import com.skydesk.model.Booking;
import com.skydesk.repository.BookingRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingSchedulerService {

  private final BookingRepository bookingRepository;
  private final EmailService emailService;

  public BookingSchedulerService(BookingRepository bookingRepository, EmailService emailService) {
    this.bookingRepository = bookingRepository;
    this.emailService = emailService;
  }

  /**
   * Automatically cancel bookings that haven't been paid within the deadline
   * Runs every 5 minutes
   */
  @Scheduled(fixedRate = 300000) // 5 minutes in milliseconds
  @Transactional
  public void cancelUnpaidBookings() {
    try {
      System.out.println("Running scheduled task: Checking for unpaid bookings...");

      List<Booking> unpaidBookings = bookingRepository.findUnpaidBookingsPastDeadline(LocalDateTime.now());

      if (unpaidBookings.isEmpty()) {
        System.out.println("No unpaid bookings found past deadline.");
        return;
      }

      System.out.println("Found " + unpaidBookings.size() + " unpaid bookings past deadline.");

      for (Booking booking : unpaidBookings) {
        try {
          // Update booking status to cancelled
          bookingRepository.updateStatus(booking.getId(), "cancelled");
          bookingRepository.updatePaymentStatus(booking.getId(), "expired");

          // Send cancellation email to customer
          sendCancellationEmail(booking);

          System.out.println("Cancelled booking: " + booking.getId() + " for passenger: " + booking.getPassengerName());
        } catch (Exception e) {
          System.err.println("Error cancelling booking " + booking.getId() + ": " + e.getMessage());
        }
      }
    } catch (Exception e) {
      System.err.println("Error in cancelUnpaidBookings scheduler: " + e.getMessage());
    }
  }

  /**
   * Send cancellation notification email
   */
  private void sendCancellationEmail(Booking booking) {
    String subject = "Booking Cancelled - Payment Not Received";
    String body = String.format(
        "Dear %s,\n\n" +
            "We regret to inform you that your booking has been automatically cancelled due to non-payment.\n\n" +
            "Booking Details:\n" +
            "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
            "Booking ID: %s\n" +
            "Passenger: %s\n" +
            "Seat Number: %s\n" +
            "Total Amount: $%.2f\n" +
            "Payment Deadline: %s\n" +
            "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
            "If you still wish to book this flight, please create a new booking and complete the payment within the specified time.\n\n"
            +
            "For any questions, please contact our support team.\n\n" +
            "Best regards,\n" +
            "SkyDesk Airlines Team",
        booking.getPassengerName(),
        booking.getId(),
        booking.getPassengerName(),
        booking.getSeatNumber(),
        booking.getTotalPrice(),
        booking.getPaymentDeadline());

    emailService.sendEmail(booking.getPassengerEmail(), subject, body);
  }
}
