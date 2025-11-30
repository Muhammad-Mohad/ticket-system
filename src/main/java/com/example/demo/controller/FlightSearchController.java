package com.example.demo.controller;

import com.example.demo.model.Flight;
import com.example.demo.model.User;
import com.example.demo.service.FlightService;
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

public class FlightSearchController {

    @FXML
    private Label resultsLabel;
    @FXML
    private VBox flightsContainer;

    private User currentUser;
    private Stage primaryStage;
    private FlightService flightService;
    private List<Flight> flights;

    public void setUser(User user) {
        this.currentUser = user;
    }

    public void setPrimaryStage(Stage primaryStage) {
        this.primaryStage = primaryStage;
    }

    @FXML
    public void initialize() {
        flightService = new FlightService();
    }

    public void searchFlights(String origin, String destination, String date) {
        flights = flightService.searchFlights(origin, destination, date);
        resultsLabel
                .setText("Found " + flights.size() + " flights from " + origin + " to " + destination + " on " + date);
        displayFlights();
    }

    private void displayFlights() {
        flightsContainer.getChildren().clear();

        if (flights.isEmpty()) {
            Label noFlightsLabel = new Label("No flights found. Please try a different search.");
            noFlightsLabel.getStyleClass().add("text-muted");
            flightsContainer.getChildren().add(noFlightsLabel);
            return;
        }

        for (Flight flight : flights) {
            flightsContainer.getChildren().add(createFlightCard(flight));
        }
    }

    private VBox createFlightCard(Flight flight) {
        VBox card = new VBox(15);
        card.getStyleClass().add("flight-card");

        // Flight route and number
        HBox routeRow = new HBox(15);
        routeRow.setAlignment(javafx.geometry.Pos.CENTER_LEFT);

        Label routeLabel = new Label(flight.getOrigin() + " → " + flight.getDestination());
        routeLabel.getStyleClass().add("title-3");

        Label flightNumber = new Label("Flight " + flight.getFlightNumber());
        flightNumber.getStyleClass().add("text-muted");

        routeRow.getChildren().addAll(routeLabel, flightNumber);

        // Times
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd, HH:mm");
        HBox timesRow = new HBox(30);

        VBox departureBox = new VBox(5);
        Label depLabel = new Label("Departure");
        depLabel.getStyleClass().add("text-caption");
        Label depTime = new Label(flight.getDepartureTime().format(formatter));
        depTime.getStyleClass().add("text-bold");
        departureBox.getChildren().addAll(depLabel, depTime);

        VBox arrivalBox = new VBox(5);
        Label arrLabel = new Label("Arrival");
        arrLabel.getStyleClass().add("text-caption");
        Label arrTime = new Label(flight.getArrivalTime().format(formatter));
        arrTime.getStyleClass().add("text-bold");
        arrivalBox.getChildren().addAll(arrLabel, arrTime);

        timesRow.getChildren().addAll(departureBox, arrivalBox);

        // Price and book button
        HBox bottomRow = new HBox(20);
        bottomRow.setAlignment(javafx.geometry.Pos.CENTER_LEFT);

        Label priceLabel = new Label("$" + String.format("%.2f", flight.getPrice()));
        priceLabel.getStyleClass().add("flight-price");
        HBox.setHgrow(priceLabel, javafx.scene.layout.Priority.ALWAYS);

        Button bookButton = new Button("Book Now");
        bookButton.getStyleClass().add("btn-primary");
        bookButton.setOnAction(e -> handleBookFlight(flight));

        bottomRow.getChildren().addAll(priceLabel, bookButton);

        card.getChildren().addAll(routeRow, new Separator(), timesRow, bottomRow);
        return card;
    }

    private void handleBookFlight(Flight flight) {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/booking-view.fxml"));
            Parent root = loader.load();

            BookingController controller = loader.getController();
            controller.setUser(currentUser);
            controller.setPrimaryStage(primaryStage);
            controller.setFlight(flight);

            Scene scene = new Scene(root, 1400, 900);
            primaryStage.setScene(scene);
            primaryStage.setTitle("TicketFlow - Book Flight");
        } catch (IOException e) {
            e.printStackTrace();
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

            Scene scene = new Scene(root, 1400, 900);
            primaryStage.setScene(scene);
            primaryStage.setTitle("TicketFlow - Dashboard");
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    @FXML
    private void handleSearchTickets() {
        // Already on search page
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

            Scene scene = new Scene(root, 1400, 900);
            primaryStage.setScene(scene);
            primaryStage.setTitle("TicketFlow - My Bookings");
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}
