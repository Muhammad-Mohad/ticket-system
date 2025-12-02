package com.example.demo.repository;

import com.example.demo.model.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public class JdbcUserRepository implements UserRepository {

  private final JdbcTemplate jdbcTemplate;

  public JdbcUserRepository(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  private final RowMapper<User> userRowMapper = (rs, rowNum) -> {
    java.sql.Date dob = rs.getDate("date_of_birth");
    return new User(
        UUID.fromString(rs.getString("id")),
        rs.getString("username"),
        rs.getString("password"),
        rs.getString("email"),
        rs.getString("role"),
        rs.getString("full_name"),
        rs.getString("phone_number"),
        rs.getString("address"),
        rs.getString("city"),
        rs.getString("country"),
        dob != null ? dob.toLocalDate() : null,
        rs.getString("gender"));
  };

  @Override
  public Optional<User> findByUsername(String username) {
    String sql = "SELECT * FROM users WHERE username = ?";
    return jdbcTemplate.query(sql, userRowMapper, username).stream().findFirst();
  }

  @Override
  public Optional<User> findByEmail(String email) {
    String sql = "SELECT * FROM users WHERE email = ?";
    return jdbcTemplate.query(sql, userRowMapper, email).stream().findFirst();
  }

  @Override
  public Optional<User> findById(UUID id) {
    String sql = "SELECT * FROM users WHERE id = ?::uuid";
    return jdbcTemplate.query(sql, userRowMapper, id.toString()).stream().findFirst();
  }

  @Override
  public User save(User user) {
    if (user.getId() == null) {
      user.setId(UUID.randomUUID());
    }
    String sql = "INSERT INTO users (id, username, password, email, role, full_name, phone_number, address, city, country, date_of_birth, gender) VALUES (?::uuid, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    jdbcTemplate.update(sql,
        user.getId().toString(),
        user.getUsername(),
        user.getPassword(),
        user.getEmail(),
        user.getRole(),
        user.getFullName(),
        user.getPhoneNumber(),
        user.getAddress(),
        user.getCity(),
        user.getCountry(),
        user.getDateOfBirth(),
        user.getGender());
    return user;
  }

  @Override
  public void update(User user) {
    String sql = "UPDATE users SET username = ?, password = ?, email = ?, role = ?, full_name = ?, phone_number = ?, address = ?, city = ?, country = ?, date_of_birth = ?, gender = ? WHERE id = ?::uuid";
    jdbcTemplate.update(sql,
        user.getUsername(),
        user.getPassword(),
        user.getEmail(),
        user.getRole(),
        user.getFullName(),
        user.getPhoneNumber(),
        user.getAddress(),
        user.getCity(),
        user.getCountry(),
        user.getDateOfBirth(),
        user.getGender(),
        user.getId().toString());
  }

  @Override
  public void deleteById(UUID id) {
    String sql = "DELETE FROM users WHERE id = ?::uuid";
    jdbcTemplate.update(sql, id.toString());
  }

  @Override
  public boolean existsByUsername(String username) {
    String sql = "SELECT COUNT(*) FROM users WHERE username = ?";
    Integer count = jdbcTemplate.queryForObject(sql, Integer.class, username);
    return count != null && count > 0;
  }

  @Override
  public boolean existsByEmail(String email) {
    String sql = "SELECT COUNT(*) FROM users WHERE email = ?";
    Integer count = jdbcTemplate.queryForObject(sql, Integer.class, email);
    return count != null && count > 0;
  }
}
