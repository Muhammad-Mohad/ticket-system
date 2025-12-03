# 🔧 Login Issues Troubleshooting Guide

## Problem: "Server Error" on Login with Correct Credentials

### Quick Fix Steps

#### 1. Restart the Backend Server
The backend needs to be restarted after code changes.

**Option A - Use the restart script:**
```bash
# From the project root directory
.\restart-backend.bat
```

**Option B - Manual restart:**
```bash
cd skydesk-backend
mvn clean package -DskipTests
mvn spring-boot:run
```

#### 2. Verify Backend is Running
Check if the server is running on port 8080:
```bash
netstat -ano | findstr :8080
```

You should see output like:
```
TCP    0.0.0.0:8080           0.0.0.0:0              LISTENING       12345
```

#### 3. Test with Known Credentials
Try logging in with these test accounts:

| Username | Password  | Role  |
|----------|-----------|-------|
| admin    | admin123  | admin |
| haider   | 123456    | user  |
| izen     | 123456    | user  |

---

## Common Issues & Solutions

### Issue 1: Backend Not Running
**Symptoms:** 
- "Network Error" or "Failed to fetch"
- Cannot connect to http://localhost:8080

**Solution:**
1. Open a new terminal
2. Navigate to `skydesk-backend`
3. Run: `mvn spring-boot:run`
4. Wait for "Started MainApplication" message

---

### Issue 2: Compilation Errors
**Symptoms:**
- Backend fails to start
- Maven build errors

**Solution:**
1. Check for Java syntax errors in recent changes
2. Run: `mvn clean compile`
3. Fix any reported errors
4. Rebuild: `mvn package`

---

### Issue 3: Database Connection Failed
**Symptoms:**
- "Connection refused" in logs
- "Unable to connect to database"

**Solution:**
1. Check `.env` file has correct database credentials:
   ```env
   DB_URL=jdbc:postgresql://db.znnqtqqxhznrsprhhaqk.supabase.co:5432/postgres
   DB_USERNAME=postgres
   DB_PASSWORD=your-password
   ```
2. Verify Supabase database is accessible
3. Test connection manually

---

### Issue 4: Wrong Credentials Format
**Symptoms:**
- "Invalid credentials" even with correct password
- Login works sometimes but not always

**Possible Causes:**
1. **Extra spaces** in username/password
2. **Case sensitivity** - usernames are case-sensitive
3. **Password was changed** in database but not updated in frontend

**Solution:**
1. Try with test credentials exactly as shown above
2. Check database directly:
   ```sql
   SELECT username, password FROM users;
   ```
3. Verify the password matches exactly

---

### Issue 5: CORS Errors
**Symptoms:**
- "CORS policy" error in browser console
- "Access-Control-Allow-Origin" error

**Solution:**
Already configured in `MainApplication.java`:
```java
.allowedOrigins("http://localhost:5173", "http://localhost:3000")
```

If still having issues:
1. Clear browser cache
2. Try in incognito mode
3. Restart both frontend and backend

---

## Debugging Steps

### 1. Check Backend Logs
Look for errors in the terminal where backend is running:
```
ERROR: Authentication failed
ERROR: User not found
ERROR: Database connection failed
```

### 2. Check Frontend Console
Open browser DevTools (F12) and check Console tab:
```
POST http://localhost:8080/api/auth/login 401 (Unauthorized)
POST http://localhost:8080/api/auth/login 500 (Internal Server Error)
```

### 3. Test API Directly
Use curl or Postman to test login:
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"admin\",\"password\":\"admin123\"}"
```

Expected response:
```json
{
  "id": "...",
  "username": "admin",
  "email": "admin@skybook.com",
  "role": "admin"
}
```

---

## Username Update Issue

If username updates aren't working:

### Check 1: Verify UserController Code
The `updateUser` method should have:
```java
if (updatedUser.getUsername() != null && !updatedUser.getUsername().trim().isEmpty()) {
  String newUsername = updatedUser.getUsername().trim();
  if (!newUsername.equals(existingUser.getUsername())) {
    if (userRepository.existsByUsername(newUsername)) {
      return ResponseEntity.badRequest().body("Username already taken");
    }
    existingUser.setUsername(newUsername);
  }
}
```

### Check 2: Verify JdbcUserRepository
The `update` method SQL should include:
```java
String sql = "UPDATE users SET username = ?, password = ?, email = ?, ...
```

### Check 3: Test Update Directly
```bash
curl -X PUT http://localhost:8080/api/users/{user-id} \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"newusername\", ...}"
```

---

## Still Having Issues?

### 1. Full Clean Restart
```bash
# Stop backend (Ctrl+C)
cd skydesk-backend
mvn clean
mvn package -DskipTests
mvn spring-boot:run

# In another terminal
cd skydesk-frontend
npm run dev
```

### 2. Check Environment Variables
```bash
# In skydesk-backend
cat .env

# Should show:
DB_URL=...
DB_USERNAME=...
DB_PASSWORD=...
MAIL_USERNAME=...
MAIL_PASSWORD=...
```

### 3. Verify Database State
```sql
-- Check users exist
SELECT * FROM users;

-- Check a specific user
SELECT * FROM users WHERE username = 'admin';

-- Verify password (should match what you're typing)
SELECT username, password FROM users WHERE username = 'admin';
```

---

## Quick Reference

### Test Credentials
```
admin / admin123
haider / 123456
izen / 123456
```

### API Endpoints
```
POST /api/auth/login
POST /api/auth/signup
PUT /api/users/{id}
POST /api/auth/change-password-by-id
```

### Ports
```
Frontend: http://localhost:5173
Backend:  http://localhost:8080
```

---

**Last Updated:** December 3, 2025
