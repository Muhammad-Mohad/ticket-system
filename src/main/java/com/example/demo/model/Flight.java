package com.example.demo.model;

import java.util.UUID;
import java.time.LocalDateTime;

public class Flight {
    private UUID id;
    private String flightNumber;
    private String origin;
    private String destination;
    private LocalDateTime departureTime;
    private LocalDateTime arrivalTime;
    private java.math.BigDecimal price; // Base price (usually economy)
    private int totalSeats;
    private int availableSeats;
    private String aircraftType;
    private String airline;

    // Class-based pricing
    private java.math.BigDecimal economyPrice;
    private java.math.BigDecimal businessPrice;
    private java.math.BigDecimal firstClassPrice;

    public Flight() {
    }

    public Flight(UUID id, String flightNumber, String origin, String destination,
            LocalDateTime departureTime, LocalDateTime arrivalTime,
            java.math.BigDecimal price, int totalSeats, int availableSeats,
            String aircraftType, String airline) {
        this.id = id;
        this.flightNumber = flightNumber;
        this.origin = origin;
        this.destination = destination;
        this.departureTime = departureTime;
        this.arrivalTime = arrivalTime;
        this.price = price;
        this.totalSeats = totalSeats;
        this.availableSeats = availableSeats;
        this.aircraftType = aircraftType;
        this.airline = airline;
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getFlightNumber() {
        return flightNumber;
    }

    public void setFlightNumber(String flightNumber) {
        this.flightNumber = flightNumber;
    }

    public String getOrigin() {
        return origin;
    }

    public void setOrigin(String origin) {
        this.origin = origin;
    }

    public String getDestination() {
        return destination;
    }

    public void setDestination(String destination) {
        this.destination = destination;
    }

    public LocalDateTime getDepartureTime() {
        return departureTime;
    }

    public void setDepartureTime(LocalDateTime departureTime) {
        this.departureTime = departureTime;
    }

    public LocalDateTime getArrivalTime() {
        return arrivalTime;
    }

    public void setArrivalTime(LocalDateTime arrivalTime) {
        this.arrivalTime = arrivalTime;
    }

    public java.math.BigDecimal getPrice() {
        return price;
    }

    public void setPrice(java.math.BigDecimal price) {
        this.price = price;
    }

    public int getTotalSeats() {
        return totalSeats;
    }

    public void setTotalSeats(int totalSeats) {
        this.totalSeats = totalSeats;
    }

    public int getAvailableSeats() {
        return availableSeats;
    }

    public void setAvailableSeats(int availableSeats) {
        this.availableSeats = availableSeats;
    }

    public String getAircraftType() {
        return aircraftType;
    }

    public void setAircraftType(String aircraftType) {
        this.aircraftType = aircraftType;
    }

    public String getAirline() {
        return airline;
    }

    public void setAirline(String airline) {
        this.airline = airline;
    }

    public java.math.BigDecimal getEconomyPrice() {
        return economyPrice;
    }

    public void setEconomyPrice(java.math.BigDecimal economyPrice) {
        this.economyPrice = economyPrice;
    }

    public java.math.BigDecimal getBusinessPrice() {
        return businessPrice;
    }

    public void setBusinessPrice(java.math.BigDecimal businessPrice) {
        this.businessPrice = businessPrice;
    }

    public java.math.BigDecimal getFirstClassPrice() {
        return firstClassPrice;
    }

    public void setFirstClassPrice(java.math.BigDecimal firstClassPrice) {
        this.firstClassPrice = firstClassPrice;
    }

    public String getDuration() {
        if (departureTime != null && arrivalTime != null) {
            long hours = java.time.Duration.between(departureTime, arrivalTime).toHours();
            long minutes = java.time.Duration.between(departureTime, arrivalTime).toMinutes() % 60;
            return hours + "h " + minutes + "m";
        }
        return "N/A";
    }
}
