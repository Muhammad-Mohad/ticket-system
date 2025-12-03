# 📧 Gmail App Password Setup Guide

## Why You Need an App Password

Gmail requires "App Passwords" for applications that access your account via SMTP. Your regular Gmail password won't work for security reasons.

---

## 🔐 Step-by-Step Setup

### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account: https://myaccount.google.com
2. Click on **Security** in the left sidebar
3. Under "Signing in to Google", click **2-Step Verification**
4. Follow the prompts to enable 2FA (if not already enabled)

### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. You might need to sign in again
3. Under "Select app", choose **Mail**
4. Under "Select device", choose **Other (Custom name)**
5. Enter a name like "SkyDesk Backend"
6. Click **Generate**
7. Google will show you a 16-character password (e.g., `abcd efgh ijkl mnop`)
8. **Copy this password immediately** - you won't see it again!

### Step 3: Update Your .env File
Open `skydesk-backend/.env` and update:

```env
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=abcdefghijklmnop
```

**Important:** 
- Remove all spaces from the app password
- Use the app password, NOT your regular Gmail password
- Keep this file secure and never commit it to Git

---

## ✅ Verify Configuration

### Test Email Sending

1. Start your backend server
2. Check the logs for any email-related errors
3. Make a test booking and payment
4. Check if confirmation email arrives

### If Emails Don't Arrive

**Check Spam Folder:**
- Gmail might mark automated emails as spam initially
- Mark as "Not Spam" to train Gmail

**Verify Settings:**
```properties
# In application.properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=${MAIL_USERNAME}
spring.mail.password=${MAIL_PASSWORD}
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

**Check Logs:**
Look for errors like:
- "Authentication failed" → Wrong app password
- "Connection refused" → Firewall blocking port 587
- "Invalid credentials" → Wrong email or password format

---

## 🔄 Alternative: Using SendGrid (Optional)

If Gmail doesn't work, you can use SendGrid (free tier: 100 emails/day):

1. Sign up at: https://sendgrid.com
2. Create an API key
3. Update `application.properties`:

```properties
spring.mail.host=smtp.sendgrid.net
spring.mail.port=587
spring.mail.username=apikey
spring.mail.password=YOUR_SENDGRID_API_KEY
```

---

## 🧪 Quick Test

Run this SQL to test the scheduler:

```sql
-- Create a test booking with past deadline
INSERT INTO bookings (
    id, user_id, flight_id, passenger_name, passenger_email, 
    passenger_phone, seat_number, status, total_price, 
    booking_date, payment_status, payment_deadline
) VALUES (
    gen_random_uuid(),
    (SELECT id FROM users LIMIT 1),
    (SELECT id FROM flights LIMIT 1),
    'Test User',
    'your-test-email@gmail.com',  -- Use your email to receive test
    '+1-555-0000',
    '99Z',
    'confirmed',
    100.00,
    NOW(),
    'pending',
    NOW() - INTERVAL '1 hour'  -- Past deadline
);
```

Wait 5 minutes and check your email for cancellation notice!

---

## 📝 Security Best Practices

✅ **DO:**
- Use app passwords, not regular passwords
- Keep `.env` file in `.gitignore`
- Rotate app passwords periodically
- Use environment variables for production

❌ **DON'T:**
- Commit passwords to Git
- Share app passwords
- Use the same app password for multiple apps
- Hardcode credentials in code

---

## 🆘 Common Issues

### "Authentication Failed"
**Solution:** Regenerate app password and update `.env`

### "Connection Timeout"
**Solution:** Check firewall allows port 587

### "Invalid Address"
**Solution:** Verify email format in `MAIL_USERNAME`

### Emails Go to Spam
**Solution:** 
- Mark as "Not Spam" in Gmail
- Consider using a custom domain with SPF/DKIM
- Use a professional email service (SendGrid, AWS SES)

---

## ✨ Success Indicators

When everything is working, you'll see:

**In Server Logs:**
```
Email sent successfully to user@example.com
Payment confirmation email sent to: user@example.com
```

**In Email Inbox:**
```
Subject: ✈️ Payment Confirmed - Your Flight is Booked!
From: noreply@ticketflow.com
```

---

**Need Help?** Check the full documentation in `PAYMENT_AUTOMATION_FEATURES.md`
