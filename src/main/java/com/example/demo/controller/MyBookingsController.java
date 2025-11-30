package com.example.demo.controller;

import com.example.demo.model.Booking;
import com.example.demo.model.User;
import com.example.demo.service.BookingService;
import javafx.fxml.FXML;
import javafx.fxml.FXMLLoader;
import javafx.geometry.Pos;
import javafx.scene.Parent;
import javafx.scene.Scene;
import javafx.scene.control.*;
import javafx.scene.layout.HBox;
import javafx.scene.layout.VBox;
import javafx.stage.Stage;

import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.List;

public class MyBookingsController {

    @FXML
    private VBox bookingsContainer;
    @FXML
    private Label noBookingsLabel;

    private User currentUser;
    private Stage primaryStage;
    private BookingService bookingService;

    public void setUser(User user) {
        this.currentUser = user;
    }

    public void setPrimaryStage(Stage primaryStage) {
        this.primaryStage = primaryStage;
    }

    @FXML
    public void initialize() {
        bookingService = new BookingService();
    }

    public void loadBookings() {
        if (currentUser == null)
            return;

        List<Booking> bookings = bookingService.getUserBookings(currentUser.getId());
        displayBookings(bookings);
    }

    private void displayBookings(List<Booking> bookings) {
        if (bookingsContainer == null)
            return;

        bookingsContainer.getChildren().clear();

        if (bookings.isEmpty()) {
            if (noBookingsLabel != null) {
                noBookingsLabel.setText("No bookings found. Start by searching for flights!");
                noBookingsLabel.setVisible(true);
            }
            return;
        }

        if (noBookingsLabel != null) {
            noBookingsLabel.setVisible(false);
        }

        for (Booking booking : bookings) {
            bookingsContainer.getChildren().add(createBookingCard(booking));
        }
    }

    private VBox createBookingCard(Booking booking) {
        VBox card = new VBox(15);
        card.getStyleClass().add("card");

        // Top row with status and actions
        HBox topRow = new HBox(20);
        topRow.setAlignment(Pos.CENTER_LEFT);

        if (booking.getFlight() != null) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd, yyyy HH:mm");
            Label flightInfo = new Label(String.format("%s → %s | Flight: %s | %s",
                    booking.getFlight().getOrigin(),
                    booking.getFlight().getDestination(),
                    booking.getFlight().getFlightNumber(),
                    booking.getFlight().getDepartureTime().format(formatter)));
            flightInfo.getStyleClass().add("title-4");
            topRow.getChildren().add(flightInfo);
        }

        HBox.setHgrow(topRow, javafx.scene.layout.Priority.ALWAYS);

        Label statusBadge = new Label(booking.getStatus().toUpperCase());
        statusBadge.getStyleClass().add("badge");
        if ("confirmed".equals(booking.getStatus())) {
            statusBadge.getStyleClass().add("badge-success");
        } else if ("cancelled".equals(booking.getStatus())) {
            statusBadge.getStyleClass().add("badge-danger");
        } else {
            statusBadge.getStyleClass().add("badge-warning");
        }

        topRow.getChildren().add(statusBadge);
        card.getChildren().add(topRow);

        card.getChildren().add(new Separator());

        // Booking details
        HBox detailsRow = new HBox(30);

        VBox passengerInfo = new VBox(5);
        Label passengerLabel = new Label("Passenger");
        passengerLabel.getStyleClass().add("text-caption");
        Label passengerName = new Label(booking.getPassengerName());
        passengerName.getStyleClass().add("text-bold");
        passengerInfo.getChildren().addAll(passengerLabel, passengerName);

        VBox seatInfo = new VBox(5);
        Label seatLabel = new Label("Seat");
        seatLabel.getStyleClass().add("text-caption");
        Label seatNumber = new Label(booking.getSeatNumber());
        seatNumber.getStyleClass().add("text-bold");
        seatInfo.getChildren().addAll(seatLabel, seatNumber);

        VBox priceInfo = new VBox(5);
        Label priceLabel = new Label("Total Price");
        priceLabel.getStyleClass().add("text-caption");
        Label price = new Label("$" + String.format("%.2f", booking.getTotalPrice()));
        price.getStyleClass().addAll("title-4", "accent");
        priceInfo.getChildren().addAll(priceLabel, price);

        DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("MMM dd, yyyy");
        VBox dateInfo = new VBox(5);
        Label dateLabel = new Label("Booking Date");
        dateLabel.getStyleClass().add("text-caption");
        Label bookingDate = new Label(booking.getBookingDate().format(dateFormatter));
        bookingDate.getStyleClass().add("text-bold");
        dateInfo.getChildren().addAll(dateLabel, bookingDate);

        detailsRow.getChildren().addAll(passengerInfo, seatInfo, priceInfo, dateInfo);
        HBox.setHgrow(detailsRow, javafx.scene.layout.Priority.ALWAYS);
        card.getChildren().add(detailsRow);

        // Action buttons
        if ("confirmed".equals(booking.getStatus())) {
            HBox actionsRow = new HBox(10);
            actionsRow.setAlignment(Pos.CENTER_RIGHT);
            Button cancelButton = new Button("Cancel Booking");
            cancelButton.getStyleClass().add("btn-danger");
            cancelButton.setOnAction(e -> handleCancelBooking(booking));
            actionsRow.getChildren().add(cancelButton);
            card.getChildren().add(new Separator());
            card.getChildren().add(actionsRow);
        }

        return card;
    }

    private void handleCancelBooking(Booking booking) {
        Alert alert = new Alert(Alert.AlertType.CONFIRMATION);
        alert.setTitle("Cancel Booking");
        alert.setHeaderText("Are you sure you want to cancel this booking?");
        alert.setContentText("Booking ID: " + booking.getId() + "\nFlight: " +
                booking.getFlight().getFlightNumber());

        alert.showAndWait().ifPresent(response -> {
            if (response == ButtonType.OK) {
                boolean success = bookingService.cancelBooking(booking.getId());
                if (success) {
                    loadBookings(); // Refresh the list
                    showAlert("Success", "Booking cancelled successfully!");
                } else {
                    showAlert("Error", "Failed to cancel booking. Please try again.");
                }
            }
        });
    }

    @FXML
    private void handleBack() {
        navigateToDashboard();
    }

    private void navigateToDashboard() {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/dashboard-view.fxml"));
            Parent root = loader.load();

            DashboardController controller = loader.getController();
            controller.setUser(currentUser);
            controller.setPrimaryStage(primaryStage);
            controller.updateWelcomeMessage();

            Scene scene = new Scene(root, 1400, 900);
            primaryStage.setScene(scene);
            primaryStage.setTitle("TicketFlow - Dashboard");
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    private void showAlert(String title, String message) {
        Alert alert = new Alert(Alert.AlertType.INFORMATION);
        alert.setTitle(title);
        alert.setHeaderText(null);
        alert.setContentText(message);
        alert.showAndWait();
    }
}
