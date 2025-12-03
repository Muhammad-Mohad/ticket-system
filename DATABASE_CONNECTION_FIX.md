# 🔧 URGENT FIX: Database Connection Error

## The Problem
```
Driver org.postgresql.Driver claims to not accept jdbcUrl, ${DB_URL}
```

Spring Boot is **not reading your `.env` file**. It's trying to use the literal string `${DB_URL}` instead of the actual database URL.

---

## ✅ SOLUTION 1: Temporary Hardcode (FASTEST)

**For testing purposes only**, temporarily hardcode your credentials in `application.properties`:

### Step 1: Open this file
```
skydesk-backend/src/main/resources/application.properties
```

### Step 2: Replace these lines:
```properties
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
```

### Step 3: With your actual values:
```properties
spring.datasource.url=jdbc:postgresql://db.znnqtqqxhznrsprhhaqk.supabase.co:5432/postgres
spring.datasource.username=postgres
spring.datasource.password=YOUR_ACTUAL_PASSWORD_HERE
```

### Step 4: Restart the backend
```bash
cd skydesk-backend
mvn spring-boot:run
```

**⚠️ WARNING:** Don't commit this file to Git with real credentials!

---

## ✅ SOLUTION 2: Use System Environment Variables (RECOMMENDED)

### Windows (PowerShell):

```powershell
cd skydesk-backend

$env:DB_URL="jdbc:postgresql://db.znnqtqqxhznrsprhhaqk.supabase.co:5432/postgres"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="your-password"
$env:MAIL_USERNAME="your-email@gmail.com"
$env:MAIL_PASSWORD="your-app-password"

mvn spring-boot:run
```

### Windows (Command Prompt):

```cmd
cd skydesk-backend

set DB_URL=jdbc:postgresql://db.znnqtqqxhznrsprhhaqk.supabase.co:5432/postgres
set DB_USERNAME=postgres
set DB_PASSWORD=your-password
set MAIL_USERNAME=your-email@gmail.com
set MAIL_PASSWORD=your-app-password

mvn spring-boot:run
```

---

## ✅ SOLUTION 3: Fix .env Loading (PROPER FIX)

The `.env` file should be in the **project root**, not in `skydesk-backend`.

### Current structure (WRONG):
```
ticket-system/
  skydesk-backend/
    .env  ← Spring Boot can't find this
    src/
```

### Correct structure:
```
ticket-system/
  .env  ← Move it here
  skydesk-backend/
    src/
```

### Steps:

1. **Move `.env` file** from `skydesk-backend/` to project root `ticket-system/`

2. **Update `.env` content:**
```env
DB_URL=jdbc:postgresql://db.znnqtqqxhznrsprhhaqk.supabase.co:5432/postgres
DB_USERNAME=postgres
DB_PASSWORD=your-actual-password
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-gmail-app-password
```

3. **Verify `pom.xml` has spring-dotenv:**
```xml
<dependency>
    <groupId>me.paulschwarz</groupId>
    <artifactId>spring-dotenv</artifactId>
    <version>4.0.0</version>
</dependency>
```

4. **Restart backend:**
```bash
cd skydesk-backend
mvn clean spring-boot:run
```

---

## 🧪 Quick Test

After applying any solution, test the connection:

```bash
# Should see "Started MainApplication" without errors
# Should NOT see "Driver claims to not accept jdbcUrl"
```

Try logging in with:
- Username: `admin`
- Password: `admin123`

---

## 📝 What Went Wrong?

1. Spring Boot tried to read `${DB_URL}` from environment variables
2. The `.env` file wasn't being loaded (wrong location or library issue)
3. Spring used the literal string `${DB_URL}` as the database URL
4. PostgreSQL driver rejected it because it's not a valid JDBC URL

---

## 🚀 Recommended Approach

**For Development:**
- Use **Solution 1** (hardcode temporarily) to get it working NOW
- Then switch to **Solution 3** (proper .env setup) for long-term

**For Production:**
- Use actual system environment variables
- Never commit credentials to Git
- Use secrets management (Azure Key Vault, AWS Secrets Manager, etc.)

---

## ✅ Verification Checklist

After fixing:
- [ ] Backend starts without "jdbcUrl" error
- [ ] Can see "HikariPool-1 - Start completed" in logs
- [ ] Login works with test credentials
- [ ] No 500 errors when accessing API

---

**Need Help?** 
If still having issues, share:
1. Which solution you tried
2. The exact error message
3. First 20 lines of backend startup logs
