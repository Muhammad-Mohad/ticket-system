# Payment & Booking Automation Features

## 📧 Feature 1: Payment Confirmation Emails

### Overview
When a customer successfully completes a payment, they automatically receive a detailed confirmation email with all booking and flight information.

### Implementation Details

**Location:** `PaymentService.java` - `sendConfirmationEmail()` method

**Trigger:** Automatically sent when payment status changes to "completed"

**Email Content Includes:**
- ✈️ Professional subject line with emoji
- Booking confirmation details (ID, confirmation code, date)
- Passenger information (name, email, phone, seat)
- Complete flight details (flight number, route, times, aircraft)
- Payment summary (total amount, discounts if applied)
- Important travel information (check-in times, baggage allowance, ID requirements)
- Contact information for support

**Features:**
- Professional formatting with Unicode box-drawing characters
- Conditional discount display (only shows if discount was applied)
- Error handling (payment succeeds even if email fails)
- Detailed logging for debugging

### Email Example

```
Subject: ✈️ Payment Confirmed - Your Flight is Booked!

Dear John Doe,

🎉 Great news! Your payment has been successfully processed and your flight is confirmed!

BOOKING CONFIRMATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Booking ID: 123e4567-e89b-12d3-a456-426614174000
Confirmation Code: 123E4567
Booking Date: 2025-12-03T10:30:00
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PASSENGER DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Name: John Doe
Email: john@example.com
Phone: +1-555-1234
Seat Number: 12A
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

FLIGHT DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Flight Number: SK101
Airline: SkyDesk Airlines
Route: New York → Los Angeles
Departure: 2025-12-05T08:00:00
Arrival: 2025-12-05T11:30:00
Aircraft: Boeing 737
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PAYMENT DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total Amount Paid: $299.99 USD
Discount Applied (SAVE20): -$20.00
Payment Status: ✅ CONFIRMED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

IMPORTANT INFORMATION:
• Please arrive at the airport at least 2 hours before departure
• Bring a valid government-issued photo ID
• Check-in opens 24 hours before departure
• Baggage allowance: 1 carry-on + 1 checked bag

Need to make changes? Visit our website or contact support.

Thank you for choosing SkyDesk Airlines!
Have a wonderful flight! ✈️

Best regards,
SkyDesk Airlines Team
support@skydesk.com | +1-800-SKYDESK
```

---

## ⏰ Feature 2: Automatic Booking Cancellation

### Overview
A scheduled background task automatically cancels bookings that haven't been paid within the payment deadline (default: 24 hours).

### Implementation Details

**Location:** `BookingSchedulerService.java`

**Schedule:** Runs every 5 minutes (configurable via `@Scheduled(fixedRate = 300000)`)

**Process Flow:**
1. Query database for unpaid bookings past their deadline
2. For each unpaid booking:
   - Update booking status to "cancelled"
   - Update payment status to "expired"
   - Send cancellation notification email to customer
   - Log the cancellation
3. Continue processing even if individual cancellations fail

**Database Query:**
```sql
SELECT * FROM bookings 
WHERE payment_status = 'pending' 
  AND payment_deadline < CURRENT_TIMESTAMP 
  AND status != 'cancelled' 
ORDER BY payment_deadline ASC
```

**Cancellation Email Content:**
- Clear subject line indicating cancellation
- Booking details (ID, passenger, seat, amount)
- Payment deadline that was missed
- Instructions for rebooking
- Support contact information

### Configuration

**Payment Deadline:**
- Set in `BookingService.java` when creating a booking
- Default: 24 hours from booking time
- Can be customized per booking

**Scheduler Frequency:**
- Current: Every 5 minutes (300,000 milliseconds)
- To change: Modify `@Scheduled(fixedRate = X)` in `BookingSchedulerService.java`
- Recommended: 5-15 minutes for production

**Enable/Disable:**
- Scheduling is enabled via `@EnableScheduling` in `MainApplication.java`
- To disable: Remove or comment out `@EnableScheduling` annotation

### Cancellation Email Example

```
Subject: Booking Cancelled - Payment Not Received

Dear John Doe,

We regret to inform you that your booking has been automatically cancelled due to non-payment.

Booking Details:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Booking ID: 123e4567-e89b-12d3-a456-426614174000
Passenger: John Doe
Seat Number: 12A
Total Amount: $299.99
Payment Deadline: 2025-12-04T10:30:00
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

If you still wish to book this flight, please create a new booking and complete the payment within the specified time.

For any questions, please contact our support team.

Best regards,
SkyDesk Airlines Team
```

---

## 🔧 Technical Requirements

### Dependencies
All required dependencies are already in your `pom.xml`:
- Spring Boot Mail Starter
- Spring Boot Scheduling (built-in)
- JDBC Template (for database queries)

### Email Configuration
Configure in `application.properties`:
```properties
spring.mail.host=${MAIL_HOST}
spring.mail.port=${MAIL_PORT}
spring.mail.username=${MAIL_USERNAME}
spring.mail.password=${MAIL_PASSWORD}
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

### Database Schema
Ensure your `bookings` table has these columns:
- `payment_status` VARCHAR(20) - 'pending', 'completed', 'expired', 'cancelled'
- `payment_deadline` TIMESTAMP WITH TIME ZONE
- `discount_amount` DECIMAL(10, 2)
- `discount_code` VARCHAR(50)

---

## 🧪 Testing

### Test Payment Confirmation Email
1. Create a booking via the frontend
2. Complete payment on the payment page
3. Check the passenger email inbox for confirmation

### Test Auto-Cancellation
1. Create a booking with a past payment deadline:
   ```sql
   UPDATE bookings 
   SET payment_deadline = NOW() - INTERVAL '1 hour'
   WHERE id = 'your-booking-id';
   ```
2. Wait up to 5 minutes for the scheduler to run
3. Check that booking status changed to 'cancelled'
4. Check passenger email for cancellation notice

### Monitor Scheduler
Check server logs for:
```
Running scheduled task: Checking for unpaid bookings...
Found X unpaid bookings past deadline.
Cancelled booking: [booking-id] for passenger: [name]
```

---

## 📊 Monitoring & Logs

### Success Indicators
- `"Payment confirmation email sent to: [email]"` - Email sent successfully
- `"Cancelled booking: [id] for passenger: [name]"` - Booking cancelled
- `"No unpaid bookings found past deadline."` - Scheduler running normally

### Error Indicators
- `"Error sending confirmation email: [message]"` - Email failed (payment still succeeds)
- `"Error cancelling booking [id]: [message]"` - Individual cancellation failed
- `"Error in cancelUnpaidBookings scheduler: [message]"` - Scheduler error

---

## 🚀 Production Considerations

### Email Delivery
- Use a reliable SMTP service (Gmail, SendGrid, AWS SES)
- Configure proper SPF/DKIM records to avoid spam
- Monitor email delivery rates
- Consider email templates for better formatting

### Performance
- Current scheduler handles hundreds of bookings efficiently
- For thousands of bookings, consider:
  - Increasing scheduler interval
  - Batch processing with limits
  - Separate worker service

### Reliability
- Scheduler runs in-memory (restarts with application)
- For critical production, consider:
  - Database-backed job queue
  - Distributed scheduling (Quartz, Spring Cloud Task)
  - Monitoring and alerting

---

## 📝 Future Enhancements

1. **HTML Emails**: Rich formatting with images and styling
2. **Email Templates**: Configurable templates for different scenarios
3. **SMS Notifications**: Text message confirmations
4. **Reminder Emails**: Send payment reminders before deadline
5. **Customizable Deadlines**: Per-route or per-class payment windows
6. **Admin Dashboard**: View scheduled tasks and email logs
7. **Retry Logic**: Automatic retry for failed emails
8. **Internationalization**: Multi-language email support

---

## ✅ Verification Checklist

- [x] Payment confirmation emails are sent on successful payment
- [x] Emails include complete booking and flight details
- [x] Discount information is shown when applicable
- [x] Scheduler runs every 5 minutes
- [x] Unpaid bookings are cancelled after deadline
- [x] Cancellation emails are sent to customers
- [x] Errors are logged but don't break the flow
- [x] Database queries are optimized
- [x] Email configuration is environment-based

---

## 🆘 Troubleshooting

### Emails Not Sending
1. Check `application.properties` email configuration
2. Verify SMTP credentials in `.env` file
3. Check firewall/network allows SMTP port (587/465)
4. Review server logs for specific error messages

### Scheduler Not Running
1. Verify `@EnableScheduling` is present in `MainApplication.java`
2. Check server logs for scheduler startup messages
3. Ensure application is running (not stopped/crashed)

### Bookings Not Being Cancelled
1. Check database for bookings with `payment_status='pending'` and past deadline
2. Verify scheduler is running (check logs every 5 minutes)
3. Ensure database connection is active
4. Check for transaction rollback errors in logs

---

**Created:** December 3, 2025  
**Version:** 1.0  
**Author:** SkyDesk Development Team
