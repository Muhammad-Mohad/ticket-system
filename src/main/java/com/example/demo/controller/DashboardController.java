package com.example.demo.controller;

import com.example.demo.model.User;
import javafx.fxml.FXML;
import javafx.fxml.FXMLLoader;
import javafx.scene.Parent;
import javafx.scene.Scene;
import javafx.scene.control.*;
import javafx.scene.layout.VBox;
import javafx.stage.Stage;
import javafx.collections.FXCollections;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public class DashboardController {

    @FXML
    private Label welcomeLabel;
    @FXML
    private Label sidebarUserLabel;
    @FXML
    private TextField originField;
    @FXML
    private TextField destinationField;
    @FXML
    private DatePicker datePicker;
    @FXML
    private ChoiceBox<String> roomsGuests;
    @FXML
    private VBox flightsContainer;
    @FXML
    private VBox bookingsContainer;
    @FXML
    private Label searchMessageLabel;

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
        if (datePicker != null) {
            datePicker.setValue(LocalDate.now());
            datePicker.setDayCellFactory(picker -> new DateCell() {
                @Override
                public void updateItem(LocalDate date, boolean empty) {
                    super.updateItem(date, empty);
                    setDisable(empty || date.isBefore(LocalDate.now()));
                }
            });
        }

        if (roomsGuests != null) {
            roomsGuests.setItems(FXCollections.observableArrayList(
                    "Economy", "Business", "First Class"));
            roomsGuests.getSelectionModel().selectFirst();
        }
    }

    public void updateWelcomeMessage() {
        if (currentUser != null) {
            if (welcomeLabel != null) {
                welcomeLabel.setText("Welcome back, " + currentUser.getUsername() + "!");
            }
            if (sidebarUserLabel != null) {
                sidebarUserLabel.setText(currentUser.getUsername());
            }
        }
    }

    @FXML
    private void handleDashboard() {
        // Already on dashboard
    }

    @FXML
    private void handleSearchFlights() {
        if (originField == null || destinationField == null || datePicker == null) {
            return;
        }

        String origin = originField.getText().trim();
        String destination = destinationField.getText().trim();
        LocalDate date = datePicker.getValue();

        if (origin.isEmpty() || destination.isEmpty()) {
            showMessage("Please enter both origin and destination", true);
            return;
        }

        if (date == null) {
            showMessage("Please select a date", true);
            return;
        }

        String dateStr = date.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        navigateToFlightSearch(origin, destination, dateStr);
    }

    @FXML
    private void handleSearchTickets() {
        navigateToFlightSearch("", "", "");
    }

    @FXML
    private void handleMyBookings() {
        navigateToMyBookings();
    }

    @FXML
    private void handleETickets() {
        navigateToMyBookings();
    }

    @FXML
    private void handleProfile() {
        showMessage("Profile management coming soon!", false);
    }

    @FXML
    private void handlePromotions() {
        showMessage("Special promotions coming soon!", false);
    }

    @FXML
    private void handleSettings() {
        showMessage("Settings page coming soon!", false);
    }

    @FXML
    private void handleHelp() {
        showMessage("Help: Contact support@ticketflow.com", false);
    }

    @FXML
    private void handleContact() {
        showMessage("Contact: support@ticketflow.com | +1-800-TICKET", false);
    }

    @FXML
    private void handleSupport() {
        showMessage("24/7 Support: support@ticketflow.com", false);
    }

    @FXML
    private void handleLogout() {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/login-view.fxml"));
            Parent root = loader.load();

            LoginController controller = loader.getController();
            controller.setPrimaryStage(primaryStage);

            Scene scene = new Scene(root);
            primaryStage.setScene(scene);
            primaryStage.setMaximized(true);
            primaryStage.setTitle("TicketFlow - Login");
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    private void navigateToFlightSearch(String origin, String destination, String date) {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/flight-search-view.fxml"));
            Parent root = loader.load();

            FlightSearchController controller = loader.getController();
            controller.setUser(currentUser);
            controller.setPrimaryStage(primaryStage);

            if (!origin.isEmpty() && !destination.isEmpty() && !date.isEmpty()) {
                controller.searchFlights(origin, destination, date);
            }

            Scene scene = new Scene(root);
            primaryStage.setScene(scene);
            primaryStage.setMaximized(true);
            primaryStage.setTitle("TicketFlow - Search Flights");
        } catch (IOException e) {
            e.printStackTrace();
            showMessage("Error loading search page", true);
        }
    }

    private void navigateToMyBookings() {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/my-bookings-view.fxml"));
            Parent root = loader.load();

            MyBookingsController controller = loader.getController();
            controller.setUser(currentUser);
            controller.setPrimaryStage(primaryStage);
            controller.loadBookings();

            Scene scene = new Scene(root);
            primaryStage.setScene(scene);
            primaryStage.setMaximized(true);
            primaryStage.setTitle("TicketFlow - My Bookings");
        } catch (IOException e) {
            e.printStackTrace();
            showMessage("Error loading bookings", true);
        }
    }

    private void showMessage(String message, boolean isError) {
        if (searchMessageLabel != null) {
            searchMessageLabel.setText(message);
            searchMessageLabel.setVisible(true);
            if (isError) {
                searchMessageLabel.setStyle("-fx-text-fill: #ef4444;");
            } else {
                searchMessageLabel.setStyle("-fx-text-fill: #10b981;");
            }
        }
    }
}
