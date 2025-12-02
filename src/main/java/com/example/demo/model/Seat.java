package com.example.demo.model;

import java.util.UUID;

public class Seat {
  private UUID id;
  private UUID flightId;
  private String seatNumber;
  private boolean isOccupied;
  private UUID bookingId;
  private String seatClass; // economy, business, first

  public Seat() {
  }

  public Seat(UUID id, UUID flightId, String seatNumber, boolean isOccupied, UUID bookingId, String seatClass) {
    this.id = id;
    this.flightId = flightId;
    this.seatNumber = seatNumber;
    this.isOccupied = isOccupied;
    this.bookingId = bookingId;
    this.seatClass = seatClass;
  }

  // Getters and Setters
  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public UUID getFlightId() {
    return flightId;
  }

  public void setFlightId(UUID flightId) {
    this.flightId = flightId;
  }

  public String getSeatNumber() {
    return seatNumber;
  }

  public void setSeatNumber(String seatNumber) {
    this.seatNumber = seatNumber;
  }

  public boolean isOccupied() {
    return isOccupied;
  }

  public void setOccupied(boolean occupied) {
    isOccupied = occupied;
  }

  public UUID getBookingId() {
    return bookingId;
  }

  public void setBookingId(UUID bookingId) {
    this.bookingId = bookingId;
  }

  public String getSeatClass() {
    return seatClass;
  }

  public void setSeatClass(String seatClass) {
    this.seatClass = seatClass;
  }
}
