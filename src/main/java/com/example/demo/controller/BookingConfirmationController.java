package com.example.demo.controller;

import com.example.demo.model.Booking;
import com.example.demo.model.User;
import javafx.fxml.FXML;
import javafx.fxml.FXMLLoader;
import javafx.scene.Parent;
import javafx.scene.Scene;
import javafx.scene.control.Label;
import javafx.stage.Stage;

import java.io.IOException;
import java.time.format.DateTimeFormatter;

public class BookingConfirmationController {

    @FXML private Label confirmationNumberLabel;
    @FXML private Label flightInfoLabel;
    @FXML private Label passengerInfoLabel;
    @FXML private Label seatInfoLabel;
    @FXML private Label priceLabel;
    @FXML private Label bookingDateLabel;

    private User currentUser;
    private Stage primaryStage;
    private Booking booking;

    public void setUser(User user) {
        this.currentUser = user;
    }

    public void setPrimaryStage(Stage primaryStage) {
        this.primaryStage = primaryStage;
    }

    public void setBooking(Booking booking) {
        this.booking = booking;
        displayBookingDetails();
    }

    private void displayBookingDetails() {
        if (booking == null) return;

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd, yyyy HH:mm");
        DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("MMM dd, yyyy");

        confirmationNumberLabel.setText("Confirmation #: " + String.format("%06d", booking.getId()));

        if (booking.getFlight() != null) {
            String flightInfo = String.format("%s → %s\nFlight: %s\nDeparture: %s | Arrival: %s",
                    booking.getFlight().getOrigin(),
                    booking.getFlight().getDestination(),
                    booking.getFlight().getFlightNumber(),
                    booking.getFlight().getDepartureTime().format(formatter),
                    booking.getFlight().getArrivalTime().format(formatter));
            flightInfoLabel.setText(flightInfo);
        }

        String passengerInfo = String.format("%s\n%s\n%s",
                booking.getPassengerName(),
                booking.getPassengerEmail(),
                booking.getPassengerPhone());
        passengerInfoLabel.setText(passengerInfo);

        seatInfoLabel.setText("Seat: " + booking.getSeatNumber());
        priceLabel.setText("$" + String.format("%.2f", booking.getTotalPrice()));
        bookingDateLabel.setText("Booking Date: " + booking.getBookingDate().format(dateFormatter));
    }

    @FXML
    private void handleViewBookings() {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/my-bookings-view.fxml"));
            Parent root = loader.load();

            MyBookingsController controller = loader.getController();
            controller.setUser(currentUser);
            controller.setPrimaryStage(primaryStage);
            controller.loadBookings();

            Scene scene = new Scene(root, 1200, 800);
            primaryStage.setScene(scene);
            primaryStage.setTitle("SkyBook Airlines - My Bookings");
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    @FXML
    private void handleBackToDashboard() {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/dashboard-view.fxml"));
            Parent root = loader.load();

            DashboardController controller = loader.getController();
            controller.setUser(currentUser);
            controller.setPrimaryStage(primaryStage);
            controller.updateWelcomeMessage();

            Scene scene = new Scene(root, 1200, 800);
            primaryStage.setScene(scene);
            primaryStage.setTitle("SkyBook Airlines - Dashboard");
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}

