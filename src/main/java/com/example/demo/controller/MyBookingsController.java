package com.example.demo.controller;

import com.example.demo.model.Booking;
import com.example.demo.model.User;
import com.example.demo.service.BookingService;
import javafx.fxml.FXML;
import javafx.fxml.FXMLLoader;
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

    @FXML private Label welcomeLabel;
    @FXML private VBox bookingsContainer;
    @FXML private Button backButton;
    @FXML private Label noBookingsLabel;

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
        if (currentUser != null) {
            welcomeLabel.setText("My Bookings - " + currentUser.getUsername());
        }
    }

    public void loadBookings() {
        if (currentUser == null) return;

        bookingsContainer.getChildren().clear();
        List<Booking> bookings = bookingService.getUserBookings(currentUser.getId());

        if (bookings.isEmpty()) {
            noBookingsLabel.setVisible(true);
            noBookingsLabel.setText("You don't have any bookings yet. Start searching for flights!");
            return;
        }

        noBookingsLabel.setVisible(false);

        for (Booking booking : bookings) {
            bookingsContainer.getChildren().add(createBookingCard(booking));
        }
    }

    private VBox createBookingCard(Booking booking) {
        VBox card = new VBox(15);
        card.getStyleClass().add("booking-card");
        card.setPrefWidth(1100);

        // Top row with status and actions
        HBox topRow = new HBox(20);
        topRow.setAlignment(javafx.geometry.Pos.CENTER_LEFT);

        if (booking.getFlight() != null) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd, yyyy HH:mm");
            Label flightInfo = new Label(String.format("%s → %s | Flight: %s | %s",
                    booking.getFlight().getOrigin(),
                    booking.getFlight().getDestination(),
                    booking.getFlight().getFlightNumber(),
                    booking.getFlight().getDepartureTime().format(formatter)));
            flightInfo.setStyle("-fx-font-size: 18px; -fx-font-weight: bold; -fx-text-fill: #2d3748;");
            topRow.getChildren().add(flightInfo);
        }

        HBox.setHgrow(topRow, javafx.scene.layout.Priority.ALWAYS);

        Label statusBadge = new Label(booking.getStatus().toUpperCase());
        statusBadge.getStyleClass().add("status-badge");
        if ("confirmed".equals(booking.getStatus())) {
            statusBadge.getStyleClass().add("status-confirmed");
        } else if ("cancelled".equals(booking.getStatus())) {
            statusBadge.getStyleClass().add("status-cancelled");
        } else {
            statusBadge.getStyleClass().add("status-pending");
        }

        topRow.getChildren().add(statusBadge);
        card.getChildren().add(topRow);

        // Booking details
        HBox detailsRow = new HBox(30);
        VBox passengerInfo = new VBox(5);
        Label passengerLabel = new Label("Passenger:");
        passengerLabel.setStyle("-fx-font-weight: bold; -fx-text-fill: #4a5568;");
        Label passengerName = new Label(booking.getPassengerName());
        passengerName.setStyle("-fx-text-fill: #2d3748;");
        passengerInfo.getChildren().addAll(passengerLabel, passengerName);

        VBox seatInfo = new VBox(5);
        Label seatLabel = new Label("Seat:");
        seatLabel.setStyle("-fx-font-weight: bold; -fx-text-fill: #4a5568;");
        Label seatNumber = new Label(booking.getSeatNumber());
        seatNumber.setStyle("-fx-text-fill: #2d3748;");
        seatInfo.getChildren().addAll(seatLabel, seatNumber);

        VBox priceInfo = new VBox(5);
        Label priceLabel = new Label("Total Price:");
        priceLabel.setStyle("-fx-font-weight: bold; -fx-text-fill: #4a5568;");
        Label price = new Label("$" + String.format("%.2f", booking.getTotalPrice()));
        price.getStyleClass().add("flight-price");
        priceInfo.getChildren().addAll(priceLabel, price);

        DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("MMM dd, yyyy");
        VBox dateInfo = new VBox(5);
        Label dateLabel = new Label("Booking Date:");
        dateLabel.setStyle("-fx-font-weight: bold; -fx-text-fill: #4a5568;");
        Label bookingDate = new Label(booking.getBookingDate().format(dateFormatter));
        bookingDate.setStyle("-fx-text-fill: #2d3748;");
        dateInfo.getChildren().addAll(dateLabel, bookingDate);

        detailsRow.getChildren().addAll(passengerInfo, seatInfo, priceInfo, dateInfo);
        HBox.setHgrow(detailsRow, javafx.scene.layout.Priority.ALWAYS);
        card.getChildren().add(detailsRow);

        // Action buttons
        if ("confirmed".equals(booking.getStatus())) {
            HBox actionsRow = new HBox(10);
            actionsRow.setAlignment(javafx.geometry.Pos.CENTER_RIGHT);
            Button cancelButton = new Button("Cancel Booking");
            cancelButton.getStyleClass().add("secondary-button");
            cancelButton.setOnAction(e -> handleCancelBooking(booking));
            actionsRow.getChildren().add(cancelButton);
            card.getChildren().add(actionsRow);
        }

        return card;
    }

    private void handleCancelBooking(Booking booking) {
        Alert confirmAlert = new Alert(Alert.AlertType.CONFIRMATION);
        confirmAlert.setTitle("Cancel Booking");
        confirmAlert.setHeaderText("Confirm Cancellation");
        confirmAlert.setContentText("Are you sure you want to cancel this booking?");

        if (confirmAlert.showAndWait().orElse(ButtonType.CANCEL) == ButtonType.OK) {
            if (bookingService.cancelBooking(booking.getId())) {
                Alert successAlert = new Alert(Alert.AlertType.INFORMATION);
                successAlert.setTitle("Booking Cancelled");
                successAlert.setHeaderText(null);
                successAlert.setContentText("Your booking has been successfully cancelled.");
                successAlert.showAndWait();
                loadBookings(); // Refresh the list
            } else {
                Alert errorAlert = new Alert(Alert.AlertType.ERROR);
                errorAlert.setTitle("Error");
                errorAlert.setHeaderText(null);
                errorAlert.setContentText("Failed to cancel booking. Please try again.");
                errorAlert.showAndWait();
            }
        }
    }

    @FXML
    private void handleBack() {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/dashboard-view.fxml"));
            Parent root = loader.load();

            DashboardController controller = loader.getController();
            controller.setUser(currentUser);
            controller.setPrimaryStage(primaryStage);
            controller.updateWelcomeMessage();

            Scene scene = new Scene(root, 1200, 800);
            // Add dashboard CSS - clear first to avoid conflicts
            scene.getStylesheets().clear();
            String css = getClass().getResource("/com/example/demo/dashboard-styles.css").toExternalForm();
            if (css != null && !css.isEmpty()) {
                scene.getStylesheets().add(css);
                root.getStylesheets().add(css);
            }
            primaryStage.setScene(scene);
            primaryStage.setTitle("AeroVoyage - Dashboard");
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}

