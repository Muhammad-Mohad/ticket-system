package com.example.demo.controller;

import com.example.demo.model.User;
import com.example.demo.service.AuthService;
import javafx.fxml.FXML;
import javafx.scene.control.*;
import javafx.stage.Stage;

public class LoginController {

    @FXML private TextField usernameField;
    @FXML private PasswordField passwordField;
    @FXML private Button loginButton;
    @FXML private Button registerButton;
    @FXML private Label messageLabel;

    private AuthService authService;
    private Stage primaryStage;

    public void setPrimaryStage(Stage primaryStage) {
        this.primaryStage = primaryStage;
    }

    @FXML
    public void initialize() {
        authService = new AuthService();
        messageLabel.setText("");
    }

    @FXML
    private void handleLogin() {
        String username = usernameField.getText();
        String password = passwordField.getText();

        if (username.isEmpty() || password.isEmpty()) {
            messageLabel.setText("Please enter both username and password");
            return;
        }

        User user = authService.login(username, password);
        if (user != null) {
            messageLabel.setText("Login successful!");
            showDashboard(user);
        } else {
            messageLabel.setText("Invalid username or password");
        }
    }

    @FXML
    private void handleRegister() {
        String username = usernameField.getText();
        String password = passwordField.getText();

        if (username.isEmpty() || password.isEmpty()) {
            messageLabel.setText("Please enter both username and password");
            return;
        }

        User newUser = new User();
        newUser.setUsername(username);
        newUser.setPassword(password);
        newUser.setEmail(username + "@example.com");

        if (authService.register(newUser)) {
            messageLabel.setText("Registration successful! You can now login.");
        } else {
            messageLabel.setText("Registration failed. Username may already exist.");
        }
    }

    private void showDashboard(User user) {
        // Implement dashboard loading
        System.out.println("Loading dashboard for: " + user.getUsername());
        messageLabel.setText("Welcome, " + user.getUsername() + "! Dashboard coming soon...");
    }
}