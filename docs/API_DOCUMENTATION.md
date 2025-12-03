# API Documentation

## Base URL
```
http://localhost:8080/api
```

## Authentication Endpoints

### User Login
**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "username": "string",
  "email": "string",
  "role": "string",
  "fullName": "string",
  "phoneNumber": "string"
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid credentials
- `500 Internal Server Error` - Server error

---

### User Registration
**Endpoint:** `POST /auth/signup`

**Request Body:**
```json
{
  "username": "string",
  "password": "string",
  "email": "string",
  "fullName": "string",
  "phoneNumber": "string",
  "role": "user"
}
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "username": "string",
  "email": "string",
  "message": "User registered successfully"
}
```

---

### Forgot Password
**Endpoint:** `POST /auth/forgot-password`

**Request Body:**
```json
{
  "email": "string"
}
```

**Response:** `200 OK`
```json
{
  "message": "Password reset email sent"
}
```

---

### Reset Password
**Endpoint:** `POST /auth/reset-password`

**Request Body:**
```json
{
  "token": "string",
  "newPassword": "string"
}
```

**Response:** `200 OK`
```json
{
  "message": "Password reset successfully"
}
```

---

### Change Password
**Endpoint:** `POST /auth/change-password-by-id`

**Request Body:**
```json
{
  "userId": "uuid",
  "oldPassword": "string",
  "newPassword": "string"
}
```

**Response:** `200 OK`
```json
{
  "message": "Password changed successfully"
}
```

---

## Flight Endpoints

### Get All Flights
**Endpoint:** `GET /flights/all`

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "flightNumber": "string",
    "origin": "string",
    "destination": "string",
    "departureTime": "timestamp",
    "arrivalTime": "timestamp",
    "price": "decimal",
    "totalSeats": "integer",
    "availableSeats": "integer",
    "aircraftType": "string",
    "airline": "string",
    "status": "string"
  }
]
```

---

### Search Flights
**Endpoint:** `GET /flights/search`

**Query Parameters:**
- `origin` (required): Departure city
- `destination` (required): Arrival city
- `departureDate` (optional): Date in YYYY-MM-DD format

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "flightNumber": "string",
    "origin": "string",
    "destination": "string",
    "departureTime": "timestamp",
    "arrivalTime": "timestamp",
    "price": "decimal",
    "availableSeats": "integer"
  }
]
```

---

### Get Flight by ID
**Endpoint:** `GET /flights/{id}`

**Path Parameters:**
- `id`: Flight UUID

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "flightNumber": "string",
  "origin": "string",
  "destination": "string",
  "departureTime": "timestamp",
  "arrivalTime": "timestamp",
  "price": "decimal",
  "totalSeats": "integer",
  "availableSeats": "integer",
  "aircraftType": "string",
  "airline": "string"
}
```

---

## Booking Endpoints

### Get User Bookings
**Endpoint:** `GET /bookings/user/{userId}`

**Path Parameters:**
- `userId`: User UUID

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "flightId": "uuid",
    "passengerName": "string",
    "passengerEmail": "string",
    "passengerPhone": "string",
    "seatNumber": "string",
    "status": "string",
    "totalPrice": "decimal",
    "bookingDate": "timestamp",
    "flightNumber": "string",
    "origin": "string",
    "destination": "string",
    "departureTime": "timestamp"
  }
]
```

---

### Create Booking
**Endpoint:** `POST /bookings`

**Request Body:**
```json
{
  "userId": "uuid",
  "flightId": "uuid",
  "passengerName": "string",
  "passengerEmail": "string",
  "passengerPhone": "string",
  "seatNumber": "string",
  "totalPrice": "decimal"
}
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "message": "Booking created successfully"
}
```

**Error Responses:**
- `400 Bad Request` - Seat already occupied
- `400 Bad Request` - No available seats

---

### Cancel Booking
**Endpoint:** `PUT /bookings/{id}/cancel`

**Path Parameters:**
- `id`: Booking UUID

**Response:** `200 OK`
```json
{
  "message": "Booking cancelled successfully"
}
```

---

## Admin Endpoints

### Routes Management

#### Get All Routes
**Endpoint:** `GET /admin/routes`

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "origin": "string",
    "destination": "string",
    "distanceKm": "integer",
    "estimatedDurationMinutes": "integer",
    "isActive": "boolean"
  }
]
```

#### Create Route
**Endpoint:** `POST /admin/routes`

**Headers:**
- `Admin-Id`: UUID of admin user

**Request Body:**
```json
{
  "origin": "string",
  "destination": "string",
  "distanceKm": "integer",
  "estimatedDurationMinutes": "integer"
}
```

#### Update Route
**Endpoint:** `PUT /admin/routes/{id}`

**Headers:**
- `Admin-Id`: UUID of admin user

**Request Body:**
```json
{
  "origin": "string",
  "destination": "string",
  "distanceKm": "integer",
  "estimatedDurationMinutes": "integer",
  "isActive": "boolean"
}
```

#### Delete Route
**Endpoint:** `DELETE /admin/routes/{id}`

---

### Discount Management

#### Get All Discounts
**Endpoint:** `GET /admin/discounts`

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "code": "string",
    "description": "string",
    "discountType": "percentage|fixed_amount",
    "discountValue": "decimal",
    "minPurchaseAmount": "decimal",
    "maxDiscountAmount": "decimal",
    "validFrom": "timestamp",
    "validUntil": "timestamp",
    "usageLimit": "integer",
    "timesUsed": "integer",
    "isActive": "boolean"
  }
]
```

#### Create Discount
**Endpoint:** `POST /admin/discounts`

**Headers:**
- `Admin-Id`: UUID of admin user

**Request Body:**
```json
{
  "code": "string",
  "description": "string",
  "discountType": "percentage",
  "discountValue": "decimal",
  "minPurchaseAmount": "decimal",
  "maxDiscountAmount": "decimal",
  "validFrom": "timestamp",
  "validUntil": "timestamp",
  "usageLimit": "integer"
}
```

#### Validate Discount
**Endpoint:** `POST /admin/discounts/validate`

**Request Body:**
```json
{
  "code": "string",
  "userId": "uuid",
  "purchaseAmount": "decimal"
}
```

**Response:** `200 OK`
```json
{
  "valid": "boolean",
  "discountAmount": "decimal",
  "message": "string"
}
```

---

### Flight Management

#### Create Flight
**Endpoint:** `POST /admin/flights`

**Headers:**
- `Admin-Id`: UUID of admin user

**Request Body:**
```json
{
  "flightNumber": "string",
  "origin": "string",
  "destination": "string",
  "departureTime": "timestamp",
  "arrivalTime": "timestamp",
  "price": "decimal",
  "totalSeats": "integer",
  "availableSeats": "integer",
  "aircraftType": "string",
  "airline": "string"
}
```

#### Update Flight
**Endpoint:** `PUT /admin/flights/{id}`

**Headers:**
- `Admin-Id`: UUID of admin user

**Request Body:**
```json
{
  "flightNumber": "string",
  "origin": "string",
  "destination": "string",
  "departureTime": "timestamp",
  "arrivalTime": "timestamp",
  "price": "decimal",
  "totalSeats": "integer",
  "availableSeats": "integer",
  "aircraftType": "string",
  "airline": "string"
}
```

#### Delete Flight
**Endpoint:** `DELETE /admin/flights/{id}`

---

### Cancellation Policies

#### Get All Policies
**Endpoint:** `GET /admin/policies/cancellation`

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "policyName": "string",
    "description": "string",
    "hoursBeforeDeparture": "integer",
    "refundPercentage": "decimal",
    "cancellationFee": "decimal",
    "isActive": "boolean"
  }
]
```

#### Create Policy
**Endpoint:** `POST /admin/policies/cancellation`

**Headers:**
- `Admin-Id`: UUID of admin user

**Request Body:**
```json
{
  "policyName": "string",
  "description": "string",
  "hoursBeforeDeparture": "integer",
  "refundPercentage": "decimal",
  "cancellationFee": "decimal"
}
```

---

### Statistics and Reports

#### Get Booking Statistics
**Endpoint:** `GET /admin/statistics/bookings`

**Query Parameters:**
- `startDate`: Start date (YYYY-MM-DD)
- `endDate`: End date (YYYY-MM-DD)

**Response:** `200 OK`
```json
{
  "total_bookings": "integer",
  "total_revenue": "decimal",
  "confirmed_bookings": "integer",
  "cancelled_bookings": "integer"
}
```

#### Get Flight Performance
**Endpoint:** `GET /admin/reports/flight-performance`

**Response:** `200 OK`
```json
[
  {
    "flightId": "uuid",
    "flightNumber": "string",
    "origin": "string",
    "destination": "string",
    "totalSeats": "integer",
    "seatsBooked": "integer",
    "occupancyRate": "decimal",
    "totalRevenue": "decimal"
  }
]
```

---

## Support Endpoints

### Submit Support Ticket
**Endpoint:** `POST /notifications/support`

**Request Body:**
```json
{
  "userId": "uuid",
  "name": "string",
  "email": "string",
  "subject": "string",
  "message": "string",
  "priority": "low|medium|high"
}
```

**Response:** `200 OK`
```json
{
  "message": "Support ticket submitted successfully"
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Error message describing what went wrong"
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized access"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## Data Types

### UUID
- Format: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`
- Example: `550e8400-e29b-41d4-a716-446655440000`

### Timestamp
- Format: ISO 8601
- Example: `2025-12-03T10:30:00Z`

### Decimal
- Format: Numeric with 2 decimal places
- Example: `299.99`

---

## Rate Limiting

Currently, there are no rate limits implemented. This may be added in future versions.

## Authentication

Most endpoints require authentication. Include user credentials in the request body or use session-based authentication after login.

Admin endpoints require the `Admin-Id` header with a valid admin user UUID.
