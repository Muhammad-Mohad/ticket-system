package com.example.demo.repository.base;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Base repository interface
 * Demonstrates: Abstraction, Polymorphism
 */
public interface BaseRepository<T> {

  /**
   * Save entity
   * 
   * @param entity Entity to save
   * @return Saved entity
   */
  T save(T entity);

  /**
   * Find entity by ID
   * 
   * @param id Entity ID
   * @return Optional containing entity if found
   */
  Optional<T> findById(UUID id);

  /**
   * Find all entities
   * 
   * @return List of all entities
   */
  List<T> findAll();

  /**
   * Update entity
   * 
   * @param entity Entity to update
   * @return Updated entity
   */
  T update(T entity);

  /**
   * Delete entity by ID
   * 
   * @param id Entity ID
   * @return true if deleted successfully
   */
  boolean deleteById(UUID id);

  /**
   * Check if entity exists by ID
   * 
   * @param id Entity ID
   * @return true if exists
   */
  boolean existsById(UUID id);

  /**
   * Count all entities
   * 
   * @return Total count
   */
  long count();
}
