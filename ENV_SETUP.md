# Environment Variables Setup Guide

This guide explains how to set up environment variables for both the backend and frontend of the SkyDesk Ticket System.

## 🔐 Security Notice

**IMPORTANT:** Never commit `.env` files to version control. They contain sensitive credentials and are already added to `.gitignore`.

---

## 🖥️ Backend Environment Setup

### Location
The backend `.env` file should be placed in:
```
skydesk-backend/.env
```

### Required Variables

Create a `.env` file in the `skydesk-backend` directory with the following variables:

```env
# Database Configuration
DB_URL=jdbc:postgresql://your-database-host:5432/your-database-name
DB_USERNAME=your-database-username
DB_PASSWORD=your-database-password

# Email Configuration (Gmail)
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

### Example Configuration

For development, your `.env` file might look like:

```env
DB_URL=jdbc:postgresql://db.znnqtqqxhznrsprhhaqk.supabase.co:5432/postgres
DB_USERNAME=postgres
DB_PASSWORD=your_secure_password_here
MAIL_USERNAME=skydesk@gmail.com
MAIL_PASSWORD=your_gmail_app_password
```

### Gmail App Password Setup

1. Go to your Google Account settings
2. Navigate to Security → 2-Step Verification
3. Scroll down to "App passwords"
4. Generate a new app password for "Mail"
5. Use this 16-character password in `MAIL_PASSWORD`

### How It Works

The backend uses the `spring-dotenv` library to automatically load environment variables from the `.env` file. The `application.properties` file references these variables using the `${VARIABLE_NAME}` syntax.

---

## 🌐 Frontend Environment Setup

### Location
The frontend `.env` file should be placed in:
```
skydesk-frontend/.env
```

### Required Variables

Create a `.env` file in the `skydesk-frontend` directory with the following variable:

```env
# API Base URL
VITE_API_URL=http://localhost:8080/api
```

### Production Configuration

For production deployment, update the API URL to point to your deployed backend:

```env
VITE_API_URL=https://your-production-api.com/api
```

### How It Works

Vite automatically loads environment variables from `.env` files. Variables prefixed with `VITE_` are exposed to the client-side code and can be accessed using `import.meta.env.VITE_VARIABLE_NAME`.

---

## 📝 Quick Setup Steps

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd skydesk-backend
   ```

2. Copy the example file and edit it:
   ```bash
   cp .env.example .env
   ```

3. Edit `.env` with your actual credentials:
   ```bash
   notepad .env  # Windows
   nano .env     # Linux/Mac
   ```

4. Save the file and restart the backend server

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd skydesk-frontend
   ```

2. Copy the example file and edit it:
   ```bash
   cp .env.example .env
   ```

3. Edit `.env` with your API URL:
   ```bash
   notepad .env  # Windows
   nano .env     # Linux/Mac
   ```

4. Restart the development server:
   ```bash
   npm run dev
   ```

---

## 🚀 Running the Application

### Backend

```bash
cd skydesk-backend
./mvnw spring-boot:run
```

The backend will automatically load environment variables from the `.env` file.

### Frontend

```bash
cd skydesk-frontend
npm run dev
```

The frontend will automatically load environment variables from the `.env` file.

---

## 🔍 Troubleshooting

### Backend Issues

**Problem:** Database connection fails
- **Solution:** Verify `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` are correct
- Check if the database server is running and accessible

**Problem:** Email sending fails
- **Solution:** Verify `MAIL_USERNAME` and `MAIL_PASSWORD` are correct
- Ensure you're using a Gmail App Password, not your regular password
- Check if 2-Step Verification is enabled on your Google Account

### Frontend Issues

**Problem:** API calls fail with CORS errors
- **Solution:** Verify `VITE_API_URL` points to the correct backend URL
- Ensure the backend is running on the specified port

**Problem:** Environment variables are undefined
- **Solution:** Ensure variables are prefixed with `VITE_`
- Restart the development server after changing `.env`
- Check that `.env` is in the `skydesk-frontend` directory

---

## 📚 Additional Resources

- [Spring Boot External Configuration](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.external-config)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
- [Google App Passwords](https://support.google.com/accounts/answer/185833)

---

## ⚠️ Security Best Practices

1. **Never commit `.env` files** to version control
2. **Use different credentials** for development and production
3. **Rotate passwords regularly**, especially if they may have been exposed
4. **Use strong passwords** with a mix of characters
5. **Limit database user permissions** to only what's necessary
6. **Enable 2FA** on all accounts with sensitive access

---

## 📞 Support

If you encounter any issues with environment setup, please:
1. Check this guide thoroughly
2. Verify all credentials are correct
3. Check the application logs for specific error messages
4. Contact the development team with detailed error information
