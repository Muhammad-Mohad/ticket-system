# OOP Enhancement Documentation

## Overview
This document describes the Object-Oriented Programming (OOP) enhancements made to the Ticket System backend. All changes maintain **100% backward compatibility** with existing functionality while introducing proper OOP principles.

---

## 1. ABSTRACTION

### 1.1 Abstract Base Classes

#### BaseEntity (model/base/BaseEntity.java)
- **Purpose**: Abstract base class for all domain entities
- **Features**:
  - Common fields: `id`, `createdAt`, `updatedAt`
  - Abstract method: `validate()` - forces subclasses to implement validation
  - Template method: `beforeSave()` - ensures validation before persistence
- **Demonstrates**: Abstraction, Template Method Pattern

#### Person (model/base/Person.java)
- **Purpose**: Abstract base class for all person-related entities
- **Features**:
  - Common person attributes: name, email, phone, address, etc.
  - Abstract methods: `getRole()`, `hasPermission()`
  - Email validation in setter
- **Demonstrates**: Abstraction, Inheritance, Encapsulation

#### BaseService (service/base/BaseService.java)
- **Purpose**: Abstract base class for all service classes
- **Features**:
  - Template method: `validateAndProcess()`
  - Hook methods: `beforeProcess()`, `afterProcess()`
  - Common utility methods for validation and logging
- **Demonstrates**: Abstraction, Template Method Pattern

#### BaseRepository (repository/base/BaseRepository.java)
- **Purpose**: Interface defining common CRUD operations
- **Features**:
  - Standard repository methods: save, findById, update, delete, etc.
- **Demonstrates**: Abstraction, Interface Segregation

---

## 2. INHERITANCE

### 2.1 User Hierarchy

```
BaseEntity (abstract)
    ↓
Person (abstract)
    ↓
    ├── Customer
    ├── Admin
    └── SupportAgent
```

#### Customer (model/users/Customer.java)
- **Extends**: Person
- **Additional Fields**: username, password, loyaltyPoints, membershipTier, preferences
- **Business Logic**: 
  - `addLoyaltyPoints()` - adds points and updates tier
  - `updateMembershipTier()` - automatically adjusts tier based on points
- **Demonstrates**: Inheritance, Encapsulation

#### Admin (model/users/Admin.java)
- **Extends**: Person
- **Additional Fields**: username, password, department, accessLevel, managedRoutes
- **Business Logic**:
  - `canManageRoute()` - checks route management permissions
  - Hierarchical permission system based on access level (1-5)
- **Demonstrates**: Inheritance, Encapsulation

#### SupportAgent (model/users/SupportAgent.java)
- **Extends**: Person
- **Additional Fields**: username, password, specialization, ticketsResolved, averageRating
- **Business Logic**:
  - `resolveTicket()` - increments resolved count
  - `updateRating()` - calculates running average
  - `canHandleTicket()` - checks specialization match
- **Demonstrates**: Inheritance, Encapsulation

---

## 3. POLYMORPHISM

### 3.1 Method Overriding

All user classes override abstract methods from Person:

```java
// Polymorphic behavior - different implementation for each role
@Override
public String getRole() {
    // Customer returns "CUSTOMER"
    // Admin returns "ADMIN"
    // SupportAgent returns "SUPPORT"
}

@Override
public boolean hasPermission(String permission) {
    // Each class has different permission sets
    // Customer: VIEW_FLIGHTS, BOOK_FLIGHT, etc.
    // Admin: All customer permissions + MANAGE_FLIGHTS, MANAGE_USERS, etc.
    // SupportAgent: VIEW_ALL_BOOKINGS, PROCESS_REFUNDS, etc.
}
```

### 3.2 Strategy Pattern - Payment Processing

#### PaymentStrategy Interface
```java
public interface PaymentStrategy {
    boolean processPayment(BigDecimal amount, PaymentDetails details);
    boolean validatePaymentDetails(PaymentDetails details);
    String getPaymentMethod();
    BigDecimal calculateProcessingFee(BigDecimal amount);
}
```

#### Implementations:
1. **CreditCardPaymentStrategy**
   - Processing fee: 2.9% + $0.30
   - Validates card number using Luhn algorithm
   - Validates CVV (3-4 digits)
   - 95% success rate simulation

2. **DebitCardPaymentStrategy**
   - Processing fee: 1.5% + $0.25
   - Validates PIN (4 digits)
   - 92% success rate simulation

3. **WalletPaymentStrategy**
   - Processing fee: 1% (max $5.00)
   - Validates OTP (6 digits)
   - 98% success rate simulation

**Usage in EnhancedPaymentService**:
```java
PaymentStrategy strategy = getPaymentStrategy(paymentMethod);
boolean success = strategy.processPayment(amount, details); // Polymorphism!
```

### 3.3 Strategy Pattern - Discount Calculation

#### DiscountStrategy Interface
```java
public interface DiscountStrategy {
    BigDecimal calculateDiscount(BigDecimal amount, BigDecimal value);
    boolean canApplyDiscount(BigDecimal amount, BigDecimal minPurchase);
    String getDiscountType();
    BigDecimal applyDiscountCap(BigDecimal discount, BigDecimal maxDiscount);
}
```

#### Implementations:
1. **PercentageDiscountStrategy**
   - Calculates percentage-based discounts (0-100%)
   - Applies maximum discount cap

2. **FixedAmountDiscountStrategy**
   - Applies fixed dollar amount discounts
   - Ensures discount doesn't exceed original amount

**Usage in EnhancedPaymentService**:
```java
DiscountStrategy strategy = getDiscountStrategy(discountType);
BigDecimal discount = strategy.calculateDiscount(amount, value); // Polymorphism!
```

### 3.4 Strategy Pattern - Notification Delivery

#### NotificationStrategy Interface
```java
public interface NotificationStrategy {
    boolean sendNotification(String recipient, String subject, String message);
    boolean validateRecipient(String recipient);
    String getChannelName();
    boolean isChannelAvailable();
}
```

#### Implementations:
1. **EmailNotificationStrategy**
   - Validates email format
   - 99% delivery success rate

2. **SmsNotificationStrategy**
   - Validates phone number format
   - Truncates messages to 160 characters
   - 97% delivery success rate

3. **PushNotificationStrategy**
   - Validates device token
   - 95% delivery success rate

**Usage in EnhancedNotificationService**:
```java
NotificationStrategy strategy = getNotificationStrategy(channel);
boolean sent = strategy.sendNotification(recipient, subject, message); // Polymorphism!
```

---

## 4. ENCAPSULATION

### 4.1 Data Hiding

All entity classes use **private fields** with **public getters/setters**:

```java
public class Customer extends Person {
    private String username;        // Private field
    private String password;        // Private field
    private int loyaltyPoints;      // Private field
    
    // Public getter with validation
    public String getUsername() {
        return username;
    }
    
    // Public setter with validation
    public void setUsername(String username) {
        if (username == null || username.length() < 3) {
            throw new IllegalArgumentException("Username must be at least 3 characters");
        }
        this.username = username;
    }
}
```

### 4.2 Validation in Setters

All setters include validation logic:

- **Email validation**: Regex pattern matching
- **Password validation**: Minimum length requirements
- **Phone validation**: Format checking
- **Range validation**: Access levels, ratings, etc.

### 4.3 Immutable Collections

Methods return **copies** of internal collections to prevent external modification:

```java
public Set<String> getPreferences() {
    return new HashSet<>(preferences); // Return copy, not reference
}
```

### 4.4 Private Helper Methods

Business logic is encapsulated in private methods:

```java
private void updateMembershipTier() {
    // Internal logic hidden from external access
    if (loyaltyPoints >= 10000) {
        this.membershipTier = "platinum";
    }
    // ...
}
```

---

## 5. DESIGN PATTERNS IMPLEMENTED

### 5.1 Strategy Pattern
- **Payment processing**: 3 strategies (Credit Card, Debit Card, Wallet)
- **Discount calculation**: 2 strategies (Percentage, Fixed Amount)
- **Notification delivery**: 3 strategies (Email, SMS, Push)

### 5.2 Factory Pattern
- **UserFactory**: Creates appropriate user type based on role
- Centralizes object creation logic
- Ensures consistent initialization

```java
Person user = UserFactory.createUser("CUSTOMER", username, password, email, fullName);
// Returns Customer instance polymorphically as Person
```

### 5.3 Adapter Pattern
- **UserAdapter**: Bridges old User model with new Person hierarchy
- Maintains backward compatibility
- Allows gradual migration

```java
Person person = UserAdapter.toPersonModel(oldUser);
User oldUser = UserAdapter.toUserModel(person);
```

### 5.4 Template Method Pattern
- **BaseEntity.beforeSave()**: Validates before saving
- **BaseService.validateAndProcess()**: Common processing workflow

---

## 6. BACKWARD COMPATIBILITY

### 6.1 Adapter Pattern Usage

The **UserAdapter** ensures existing code continues to work:

```java
// Old code still works
User user = authService.login(username, password);

// Can be converted to new model when needed
Person person = UserAdapter.toPersonModel(user);
boolean hasPermission = person.hasPermission("MANAGE_FLIGHTS");
```

### 6.2 Parallel Services

New enhanced services work alongside existing ones:

- **PaymentService** (original) - Still functional
- **EnhancedPaymentService** (new) - Uses Strategy pattern
- **NotificationService** (original) - Still functional
- **EnhancedNotificationService** (new) - Uses Strategy pattern

### 6.3 No Breaking Changes

- All existing controllers continue to work
- All existing repositories continue to work
- Database schema unchanged
- API endpoints unchanged

---

## 7. USAGE EXAMPLES

### 7.1 Creating Users with Factory

```java
// Create customer
Customer customer = UserFactory.createCustomer(
    "john_doe", "password123", "john@example.com", 
    "John Doe", "+1234567890"
);

// Create admin with access level
Admin admin = UserFactory.createAdmin(
    "admin_user", "securepass", "admin@example.com",
    "Admin User", "Operations", 5
);

// Create support agent with specialization
SupportAgent agent = UserFactory.createSupportAgent(
    "support_agent", "password", "support@example.com",
    "Support Agent", "booking"
);
```

### 7.2 Processing Payments with Strategy

```java
// Prepare payment details
PaymentDetails details = new PaymentDetails();
details.addDetail("cardNumber", "4111111111111111");
details.addDetail("cvv", "123");
details.addDetail("expiryDate", "12/25");
details.addDetail("cardHolderName", "John Doe");
details.addDetail("cardLastFour", "1111");

// Process payment - strategy selected automatically
Payment payment = enhancedPaymentService.processPayment(
    bookingId, 
    "CREDIT_CARD",  // Strategy selected based on this
    amount, 
    details
);
```

### 7.3 Sending Multi-Channel Notifications

```java
// Send through multiple channels
List<String> channels = List.of("EMAIL", "SMS", "PUSH");
Map<String, Boolean> results = enhancedNotificationService
    .sendMultiChannelNotification(
        channels, 
        recipient, 
        "Flight Reminder", 
        "Your flight departs in 2 hours"
    );

// Send with fallback
boolean sent = enhancedNotificationService
    .sendNotificationWithFallback(
        channels,  // Tries each until one succeeds
        recipient,
        subject,
        message
    );
```

### 7.4 Checking Permissions Polymorphically

```java
Person user = UserAdapter.toPersonModel(currentUser);

// Polymorphic permission checking
if (user.hasPermission("MANAGE_FLIGHTS")) {
    // Different behavior for Customer, Admin, SupportAgent
    // Customer: false
    // Admin: true
    // SupportAgent: false
}
```

---

## 8. BENEFITS OF OOP ENHANCEMENTS

### 8.1 Maintainability
- **Single Responsibility**: Each class has one clear purpose
- **DRY Principle**: Common code in base classes
- **Easy to extend**: Add new user types, payment methods, notification channels

### 8.2 Flexibility
- **Strategy Pattern**: Swap implementations at runtime
- **Polymorphism**: Write code that works with any user type
- **Factory Pattern**: Centralized object creation

### 8.3 Testability
- **Interface-based**: Easy to mock for testing
- **Encapsulation**: Test internal logic through public methods
- **Validation**: Built into setters, easy to test

### 8.4 Scalability
- **Add new payment methods**: Implement PaymentStrategy
- **Add new user roles**: Extend Person class
- **Add new notification channels**: Implement NotificationStrategy

---

## 9. MIGRATION GUIDE

### 9.1 Gradual Migration Strategy

1. **Phase 1**: Use adapters to convert between old and new models
2. **Phase 2**: Update controllers to use enhanced services
3. **Phase 3**: Migrate repositories to use new models
4. **Phase 4**: Remove old models and adapters

### 9.2 Example Migration

**Before (Old Code)**:
```java
@PostMapping("/payment")
public Payment processPayment(@RequestBody PaymentRequest request) {
    return paymentService.processPayment(
        request.getBookingId(),
        request.getPaymentMethod(),
        request.getAmount(),
        request.getCardLastFour()
    );
}
```

**After (New Code)**:
```java
@PostMapping("/payment")
public Payment processPayment(@RequestBody PaymentRequest request) {
    PaymentDetails details = new PaymentDetails();
    details.addDetail("cardNumber", request.getCardNumber());
    details.addDetail("cvv", request.getCvv());
    details.addDetail("expiryDate", request.getExpiryDate());
    details.addDetail("cardHolderName", request.getCardHolderName());
    details.addDetail("cardLastFour", request.getCardLastFour());
    
    return enhancedPaymentService.processPayment(
        request.getBookingId(),
        request.getPaymentMethod(),
        request.getAmount(),
        details
    );
}
```

---

## 10. SUMMARY

### OOP Principles Demonstrated:

✅ **Abstraction**
- BaseEntity, Person, BaseService, BaseRepository
- Abstract methods force implementation in subclasses
- Interfaces define contracts

✅ **Inheritance**
- Person → Customer, Admin, SupportAgent
- BaseEntity → Person → User types
- Code reuse through inheritance hierarchy

✅ **Polymorphism**
- Method overriding (getRole, hasPermission, validate)
- Strategy pattern (Payment, Discount, Notification)
- Interface-based programming

✅ **Encapsulation**
- Private fields with public getters/setters
- Validation in setters
- Private helper methods
- Immutable collection returns

### Design Patterns:
- ✅ Strategy Pattern
- ✅ Factory Pattern
- ✅ Adapter Pattern
- ✅ Template Method Pattern

### Backward Compatibility:
- ✅ All existing functionality preserved
- ✅ No breaking changes
- ✅ Gradual migration possible
- ✅ Adapters bridge old and new code

---

## 11. FILE STRUCTURE

```
src/main/java/com/example/demo/
├── model/
│   ├── base/
│   │   ├── BaseEntity.java          (Abstraction)
│   │   └── Person.java               (Abstraction, Inheritance)
│   ├── users/
│   │   ├── Customer.java             (Inheritance, Polymorphism)
│   │   ├── Admin.java                (Inheritance, Polymorphism)
│   │   └── SupportAgent.java         (Inheritance, Polymorphism)
│   └── [existing models...]
├── service/
│   ├── base/
│   │   └── BaseService.java          (Abstraction, Template Method)
│   ├── strategy/
│   │   ├── PaymentStrategy.java      (Strategy Pattern)
│   │   ├── CreditCardPaymentStrategy.java
│   │   ├── DebitCardPaymentStrategy.java
│   │   ├── WalletPaymentStrategy.java
│   │   ├── DiscountStrategy.java     (Strategy Pattern)
│   │   ├── PercentageDiscountStrategy.java
│   │   ├── FixedAmountDiscountStrategy.java
│   │   ├── NotificationStrategy.java (Strategy Pattern)
│   │   ├── EmailNotificationStrategy.java
│   │   ├── SmsNotificationStrategy.java
│   │   ├── PushNotificationStrategy.java
│   │   └── PaymentDetails.java
│   ├── EnhancedPaymentService.java   (Uses Strategy Pattern)
│   ├── EnhancedNotificationService.java (Uses Strategy Pattern)
│   └── [existing services...]
├── repository/
│   ├── base/
│   │   └── BaseRepository.java       (Abstraction)
│   └── [existing repositories...]
├── factory/
│   └── UserFactory.java              (Factory Pattern)
└── adapter/
    └── UserAdapter.java              (Adapter Pattern)
```

---

**All enhancements maintain 100% backward compatibility while introducing proper OOP principles!**
