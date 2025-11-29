package com.example.demo.controller;

import com.example.demo.model.User;
import com.example.demo.service.FlightService;
import javafx.fxml.FXML;
import javafx.fxml.FXMLLoader;
import javafx.scene.Parent;
import javafx.scene.Scene;
import javafx.scene.control.*;
import javafx.scene.layout.VBox;
import javafx.stage.Stage;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import javafx.collections.FXCollections;

public class DashboardController {

    @FXML
    private Label welcomeLabel;
    @FXML
    private Label sidebarUserLabel;
    @FXML
    private Button searchFlightsButton;
    @FXML
    private Button myBookingsButton;
    @FXML
    private Button logoutButton;
    @FXML
    private TextField originField;
    @FXML
    private TextField destinationField;
    @FXML
    private DatePicker datePicker;
    @FXML
    private Button searchButton;
    @FXML
    private VBox flightsContainer;
    @FXML
    private Label searchMessageLabel;
    @FXML
    private ChoiceBox<String> roomsGuests;

    private User currentUser;
    private Stage primaryStage;

    public void setUser(User user) {
        this.currentUser = user;
        updateWelcomeMessage();
    }

    public void setPrimaryStage(Stage primaryStage) {
        this.primaryStage = primaryStage;
    }

    @FXML
    public void initialize() {
        // DatePicker setup
        datePicker.setValue(LocalDate.now());
        datePicker.setDayCellFactory(picker -> new DateCell() {
            @Override
            public void updateItem(LocalDate date, boolean empty) {
                super.updateItem(date, empty);
                setDisable(empty || date.isBefore(LocalDate.now()));
            }
        });

        // ChoiceBox setup
        roomsGuests.setItems(FXCollections.observableArrayList(
                "1 room, 2 adults",
                "2 rooms, 4 adults",
                "3 rooms, 6 adults"));
        roomsGuests.getSelectionModel().selectFirst();
    }

    public void updateWelcomeMessage() {
        if (currentUser != null) {
            welcomeLabel.setText("Welcome back, " + currentUser.getUsername() + "! ✈️");
            sidebarUserLabel.setText(currentUser.getUsername());
        }
        loadRecentFlights();
    }

    @FXML
    private void handleDashboard() {
        // Already on dashboard, do nothing
    }

    @FXML
    private void handleSpecialOffers() {
        // Placeholder for special offers
        searchMessageLabel.setText("Special offers coming soon!");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    @FXML
    private void handleSupport() {
        // Placeholder for support
        searchMessageLabel.setText("Contact support at support@aerovoyage.com");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    @FXML
    private void handleSearchFlights() {
        String origin = originField.getText().trim();
        String destination = destinationField.getText().trim();
        LocalDate date = datePicker.getValue();

        if (origin.isEmpty() || destination.isEmpty()) {
            searchMessageLabel.setText("Please enter both origin and destination");
            searchMessageLabel.getStyleClass().removeAll("success-label");
            searchMessageLabel.getStyleClass().add("error-label");
            return;
        }

        if (date == null) {
            searchMessageLabel.setText("Please select a date");
            searchMessageLabel.getStyleClass().removeAll("success-label");
            searchMessageLabel.getStyleClass().add("error-label");
            return;
        }

        String dateStr = date.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/flight-search-view.fxml"));
            Parent root = loader.load();

            FlightSearchController controller = loader.getController();
            controller.setUser(currentUser);
            controller.setPrimaryStage(primaryStage);
            controller.searchFlights(origin, destination, dateStr);

            Scene scene = new Scene(root, 1200, 800);
            // Add flight search CSS - clear first to avoid conflicts
            scene.getStylesheets().clear();
            String css = getClass().getResource("/com/example/demo/flight-search-styles.css").toExternalForm();
            if (css != null && !css.isEmpty()) {
                scene.getStylesheets().add(css);
                root.getStylesheets().add(css);
            }
            primaryStage.setScene(scene);
            primaryStage.setTitle("AeroVoyage - Search Results");
        } catch (IOException e) {
            e.printStackTrace();
            searchMessageLabel.setText("Error loading search results");
            searchMessageLabel.getStyleClass().removeAll("success-label");
            searchMessageLabel.getStyleClass().add("error-label");
        }
    }

    @FXML
    private void handleMyBookings() {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/my-bookings-view.fxml"));
            Parent root = loader.load();

            MyBookingsController controller = loader.getController();
            controller.setUser(currentUser);
            controller.setPrimaryStage(primaryStage);
            controller.loadBookings();

            Scene scene = new Scene(root, 1200, 800);
            // Add my bookings CSS - clear first to avoid conflicts
            scene.getStylesheets().clear();
            String css = getClass().getResource("/com/example/demo/my-bookings-styles.css").toExternalForm();
            if (css != null && !css.isEmpty()) {
                scene.getStylesheets().add(css);
                root.getStylesheets().add(css);
            }
            primaryStage.setScene(scene);
            primaryStage.setTitle("AeroVoyage - My Bookings");
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    @FXML
    private void handleLogout() {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/login-view.fxml"));
            Parent root = loader.load();

            LoginController controller = loader.getController();
            controller.setPrimaryStage(primaryStage);

            Scene scene = new Scene(root, 1200, 800);
            primaryStage.setScene(scene);
            primaryStage.setTitle("TicketFlow - Login");
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    // ===== NEW TICKET BOOKING HANDLERS =====

    @FXML
    private void handleSearchTickets() {
        searchMessageLabel.setText("Search feature activated!");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    @FXML
    private void handleBookingDetails() {
        searchMessageLabel.setText("Booking details view opening soon!");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    @FXML
    private void handleSelectSeats() {
        searchMessageLabel.setText("Seat selection view activated!");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    @FXML
    private void handleConfirmBooking() {
        searchMessageLabel.setText("Booking confirmation in progress...");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    @FXML
    private void handlePayment() {
        searchMessageLabel.setText("Payment gateway opening...");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    @FXML
    private void handleETickets() {
        searchMessageLabel.setText("Loading your e-tickets...");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    @FXML
    private void handleProfile() {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/login-view.fxml"));
            Parent root = loader.load();

            LoginController controller = loader.getController();
            controller.setPrimaryStage(primaryStage);

            Scene scene = new Scene(root, 1200, 800);
            primaryStage.setScene(scene);
            primaryStage.setTitle("TicketFlow - My Profile");
        } catch (IOException e) {
            searchMessageLabel.setText("Error loading profile");
            searchMessageLabel.getStyleClass().add("error-label");
        }
    }

    @FXML
    private void handlePromotions() {
        searchMessageLabel.setText("Checking available promotions and vouchers...");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    @FXML
    private void handleLoyalty() {
        searchMessageLabel.setText("Loyalty program details loading...");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    @FXML
    private void handleSettings() {
        searchMessageLabel.setText("Account settings opening...");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    @FXML
    private void handleHelp() {
        searchMessageLabel.setText("Help center - Contact support at support@ticketflow.com");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    @FXML
    private void handleContact() {
        searchMessageLabel.setText("Contact form opening...");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    @FXML
    private void handlePolicies() {
        searchMessageLabel.setText("Displaying booking policies, cancellation rules, and baggage allowance...");
        searchMessageLabel.getStyleClass().removeAll("error-label");
    }

    private void loadRecentFlights() {
        flightsContainer.getChildren().clear();
        // Could load featured flights here
    }
}
