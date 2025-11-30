package com.example.demo;

import com.example.demo.model.Database;
import javafx.application.Application;
import javafx.fxml.FXMLLoader;
import javafx.scene.Parent;
import javafx.scene.Scene;
import javafx.stage.Stage;
import java.io.IOException;

public class MainApplication extends Application {

    @Override
    public void start(Stage primaryStage) throws IOException {
        // Initialize database
        Database.initializeDatabase();

        // Load login screen
        FXMLLoader loader = new FXMLLoader(getClass().getResource("/com/example/demo/login-view.fxml"));
        Parent root = loader.load();

        // Set primary stage in controller
        com.example.demo.controller.LoginController controller = loader.getController();
        controller.setPrimaryStage(primaryStage);

        // Create scene without fixed width/height to allow full screen scaling
        Scene scene = new Scene(root);

        // Set primary stage properties
        primaryStage.setTitle("TicketFlow - Premium Air Travel");
        primaryStage.setMinWidth(1000);
        primaryStage.setMinHeight(700);
        primaryStage.setScene(scene);
        primaryStage.setMaximized(true); // maximize the window
        primaryStage.show();
    }

    public static void main(String[] args) {
        launch(args);
    }
}
