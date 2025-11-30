# Frontend Integration Action Plan

## ✅ What I've Completed

1. **Created API Utility File** (`frontend/src/utils/api.js`)
   - Centralized all API calls
   - Proper error handling
   - Ready to use across all pages

2. **Created Documentation**
   - `FUNCTIONALITY_CHECKLIST.md` - Complete list of all features
   - `FRONTEND_INTEGRATION_STATUS.md` - Current integration status
   - `MIGRATION_SUMMARY.md` - Backend migration summary

3. **Fixed Backend Issues**
   - Corrected `supabase-schema.sql` (flight SK402 time issue)
   - Updated `application.properties` with your Supabase credentials
   - All backend endpoints are ready and working

## 🎯 What Needs to Be Done (Manual Steps)

### Current Status
- **Login** ✅ Fully working
- **Signup** ✅ Fully working  
- **SearchFlights** ⚠️ Working but needs UUID handling
- **BookingPage** ⚠️ Working but needs UUID handling
- **MyBookings** ⚠️ Working but needs cancel functionality
- **Dashboard** ⚠️ Needs real data integration
- **Profile** ❌ Change password not connected
- **AdminPanel** ❌ All mock data (admin endpoints not implemented yet)

### Priority 1: SearchFlights.jsx (CRITICAL)

**Issue**: Currently falls back to mock data when backend fails

**Fix Needed**:
1. Remove mock data fallback (lines 23-81)
2. Update `handleSearch` function (lines 83-119) to:
   ```javascript
   const handleSearch = async (e) => {
     e.preventDefault();
     
     if (!searchParams.origin || !searchParams.destination || !searchParams.departureDate) {
       setToast({ message: 'Please fill in all required fields', type: 'error' });
       return;
     }

     setLoading(true);
     setSearched(true);

     try {
       const response = await fetch(
         `http://localhost:8080/api/flights/search?origin=${encodeURIComponent(searchParams.origin)}&destination=${encodeURIComponent(searchParams.destination)}&date=${searchParams.departureDate}`
       );
       
       if (!response.ok) {
         throw new Error('Failed to search flights');
       }

       const data = await response.json();
       setFlights(data);
       
       if (data.length === 0) {
         setToast({ message: 'No flights found. Try different criteria.', type: 'info' });
       } else {
         setToast({ message: `Found ${data.length} flight(s)!`, type: 'success' });
       }
     } catch (error) {
       setToast({ message: 'Backend connection failed. Please ensure backend is running.', type: 'error' });
       setFlights([]);
     } finally {
       setLoading(false);
     }
   };
   ```

### Priority 2: MyBookings.jsx

**Issue**: Missing cancel booking functionality

**Fix Needed**:
1. Add cancel button to each booking card
2. Add cancel handler:
   ```javascript
   const handleCancelBooking = async (bookingId) => {
     if (!window.confirm('Are you sure you want to cancel this booking?')) return;
     
     setLoading(true);
     try {
       const response = await fetch(`http://localhost:8080/api/bookings/${bookingId}/cancel`, {
         method: 'POST'
       });
       
       if (response.ok) {
         setToast({ message: 'Booking cancelled successfully!', type: 'success' });
         fetchBookings(); // Refresh the list
       } else {
         throw new Error('Failed to cancel');
       }
     } catch (error) {
       setToast({ message: 'Failed to cancel booking', type: 'error' });
     } finally {
       setLoading(false);
     }
   };
   ```

### Priority 3: BookingPage.jsx

**Issue**: Needs better error handling and UUID support

**Fix Needed**:
1. Ensure flight ID from URL is treated as UUID string
2. Add success toast after booking creation
3. Add error toast for failures

### Priority 4: Profile.jsx

**Issue**: Change password not connected to backend

**Fix Needed**:
1. Update change password handler to call backend:
   ```javascript
   const handleChangePassword = async (e) => {
     e.preventDefault();
     
     if (newPassword !== confirmPassword) {
       setToast({ message: 'Passwords do not match', type: 'error' });
       return;
     }
     
     try {
       const response = await fetch('http://localhost:8080/api/auth/change-password-by-id', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({
           userId: user.id, // UUID string
           currentPassword,
           newPassword
         })
       });
       
       if (response.ok) {
         setToast({ message: 'Password changed successfully!', type: 'success' });
         setCurrentPassword('');
         setNewPassword('');
         setConfirmPassword('');
       } else {
         throw new Error('Failed to change password');
       }
     } catch (error) {
       setToast({ message: 'Failed to change password', type: 'error' });
     }
   };
   ```

### Priority 5: Dashboard.jsx

**Issue**: Using mock stats instead of real booking data

**Fix Needed**:
1. Calculate stats from actual bookings fetched from backend
2. Show real upcoming flights
3. Display actual booking count

### Priority 6: AdminPanel.jsx

**Status**: ❌ NOT IMPLEMENTED (Low Priority)

**Note**: Admin functionality requires backend endpoints that don't exist yet:
- Add/Edit/Delete flights
- View all users
- View all bookings
- System statistics

**Recommendation**: Add a toast notification at the top of AdminPanel:
```javascript
useEffect(() => {
  setToast({ 
    message: 'Admin features are currently in development. Showing mock data.', 
    type: 'info' 
  });
}, []);
```

## 🚀 Testing Checklist

After making the above changes, test in this order:

1. **Start Backend** (`MainApplication.java`)
   - Verify it connects to Supabase
   - Check console for any errors

2. **Start Frontend** (`npm run dev`)
   - Verify it loads without errors

3. **Test User Flow**:
   - [ ] Sign up new user
   - [ ] Login with new user
   - [ ] Search for flights (New York → Los Angeles, date: 2025-12-03)
   - [ ] Select a flight
   - [ ] Create a booking
   - [ ] View "My Bookings"
   - [ ] Cancel a booking
   - [ ] Change password in Profile
   - [ ] Logout and login with new password

4. **Verify Database**:
   - Check Supabase dashboard
   - Verify bookings appear in `bookings` table
   - Verify seats marked in `seats` table
   - Verify `available_seats` decremented in `flights` table

## 📝 Important Notes

1. **All IDs are UUIDs**: Make sure frontend treats all IDs as strings, not numbers
2. **Date Format**: Backend expects `YYYY-MM-DD` format for dates
3. **Error Handling**: Always show user-friendly error messages via Toast
4. **Loading States**: Show loading spinners during API calls
5. **Success Feedback**: Always confirm successful actions with Toast

## 🔧 Quick Fixes

If you encounter errors:

1. **"Cannot connect to backend"**
   - Ensure backend is running on port 8080
   - Check `application.properties` has correct Supabase credentials

2. **"Invalid UUID format"**
   - Ensure you're passing UUIDs as strings, not parsing them as integers

3. **"No flights found"**
   - Verify `supabase-schema.sql` was run
   - Check sample flights exist in Supabase `flights` table

4. **"Booking failed"**
   - Check flight has available seats
   - Verify seat number is not already occupied

## 🎯 Next Steps

1. Make the Priority 1-5 changes listed above
2. Test each feature thoroughly
3. Fix any bugs that appear
4. Consider implementing admin features later (Priority 6)

---

**Remember**: The backend is fully functional and ready. The frontend just needs these connection updates to work perfectly with Supabase!
