package com.skydesk.repository;

import com.skydesk.model.User;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository {
  Optional<User> findByUsername(String username);

  Optional<User> findByEmail(String email);

  Optional<User> findById(UUID id);

  User save(User user);

  void update(User user);

  void deleteById(UUID id);

  boolean existsByUsername(String username);

  boolean existsByEmail(String email);
}
