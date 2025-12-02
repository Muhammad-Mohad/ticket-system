# OOP Architecture Diagram

## Class Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│                      ABSTRACTION LAYER                       │
└─────────────────────────────────────────────────────────────┘

                        BaseEntity (abstract)
                              │
                    ┌─────────┴─────────┐
                    │  Common Fields:   │
                    │  - id             │
                    │  - createdAt      │
                    │  - updatedAt      │
                    │                   │
                    │  Abstract:        │
                    │  - validate()     │
                    └─────────┬─────────┘
                              │
                              ▼
                        Person (abstract)
                              │
                    ┌─────────┴─────────┐
                    │  Common Fields:   │
                    │  - fullName       │
                    │  - email          │
                    │  - phoneNumber    │
                    │  - address        │
                    │  - city           │
                    │  - country        │
                    │  - dateOfBirth    │
                    │  - gender         │
                    │                   │
                    │  Abstract:        │
                    │  - getRole()      │
                    │  - hasPermission()│
                    └─────────┬─────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
  ┌──────────┐          ┌──────────┐          ┌──────────┐
  │ Customer │          │  Admin   │          │ Support  │
  │          │          │          │          │  Agent   │
  ├──────────┤          ├──────────┤          ├──────────┤
  │ username │          │ username │          │ username │
  │ password │          │ password │          │ password │
  │ loyalty  │          │ dept     │          │ special  │
  │ Points   │          │ access   │          │ ization  │
  │ tier     │          │ Level    │          │ tickets  │
  │          │          │          │          │ Resolved │
  └──────────┘          └──────────┘          └──────────┘

┌─────────────────────────────────────────────────────────────┐
│                      INHERITANCE LAYER                       │
└─────────────────────────────────────────────────────────────┘
```

## Strategy Pattern - Payment Processing

```
┌─────────────────────────────────────────────────────────────┐
│                    POLYMORPHISM LAYER                        │
└─────────────────────────────────────────────────────────────┘

              PaymentStrategy (interface)
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
  ┌──────────┐  ┌──────────┐  ┌──────────┐
  │  Credit  │  │  Debit   │  │  Wallet  │
  │   Card   │  │   Card   │  │          │
  ├──────────┤  ├──────────┤  ├──────────┤
  │ Fee:     │  │ Fee:     │  │ Fee:     │
  │ 2.9% +   │  │ 1.5% +   │  │ 1%       │
  │ $0.30    │  │ $0.25    │  │ (max $5) │
  │          │  │          │  │          │
  │ Validate:│  │ Validate:│  │ Validate:│
  │ - Luhn   │  │ - PIN    │  │ - OTP    │
  │ - CVV    │  │          │  │          │
  └──────────┘  └──────────┘  └──────────┘

        EnhancedPaymentService
                │
                ├─ Map<String, PaymentStrategy>
                │
                └─ processPayment(method, amount, details)
                        │
                        └─► Selects strategy at runtime
                            (Polymorphism!)
```

## Strategy Pattern - Discount Calculation

```
              DiscountStrategy (interface)
                      │
        ┌─────────────┴─────────────┐
        │                           │
        ▼                           ▼
  ┌──────────┐              ┌──────────┐
  │Percentage│              │  Fixed   │
  │          │              │  Amount  │
  ├──────────┤              ├──────────┤
  │ Calculate│              │ Calculate│
  │ % of     │              │ Exact    │
  │ amount   │              │ amount   │
  │          │              │          │
  │ Apply    │              │ Apply    │
  │ max cap  │              │ max cap  │
  └──────────┘              └──────────┘

        EnhancedPaymentService
                │
                ├─ Map<String, DiscountStrategy>
                │
                └─ calculateDiscount(code, amount)
                        │
                        └─► Selects strategy at runtime
                            (Polymorphism!)
```

## Strategy Pattern - Notification Delivery

```
           NotificationStrategy (interface)
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
  ┌──────────┐  ┌──────────┐  ┌──────────┐
  │  Email   │  │   SMS    │  │   Push   │
  │          │  │          │  │          │
  ├──────────┤  ├──────────┤  ├──────────┤
  │ Validate:│  │ Validate:│  │ Validate:│
  │ Email    │  │ Phone    │  │ Device   │
  │ format   │  │ format   │  │ token    │
  │          │  │          │  │          │
  │ Success: │  │ Truncate │  │ Success: │
  │ 99%      │  │ to 160   │  │ 95%      │
  │          │  │ chars    │  │          │
  │          │  │ Success: │  │          │
  │          │  │ 97%      │  │          │
  └──────────┘  └──────────┘  └──────────┘

      EnhancedNotificationService
                │
                ├─ Map<String, NotificationStrategy>
                │
                └─ sendNotification(channel, recipient, message)
                        │
                        └─► Selects strategy at runtime
                            (Polymorphism!)
```

## Factory Pattern - User Creation

```
┌─────────────────────────────────────────────────────────────┐
│                    ENCAPSULATION LAYER                       │
└─────────────────────────────────────────────────────────────┘

                      UserFactory
                           │
                           │
        createUser(role, username, password, ...)
                           │
                ┌──────────┼──────────┐
                │          │          │
            role ==    role ==    role ==
           "CUSTOMER" "ADMIN"   "SUPPORT"
                │          │          │
                ▼          ▼          ▼
          new Customer  new Admin  new SupportAgent
                │          │          │
                └──────────┴──────────┘
                           │
                    return Person
                  (Polymorphic return!)
```

## Adapter Pattern - Backward Compatibility

```
┌─────────────────────────────────────────────────────────────┐
│                    COMPATIBILITY LAYER                       │
└─────────────────────────────────────────────────────────────┘

    Old Code                    Adapter                  New Code
       │                           │                         │
       │                           │                         │
   User (old)  ──────────►  UserAdapter  ◄──────────  Person (new)
       │                           │                         │
       │                           │                         │
       │                    toPersonModel()                  │
       │                           │                         │
       │                    toUserModel()                    │
       │                           │                         │
       │                    hasPermission()                  │
       │                           │                         │
       │                    validateUser()                   │
       │                           │                         │
       ▼                           ▼                         ▼
  Existing code              Bridges both              New OOP code
  still works!               implementations            with patterns!
```

## Service Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      SERVICE LAYER                           │
└─────────────────────────────────────────────────────────────┘

                    BaseService<T> (abstract)
                            │
                ┌───────────┴───────────┐
                │                       │
                │  Template Methods:    │
                │  - validateAndProcess()│
                │  - beforeProcess()    │
                │  - afterProcess()     │
                │                       │
                │  Abstract:            │
                │  - validateEntity()   │
                │  - getEntityName()    │
                └───────────┬───────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
  AdminService    EnhancedPaymentService  EnhancedNotificationService
  (can extend)         (uses)                   (uses)
                       │                         │
                       ├─ PaymentStrategy        ├─ NotificationStrategy
                       └─ DiscountStrategy       │
```

## Complete Flow Example

```
┌─────────────────────────────────────────────────────────────┐
│              COMPLETE PAYMENT FLOW EXAMPLE                   │
└─────────────────────────────────────────────────────────────┘

1. User Creation (Factory Pattern)
   ─────────────────────────────────
   UserFactory.createCustomer(...)
         │
         └─► Customer extends Person extends BaseEntity
                                    (Inheritance!)

2. Permission Check (Polymorphism)
   ────────────────────────────────
   customer.hasPermission("BOOK_FLIGHT")
         │
         └─► Overridden method in Customer class
                                    (Polymorphism!)

3. Payment Processing (Strategy Pattern)
   ───────────────────────────────────────
   enhancedPaymentService.processPayment(...)
         │
         ├─► Selects PaymentStrategy based on method
         │                          (Strategy Pattern!)
         ├─► strategy.processPayment(...)
         │                          (Polymorphism!)
         └─► strategy.calculateProcessingFee(...)
                                    (Polymorphism!)

4. Discount Application (Strategy Pattern)
   ────────────────────────────────────────
   enhancedPaymentService.calculateDiscount(...)
         │
         ├─► Selects DiscountStrategy based on type
         │                          (Strategy Pattern!)
         ├─► strategy.calculateDiscount(...)
         │                          (Polymorphism!)
         └─► strategy.applyDiscountCap(...)
                                    (Polymorphism!)

5. Notification Sending (Strategy Pattern)
   ────────────────────────────────────────
   enhancedNotificationService.sendNotification(...)
         │
         ├─► Selects NotificationStrategy based on channel
         │                          (Strategy Pattern!)
         └─► strategy.sendNotification(...)
                                    (Polymorphism!)
```

## OOP Principles in Action

```
┌─────────────────────────────────────────────────────────────┐
│                  OOP PRINCIPLES MAPPING                      │
└─────────────────────────────────────────────────────────────┘

ABSTRACTION
├─ BaseEntity (abstract class)
├─ Person (abstract class)
├─ BaseService (abstract class)
├─ PaymentStrategy (interface)
├─ DiscountStrategy (interface)
└─ NotificationStrategy (interface)

INHERITANCE
├─ BaseEntity → Person → Customer
├─ BaseEntity → Person → Admin
└─ BaseEntity → Person → SupportAgent

POLYMORPHISM
├─ Method Overriding:
│  ├─ getRole() - different in each user class
│  ├─ hasPermission() - different in each user class
│  └─ validate() - different in each entity
│
└─ Interface Implementation:
   ├─ PaymentStrategy → 3 implementations
   ├─ DiscountStrategy → 2 implementations
   └─ NotificationStrategy → 3 implementations

ENCAPSULATION
├─ Private fields in all classes
├─ Public getters/setters with validation
├─ Private helper methods
└─ Immutable collection returns
```

---

**This architecture demonstrates all OOP principles required for your course!**
