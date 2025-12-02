# Email Configuration Guide for Password Reset

## Overview
The TicketFlow application now supports password reset via email. To enable this functionality, you need to configure email settings in `application.properties`.

## Gmail Configuration (Recommended for Testing)

### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account settings: https://myaccount.google.com/
2. Navigate to Security
3. Enable 2-Step Verification

### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. Select "Mail" as the app
3. Select "Other" as the device and name it "TicketFlow"
4. Click "Generate"
5. Copy the 16-character password (remove spaces)

### Step 3: Update application.properties
Open `src/main/resources/application.properties` and update:

```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-16-char-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

Replace:
- `your-email@gmail.com` with your actual Gmail address
- `your-16-char-app-password` with the app password from Step 2

## Alternative Email Providers

### Outlook/Hotmail
```properties
spring.mail.host=smtp-mail.outlook.com
spring.mail.port=587
spring.mail.username=your-email@outlook.com
spring.mail.password=your-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

### Yahoo Mail
```properties
spring.mail.host=smtp.mail.yahoo.com
spring.mail.port=587
spring.mail.username=your-email@yahoo.com
spring.mail.password=your-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

## Testing the Email Functionality

1. **Restart the Spring Boot application** after updating `application.properties`
2. Navigate to the login page: http://localhost:5173/login
3. Click "Forgot password?"
4. Enter your email address
5. Check your email inbox for the password reset link
6. Click the link or copy the token
7. Navigate to the reset password page and enter the token and new password

## Troubleshooting

### Email Not Sending
- Check that you've updated `application.properties` with correct credentials
- Verify 2FA is enabled and you're using an app password (not your regular password)
- Check the backend console for error messages
- Ensure your firewall allows outbound connections on port 587

### Email Goes to Spam
- This is normal for development. Check your spam folder
- For production, use a proper email service like SendGrid or AWS SES

### Token Not Working
- Tokens expire after 24 hours
- Each token can only be used once
- Make sure you're copying the complete token from the email

## Security Notes

⚠️ **IMPORTANT**: Never commit `application.properties` with real credentials to version control!

For production:
1. Use environment variables instead of hardcoded credentials
2. Consider using a dedicated email service (SendGrid, AWS SES, etc.)
3. Implement rate limiting on password reset requests
4. Add CAPTCHA to prevent abuse

## Role-Based Access

The signup form now includes a role selector with three options:
- **Customer** (default): Regular users who can book tickets
- **Support Staff**: Can view and manage customer support tickets
- **Admin**: Full access to admin panel, routes, promotions, and system management

Users can select their role during signup, and the system will enforce role-based access throughout the application.
