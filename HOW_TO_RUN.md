# How to Run SkyBook Airlines in IntelliJ IDEA

## Prerequisites
- IntelliJ IDEA (Community or Ultimate Edition)
- JDK 11 or higher installed
- Maven (usually comes with IntelliJ)

## Step-by-Step Instructions

### Method 1: Using JavaFX Maven Plugin (Recommended)

1. **Open the Project**
   - Open IntelliJ IDEA
   - Click `File` → `Open`
   - Navigate to your project folder: `ticket-system`
   - Select the folder and click `OK`
   - IntelliJ will detect it's a Maven project

2. **Sync Maven Dependencies**
   - IntelliJ should automatically start importing Maven dependencies
   - If not, right-click on `pom.xml` → `Maven` → `Reload Project`
   - Wait for dependencies to download (you'll see progress in the bottom status bar)

3. **Configure JavaFX Runtime**
   - Since JavaFX 17+ requires explicit modules, you need to add VM options
   - Go to `Run` → `Edit Configurations...`
   - Click the `+` button → Select `Application`
   - Configure as follows:
     - **Name:** `SkyBook Airlines`
     - **Main class:** `com.example.demo.MainApplication`
     - **VM options:** Add these (click Modify options → Add VM options):
       ```
       --module-path "C:\path\to\javafx-sdk-17.0.2\lib" --add-modules javafx.controls,javafx.fxml
       ```
       ⚠️ **Important:** Replace `C:\path\to\javafx-sdk-17.0.2\lib` with the actual path to your JavaFX SDK lib folder
     - **Working directory:** `$PROJECT_DIR$`

4. **Alternative: Use JavaFX Maven Plugin**
   - Right-click on `pom.xml`
   - Select `Maven` → `Show Effective POM` (to verify plugin is configured)
   - In Maven tool window, expand: `Plugins` → `javafx` → `javafx:run`
   - Right-click `javafx:run` → `Run 'demo [javafx:run]'`

### Method 2: Direct Run Configuration (If JavaFX SDK is Installed)

1. **Download JavaFX SDK** (if not already installed)
   - Go to: https://openjfx.io/
   - Download JavaFX 17.0.2 SDK for Windows
   - Extract it to a folder (e.g., `C:\javafx-sdk-17.0.2`)

2. **Create Run Configuration**
   - Click `Run` → `Edit Configurations...`
   - Click `+` → `Application`
   - Set:
     - **Name:** `SkyBook Airlines`
     - **Main class:** `com.example.demo.MainApplication`
     - **VM options:**
       ```
       --module-path "C:\javafx-sdk-17.0.2\lib" --add-modules javafx.controls,javafx.fxml
       ```
       (Replace path with your JavaFX SDK path)
     - **Use classpath of module:** `demo`

3. **Run the Application**
   - Click `OK` to save configuration
   - Click the green ▶️ Run button (or press `Shift + F10`)
   - The application should start!

### Method 3: Using Maven Command (Terminal)

1. **Open IntelliJ Terminal** (`Alt + F12`)

2. **Run the application:**
   ```bash
   mvn clean javafx:run
   ```

## Quick Start (Easiest Method)

1. **Import Project**
   - `File` → `Open` → Select `ticket-system` folder
   - Wait for Maven sync

2. **Run from Main Class**
   - Open `src/main/java/com/example/demo/MainApplication.java`
   - Right-click on the class → `Run 'MainApplication.main()'`
   - If you get JavaFX module errors, use Method 2 above

## Troubleshooting

### Error: "Error: JavaFX runtime components are missing"
**Solution:** You need to add JavaFX to the module path. Use Method 2 above.

### Error: "Module not found: javafx.controls"
**Solution:** 
1. Make sure JavaFX dependencies are in `pom.xml` (already included)
2. Add VM options as shown in Method 2

### Error: "ClassNotFoundException"
**Solution:**
- Right-click project → `Maven` → `Reload Project`
- `File` → `Invalidate Caches / Restart` → `Invalidate and Restart`

### Database File Location
- The SQLite database (`data.db`) will be created in the project root directory
- Sample flights are automatically loaded on first run

## Default Login Credentials

**Admin Account:**
- Username: `admin`
- Password: `admin123`

Or register a new account on the login screen!

## Project Structure
```
ticket-system/
├── src/
│   ├── main/
│   │   ├── java/com/example/demo/
│   │   │   ├── MainApplication.java       ← Main entry point
│   │   │   ├── controller/                ← All controllers
│   │   │   ├── model/                     ← Data models
│   │   │   └── service/                   ← Business logic
│   │   └── resources/com/example/demo/
│   │       ├── *.fxml                     ← UI layouts
│   │       └── styles.css                 ← Styling
├── pom.xml                                 ← Maven configuration
└── data.db                                 ← SQLite database (created on first run)
```

## Tips

- **First Run:** The database will be automatically initialized with sample flights
- **Hot Reload:** IntelliJ's "Update classes and resources" can be used for quick testing
- **Debug Mode:** Set breakpoints and run in Debug mode (`Shift + F9`)

---

**Enjoy your SkyBook Airlines Flight Booking System! ✈️**

