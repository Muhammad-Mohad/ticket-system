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
            controller.setPrimaryStage(primaryStage);
            
            Scene scene = new Scene(root, 1200, 800); 
            
            primaryStage.setScene(scene);
            primaryStage.setTitle("SkyBook Airlines - Dashboard");
        } catch (IOException e) {
            e.printStackTrace();  
            messageLabel.getStyleClass().removeAll("success-label");
            messageLabel.getStyleClass().add("error-label");
            messageLabel.setText("Error loading dashboard. Please try again.");
        }
    }
}