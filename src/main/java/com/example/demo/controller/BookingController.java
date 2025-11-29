package com.example.demo.controller;

import com.example.demo.model.Booking;
import com.example.demo.model.Flight;
import com.example.demo.model.User;
import com.example.demo.service.BookingService;
import com.example.demo.service.FlightService;
import javafx.fxml.FXML;
import javafx.fxml.FXMLLoader;
import javafx.geometry.Insets;
import javafx.scene.Parent;
import javafx.scene.Scene;
import javafx.scene.control.*;
import javafx.scene.layout.GridPane;
import javafx.stage.Stage;

import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

public class BookingController {

    @FXML private Label flightInfoLabel;
    @FXML private TextField passengerNameField;
    @FXML private TextField passengerEmailField;
    @FXML private TextField passengerPhoneField;
    @FXML private GridPane seatGrid;
    @FXML private Label selectedSeatLabel;
    @FXML private Label totalPriceLabel;
    @FXML private Button confirmBookingButton;
    @FXML private Button backButton;

    private User currentUser;
    private Stage primaryStage;
    private Flight currentFlight;
    private BookingService bookingService;
    private FlightService flightService;
    private String selectedSeat;
    private List<String> occupiedSeats;

    public void setUser(User user) {
        this.currentUser = user;
    }

    public void setPrimaryStage(Stage primaryStage) {
        this.primaryStage = primaryStage;
    }

    public void setFlight(Flight flight) {
        this.currentFlight = flight;
        initializeBooking();
    }

    @FXML
    public void initialize() {
        bookingService = new BookingService();
        flightService = new FlightService();
    }

    private void initializeBooking() {
        if (currentFlight == null) return;

        // Set flight info
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd, yyyy HH:mm");
        String flightInfo = String.format("Flight %s: %s → %s | Departure: %s | Price: $%.2f",
                currentFlight.getFlightNumber(),
                currentFlight.getOrigin(),
                currentFlight.getDestination(),
                currentFlight.getDepartureTime().format(formatter),
                currentFlight.getPrice());
        flightInfoLabel.setText(flightInfo);

        // Pre-fill passenger info
        if (currentUser != null) {
            passengerEmailField.setText(currentUser.getEmail());
        }

        // Get occupied seats
        occupiedSeats = flightService.getOccupiedSeats(currentFlight.getId());

        // Create seat grid (30 rows x 6 seats = A-F)
        seatGrid.getChildren().clear();
        seatGrid.setHgap(5);
        seatGrid.setVgap(5);
        seatGrid.setPadding(new Insets(10));

        // Add seat labels
        for (int col = 0; col < 6; col++) {
            Label label = new Label(String.valueOf((char)('A' + col)));
            label.setStyle("-fx-font-weight: bold; -fx-text-fill: #4a5568;");
            seatGrid.add(label, col + 1, 0);
        }

        // Add seat buttons (30 rows)
        for (int row = 1; row <= 30; row++) {
            Label rowLabel = new Label(String.valueOf(row));
            rowLabel.setStyle("-fx-font-weight: bold; -fx-text-fill: #4a5568;");
            rowLabel.setPrefWidth(30);
            seatGrid.add(rowLabel, 0, row);

            for (int col = 0; col < 6; col++) {
                String seatNumber = row + String.valueOf((char)('A' + col));
                Button seatButton = new Button(seatNumber);
                seatButton.getStyleClass().add("seat-button");
                seatButton.setPrefSize(40, 40);

                if (occupiedSeats.contains(seatNumber)) {
                    seatButton.getStyleClass().add("occupied");
                    seatButton.setDisable(true);
                } else {
                    seatButton.setOnAction(e -> handleSeatSelection(seatButton, seatNumber));
                }

                seatGrid.add(seatButton, col + 1, row);
            }
        }

        totalPriceLabel.setText("Total Price: $" + String.format("%.2f", currentFlight.getPrice()));
        confirmBookingButton.setDisable(true);
    }

    private void handleSeatSelection(Button seatButton, String seatNumber) {
        // Check if this seat is already selected
        boolean isCurrentlySelected = seatButton.getStyleClass().contains("selected");
        
        // Clear all previous selections first
        seatGrid.getChildren().forEach(node -> {
            if (node instanceof Button) {
                Button btn = (Button) node;
                if (!btn.getStyleClass().contains("occupied")) {
                    btn.getStyleClass().removeAll("selected");
                }
            }
        });

        // Toggle selection - if it was already selected, deselect it; otherwise select it
        if (!isCurrentlySelected) {
            seatButton.getStyleClass().add("selected");
            selectedSeat = seatNumber;
            selectedSeatLabel.setText("Selected Seat: " + selectedSeat);
            confirmBookingButton.setDisable(false);
        } else {
            selectedSeat = null;
            selectedSeatLabel.setText("No seat selected");
            confirmBookingButton.setDisable(true);
        }
    }

    @FXML
    private void handleConfirmBooking() {
        String passengerName = passengerNameField.getText().trim();
        String passengerEmail = passengerEmailField.getText().trim();
        String passengerPhone = passengerPhoneField.getText().trim();

        if (passengerName.isEmpty() || passengerEmail.isEmpty() || passengerPhone.isEmpty()) {
            showAlert("Validation Error", "Please fill in all passenger details.");
            return;
        }

        if (selectedSeat == null || selectedSeat.isEmpty()) {
            showAlert("Selection Error", "Please select a seat.");
            return;
        }

        // Create booking
        Booking booking = new Booking();
        booking.setUserId(currentUser.getId());
        booking.setFlightId(currentFlight.getId());
        booking.setPassengerName(passengerName);
        booking.setPassengerEmail(passengerEmail);
        booking.setPassengerPhone(passengerPhone);
        booking.setSeatNumber(selectedSeat);
        booking.setStatus("confirmed");
        booking.setTotalPrice(currentFlight.getPrice());
        booking.setBookingDate(LocalDateTime.now());

        int bookingId = bookingService.createBooking(booking);
        if (bookingId > 0) {
            // Show confirmation with the created booking
            Booking createdBooking = bookingService.getBookingById(bookingId);
            if (createdBooking != null) {
                showConfirmation(createdBooking);
            } else {
                showAlert("Booking Error", "Booking created but failed to load details.");
            }
        } else {
            showAlert("Booking Error", "Failed to create booking. Please try again.");
        }
    }

    private void showConfirmation(Booking booking) {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/booking-confirmation-view.fxml"));
            Parent root = loader.load();

            BookingConfirmationController controller = loader.getController();
            controller.setUser(currentUser);
            controller.setPrimaryStage(primaryStage);
            controller.setBooking(booking);

            Scene scene = new Scene(root, 1200, 800);
            // Add booking confirmation CSS - clear first to avoid conflicts
            scene.getStylesheets().clear();
            String css = getClass().getResource("/com/example/demo/booking-confirmation-styles.css").toExternalForm();
            if (css != null && !css.isEmpty()) {
                scene.getStylesheets().add(css);
                root.getStylesheets().add(css);
            }
            primaryStage.setScene(scene);
            primaryStage.setTitle("TicketFlow - Booking Confirmation");
        } catch (IOException e) {
            e.printStackTrace();
            showAlert("Error", "Failed to load confirmation page.");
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
            primaryStage.setTitle("TicketFlow - Dashboard");
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    private void showAlert(String title, String message) {
        Alert alert = new Alert(Alert.AlertType.ERROR);
        alert.setTitle(title);
        alert.setHeaderText(null);
        alert.setContentText(message);
        alert.showAndWait();
    }
}

