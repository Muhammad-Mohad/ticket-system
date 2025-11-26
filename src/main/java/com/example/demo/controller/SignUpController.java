package com.example.demo.controller;

import com.example.demo.model.User;
import com.example.demo.service.AuthService;
import javafx.fxml.FXML;
import javafx.scene.control.Label;
import javafx.scene.control.PasswordField;
import javafx.scene.control.TextField;
import javafx.fxml.FXMLLoader;
import javafx.scene.Parent;
import javafx.scene.Scene;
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
    private Stage primaryStage;

    public void setPrimaryStage(Stage primaryStage) {
        this.primaryStage = primaryStage;
    }

    private AuthService authService = new AuthService();

    @FXML
    public void handleSignUp() {
        // Validate fields
        if (fullNameField.getText().isEmpty() || emailField.getText().isEmpty() ||
                passwordField.getText().isEmpty() || confirmPasswordField.getText().isEmpty()) {
            messageLabel.setText("Please fill in all fields");
            return;
        }

        if (!passwordField.getText().equals(confirmPasswordField.getText())) {
            messageLabel.setText("Passwords do not match");
            return;
        }

        // Create user object and call register
        User user = new User();
        user.setUsername(fullNameField.getText());
        user.setPassword(passwordField.getText());
        user.setEmail(emailField.getText());

        boolean isRegistered = authService.register(user);

        if (isRegistered) {
            messageLabel.setText("Account created successfully!");
            System.out.println("Sign up completed for: " + emailField.getText());
        } else {
            messageLabel.setText("Registration failed. Please try again.");
        }
    }

    @FXML
    private void handleLogin() {
        try {
            // Use FXMLLoader properly to get the controller instance
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/login-view.fxml"));
            Parent root = loader.load();

            // Get the login controller and set the stage
            LoginController loginController = loader.getController();

            // Get the stage safely
            Stage stage = getStage();
            if (stage != null) {
                loginController.setPrimaryStage(stage);

                Scene scene = new Scene(root, 1200, 700);
                stage.setScene(scene);
                stage.setTitle("AeroVoyage - Login");
            } else {
                messageLabel.setText("Error: Cannot load login page");
            }

        } catch (IOException e) {
            e.printStackTrace();
            messageLabel.setText("Error loading login page");
        }
    }

    // Helper method to safely get the stage
    private Stage getStage() {
        if (primaryStage != null) {
            return primaryStage;
        } else if (fullNameField != null && fullNameField.getScene() != null) {
            return (Stage) fullNameField.getScene().getWindow();
        }
        return null;
    }
}