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

public class LoginController {

    @FXML private TextField usernameField;
    @FXML private PasswordField passwordField;
    @FXML private Button loginButton;
    @FXML private Button registerButton;
    @FXML private Label messageLabel;

    private AuthService authService;
    private Stage primaryStage;
    private static User currentUser;

    public void setPrimaryStage(Stage primaryStage) {
        this.primaryStage = primaryStage;
    }

    public static User getCurrentUser() {
        return currentUser;
    }

    @FXML
    public void initialize() {
        authService = new AuthService();
        messageLabel.setText("");
        messageLabel.getStyleClass().removeAll("error-label", "success-label");
    }

    @FXML
    private void handleLogin() {
        String username = usernameField.getText();
        String password = passwordField.getText();

        if (username.isEmpty() || password.isEmpty()) {
            messageLabel.getStyleClass().removeAll("success-label");
            messageLabel.getStyleClass().add("error-label");
            messageLabel.setText("Please enter both username and password");
            return;
        }

        User user = authService.login(username, password);
        if (user != null) {
            currentUser = user;
            messageLabel.getStyleClass().removeAll("error-label");
            messageLabel.getStyleClass().add("success-label");
            messageLabel.setText("Login successful! Redirecting...");
            showDashboard(user);
        } else {
            messageLabel.getStyleClass().removeAll("success-label");
            messageLabel.getStyleClass().add("error-label");
            messageLabel.setText("Invalid username or password");
        }
    }

    @FXML
    private void handleRegister() {
        String username = usernameField.getText();
        String password = passwordField.getText();

        if (username.isEmpty() || password.isEmpty()) {
            messageLabel.getStyleClass().removeAll("success-label");
            messageLabel.getStyleClass().add("error-label");
            messageLabel.setText("Please enter both username and password");
            return;
        }

        if (password.length() < 3) {
            messageLabel.getStyleClass().removeAll("success-label");
            messageLabel.getStyleClass().add("error-label");
            messageLabel.setText("Password must be at least 3 characters");
            return;
        }

        User newUser = new User();
        newUser.setUsername(username);
        newUser.setPassword(password);
        newUser.setEmail(username + "@skybook.com");

        if (authService.register(newUser)) {
            messageLabel.getStyleClass().removeAll("error-label");
            messageLabel.getStyleClass().add("success-label");
            messageLabel.setText("Registration successful! You can now login.");
            usernameField.clear();
            passwordField.clear();
        } else {
            messageLabel.getStyleClass().removeAll("success-label");
            messageLabel.getStyleClass().add("error-label");
            messageLabel.setText("Registration failed. Username may already exist.");
        }
    }

    private void showDashboard(User user) {
        try {
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/dashboard-view.fxml"));
            Parent root = loader.load();

            DashboardController controller = loader.getController();
            controller.setUser(user);

            // Get the stage safely - don't rely on primaryStage field
            Stage stage = getStage();
            if (stage != null) {
                controller.setPrimaryStage(stage);
                Scene scene = new Scene(root, 1200, 800);
                // Add dashboard CSS - clear first to avoid conflicts
                scene.getStylesheets().clear();
                String css = getClass().getResource("/com/example/demo/dashboard-styles.css").toExternalForm();
                if (css != null && !css.isEmpty()) {
                    scene.getStylesheets().add(css);
                    // Also add to root node as backup
                    root.getStylesheets().add(css);
                }
                stage.setScene(scene);
                stage.setTitle("AeroVoyage - Dashboard");
            } else {
                showError("Error: Cannot load dashboard");
            }
        } catch (IOException e) {
            e.printStackTrace();
            showError("Error loading dashboard. Please try again.");
        }
    }

    // Add this helper method to LoginController
    private Stage getStage() {
        if (primaryStage != null) {
            return primaryStage;
        } else if (usernameField != null && usernameField.getScene() != null) {
            return (Stage) usernameField.getScene().getWindow();
        }
        return null;
    }

    // Also add these helper methods for cleaner code
    private void showError(String message) {
        messageLabel.getStyleClass().removeAll("success-label");
        messageLabel.getStyleClass().add("error-label");
        messageLabel.setText(message);
    }

    private void showSuccess(String message) {
        messageLabel.getStyleClass().removeAll("error-label");
        messageLabel.getStyleClass().add("success-label");
        messageLabel.setText(message);
    }

    @FXML
    private void handleSignUpClick() {
        try {
            // Load the signup FXML
            FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/signup-view.fxml"));
            Parent signupRoot = loader.load();

            // Get the current stage using the primaryStage field
            Stage stage = (primaryStage != null) ? primaryStage : (Stage) usernameField.getScene().getWindow();

            // Pass the stage to the signup controller
            SignUpController signUpController = loader.getController();
            signUpController.setPrimaryStage(stage);

            // Create new scene and set it
            Scene signupScene = new Scene(signupRoot, 1200, 700);
            stage.setScene(signupScene);
            stage.setTitle("AeroVoyage - Sign Up");

        } catch (IOException e) {
            e.printStackTrace();
            messageLabel.setText("Error loading signup page");
        }
    }
}