# Profile Update Fixes

## 🛠️ Issues Resolved

### 1. Username Not Updating
**Problem:** The backend `UserController` was explicitly skipping username updates, likely due to a restriction policy that was no longer needed or too strict.
**Fix:** Modified `UserController.java` to check if a username is provided in the update request and apply it to the user object before saving to the database.

### 2. Password Not Updating
**Problem:** The frontend `Profile.jsx` had a placeholder `TODO` comment for the password change logic and was using a mock timeout instead of calling the actual API.
**Fix:** Implemented the `handleChangePassword` function in `Profile.jsx` to:
- Validate that the current password is provided.
- Call the `POST /api/auth/change-password-by-id` endpoint.
- Handle success and error responses properly with toast notifications.

## 📄 Files Modified

- `skydesk-backend/src/main/java/com/skydesk/controller/UserController.java`: Added username update logic.
- `skydesk-frontend/src/pages/Profile.jsx`: Implemented real password change API call.

## 🧪 Verification

1. **Update Profile:**
   - Go to the "Personal Info" tab in Profile.
   - Change your username.
   - Click "Save Changes".
   - The username should now update in the database and the UI.

2. **Change Password:**
   - Go to the "Security" tab in Profile.
   - Enter your current password and a new password.
   - Click "Update Password".
   - The password should be updated in the database (Supabase).
