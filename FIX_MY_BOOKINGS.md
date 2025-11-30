# FIX: My Bookings Blank Page Issue

## Problem
The "My Bookings" page shows a blank screen because the backend returns bookings without the flight details populated.

## Root Cause
In `BookingService.java`, the `getUserBookings` method only returns bookings from the repository, but doesn't populate the `flight` object that the frontend needs.

## Solution

### File: `src/main/java/com/example/demo/service/BookingService.java`

**Find this method (around line 57-59):**
```java
public List<Booking> getUserBookings(UUID userId) {
    return bookingRepository.findByUserId(userId);
}
```

**Replace it with:**
```java
public List<Booking> getUserBookings(UUID userId) {
    List<Booking> bookings = bookingRepository.findByUserId(userId);
    
    // Populate flight details for each booking
    for (Booking booking : bookings) {
        Flight flight = flightRepository.findById(booking.getFlightId()).orElse(null);
        booking.setFlight(flight);
    }
    
    return bookings;
}
```

## Why This Works
The frontend (`MyBookings.jsx`) expects each booking to have a `flight` object with properties like:
- `flight.airline`
- `flight.flightNumber`
- `flight.origin`
- `flight.destination`
- `flight.departureTime`
- `flight.arrivalTime`
- `flight.duration`
- `flight.aircraft`

Without this fix, `booking.flight` is `null`, causing the frontend to crash when trying to access `booking.flight.airline`, etc.

## After Applying the Fix

1. **Restart your backend** (stop and run `MainApplication.java` again)
2. **Refresh the frontend** 
3. **Go to "My Bookings"** - you should now see your bookings with all flight details!

## Additional Frontend Issue

The frontend also expects some fields that don't exist in the backend:
- `booking.bookingId` (display ID) - backend only has `booking.id` (UUID)
- `booking.flight.duration` - backend doesn't calculate this
- `booking.paymentMethod` - backend doesn't store this
- `booking.refundable` - backend doesn't store this
- `booking.passengers` array - backend only stores single passenger info

### Quick Frontend Fix (Optional)

If you want to avoid frontend errors, you can also update `MyBookings.jsx` to handle missing fields:

**In `MyBookings.jsx`, around line 236:**
```javascript
<h3 className="text-lg font-bold text-gray-900">
  {booking.flight?.airline || 'Unknown Airline'}
</h3>
<p className="text-gray-600 text-sm">
  {booking.id || booking.bookingId}
</p>
```

**Around line 262:**
```javascript
<p className="text-xs text-gray-500">
  {booking.flight?.duration || 'N/A'}
</p>
```

**Around line 280:**
```javascript
<span>
  {booking.passengerName ? '1 Passenger' : '0 Passengers'}
</span>
```

**Around line 284-287 (seat display):**
```javascript
<span className="px-2 py-1 bg-blue-100 text-blue-700 rounded font-semibold text-xs">
  {booking.seatNumber}
</span>
```

**Around line 296:**
```javascript
<p className="text-xs text-gray-500">
  Paid via {booking.paymentMethod || 'Card'}
</p>
```

## Testing

After the backend fix:
1. Create a new booking
2. Go to "My Bookings"
3. You should see the booking with:
   - Flight number
   - Origin → Destination
   - Departure and arrival times
   - Seat number
   - Price
   - Status

The booking should no longer show a blank page!
