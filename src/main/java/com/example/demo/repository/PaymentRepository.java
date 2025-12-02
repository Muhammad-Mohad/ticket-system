package com.example.demo.repository;

import com.example.demo.model.Payment;
import java.util.Optional;
import java.util.UUID;
import java.util.List;

public interface PaymentRepository {
  Payment save(Payment payment);

  Optional<Payment> findById(UUID id);

  Optional<Payment> findByTransactionId(UUID transactionId);

  List<Payment> findByBookingId(UUID bookingId);

  void updateStatus(UUID id, String status);
}
