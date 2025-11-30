package com.example.demo.controller;

import com.example.demo.model.User;
import com.example.demo.service.AuthService;
import javafx.fxml.FXML;
import javafx.fxml.FXMLLoader;
import javafx.scene.Parent;
import javafx.scene.Scene;
import javafx.scene.control.*;
import javafx.stage.Stage;

import java.io.IOException;

public class SignUpController {

    @FXML
    private TextField fullNameField;
    @FXML
    private TextField emailField;
    @FXML
    private PasswordField passwordField;
    @FXML
    private PasswordField confirmPasswordField;
    @FXML
    private Label messageLabel;

    private AuthService authService;
    private Stage primaryStage;

    public void setPrimaryStage(Stage primaryStage) {
        this.primaryStage = primaryStage;
    }

    @FXML
    public void initialize() {
        authService = new AuthService();
        if (messageLabel != null) {
            messageLabel.setVisible(false);
        }
    }

    @FXML
    private void handleSignUp() {
        String fullName = fullNameField.getText().trim();
        String email = emailField.getText().trim();
        String password = passwordField.getText();
        String confirmPassword = confirmPasswordField.getText();

        // Validation
        if (fullName.isEmpty() || email.isEmpty() || password.isEmpty() || confirmPassword.isEmpty()) {
            showMessage("Please fill in all fields", true);
            return;
        }

        if (!email.contains("@")) {
            showMessage("Please enter a valid email address", true);
            return;
        }

        if (password.length() < 6) {
            showMessage("Password must be at least 6 characters", true);
            return;
        }

        if (!password.equals(confirmPassword)) {
            showMessage("Passwords do not match", true);
            return;
        }

        // Create user
        User newUser = new User();
        newUser.setUsername(fullName);
        newUser.setEmail(email);
        newUser.setPassword(password);

        if (authService.register(newUser)) {
            showMessage("Account created successfully! Redirecting to login...", false);

            // Wait a moment then navigate to login
            javafx.application.Platform.runLater(() -> {
                try {
                    Thread.sleep(1500);
                    handleLogin();
                } catch (InterruptedException e) {
                    e.printStackTrace();
                }
            });
        } else {
            showMessage("Registration failed. Email may already be in use.", true);
        }
    }

    @FXML
    private void handleLogin() {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/login-view.fxml"));
            Parent root = loader.load();

            LoginController controller = loader.getController();
            controller.setPrimaryStage(primaryStage);

            Scene scene = new Scene(root, 1400, 900);
            primaryStage.setScene(scene);
            primaryStage.setTitle("TicketFlow - Login");
        } catch (IOException e) {
            e.printStackTrace();
            showMessage("Error loading login page", true);
        }
    }

    private void showMessage(String message, boolean isError) {
        if (messageLabel != null) {
            messageLabel.setText(message);
            messageLabel.setVisible(true);
            if (isError) {
                messageLabel.setStyle("-fx-text-fill: #ef4444;");
            } else {
                messageLabel.setStyle("-fx-text-fill: #10b981;");
            }
        }
    }
}