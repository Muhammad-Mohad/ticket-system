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

    @FXML private Label searchInfoLabel;
    @FXML private VBox flightsContainer;
    @FXML private Button backButton;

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
        searchInfoLabel.setText("Found " + flights.size() + " flights from " + origin + " to " + destination + " on " + date);
        displayFlights();
    }

    private void displayFlights() {
        flightsContainer.getChildren().clear();

        if (flights.isEmpty()) {
            Label noFlightsLabel = new Label("No flights found. Please try a different search.");
            noFlightsLabel.getStyleClass().add("error-label");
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
        card.setPrefWidth(1100);

        HBox mainContent = new HBox(30);
        mainContent.setAlignment(javafx.geometry.Pos.CENTER_LEFT);

        // Flight time info
        VBox timeInfo = new VBox(5);
        Label depTime = new Label(flight.getDepartureTime().format(DateTimeFormatter.ofPattern("HH:mm")));
        depTime.getStyleClass().add("flight-time");
        Label depAirport = new Label(flight.getOrigin());
        depAirport.getStyleClass().add("flight-airport");
        timeInfo.getChildren().addAll(depTime, depAirport);

        // Duration and route
        VBox routeInfo = new VBox(5);
        Label duration = new Label("Duration: " + flight.getDuration());
        duration.getStyleClass().add("flight-duration");
        Label route = new Label(flight.getOrigin() + " → " + flight.getDestination());
        route.setStyle("-fx-font-size: 14px; -fx-text-fill: #4a5568;");
        routeInfo.getChildren().addAll(duration, route);
        routeInfo.setAlignment(javafx.geometry.Pos.CENTER);

        // Arrival time info
        VBox arrivalInfo = new VBox(5);
        Label arrTime = new Label(flight.getArrivalTime().format(DateTimeFormatter.ofPattern("HH:mm")));
        arrTime.getStyleClass().add("flight-time");
        Label arrAirport = new Label(flight.getDestination());
        arrAirport.getStyleClass().add("flight-airport");
        arrivalInfo.getChildren().addAll(arrTime, arrAirport);

        // Price and book button
        VBox priceInfo = new VBox(10);
        priceInfo.setAlignment(javafx.geometry.Pos.CENTER_RIGHT);
        Label price = new Label("$" + String.format("%.2f", flight.getPrice()));
        price.getStyleClass().add("flight-price");
        Label seatsAvailable = new Label(flight.getAvailableSeats() + " seats available");
        seatsAvailable.setStyle("-fx-font-size: 12px; -fx-text-fill: #718096;");
        Button bookButton = new Button("Book Now");
        bookButton.getStyleClass().add("primary-button");
        bookButton.setOnAction(e -> handleBookFlight(flight));
        priceInfo.getChildren().addAll(price, seatsAvailable, bookButton);

        mainContent.getChildren().addAll(timeInfo, routeInfo, arrivalInfo);
        HBox.setHgrow(mainContent, javafx.scene.layout.Priority.ALWAYS);

        // Flight details
        HBox details = new HBox(20);
        Label flightNumber = new Label("Flight: " + flight.getFlightNumber());
        flightNumber.setStyle("-fx-font-size: 13px; -fx-text-fill: #4a5568;");
        Label aircraft = new Label("Aircraft: " + flight.getAircraftType());
        aircraft.setStyle("-fx-font-size: 13px; -fx-text-fill: #4a5568;");
        Label airline = new Label("Airline: " + flight.getAirline());
        airline.setStyle("-fx-font-size: 13px; -fx-text-fill: #4a5568;");
        details.getChildren().addAll(flightNumber, aircraft, airline);

        HBox topRow = new HBox(20);
        topRow.setAlignment(javafx.geometry.Pos.CENTER_LEFT);
        topRow.getChildren().addAll(mainContent, priceInfo);
        HBox.setHgrow(topRow, javafx.scene.layout.Priority.ALWAYS);

        card.getChildren().addAll(topRow, details);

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

            Scene scene = new Scene(root, 1200, 800);
            // Add booking CSS - clear first to avoid conflicts
            scene.getStylesheets().clear();
            String css = getClass().getResource("/com/example/demo/booking-styles.css").toExternalForm();
            if (css != null && !css.isEmpty()) {
                scene.getStylesheets().add(css);
                root.getStylesheets().add(css);
            }
            primaryStage.setScene(scene);
            primaryStage.setTitle("AeroVoyage - Book Flight");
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

