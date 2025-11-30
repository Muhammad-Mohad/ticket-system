# TicketFlow Revamp

This project has been transformed into a modern desktop application using a Java Spring Boot backend and an Electron + React frontend.

## Architecture

- **Backend**: Java Spring Boot (running on port 8080).
  - Exposes REST APIs for Auth, Flights, and Bookings.
  - Uses SQLite database (same as before).
- **Frontend**: Electron + React + Tailwind CSS.
  - Modern, responsive UI.
  - Communicates with the backend via HTTP.

## Prerequisites

- Java 21 (JDK)
- Node.js and npm

## How to Run

### 1. Start the Backend

Open a terminal in the root directory (`ticket-system`) and run:

```bash
# Windows (PowerShell)
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21" # Adjust path if needed
.\mvnw clean package
java -jar target/demo-1.0.0.jar
```

The backend will start on `http://localhost:8080`.

### 2. Start the Frontend

Open a new terminal in the `frontend` directory:

```bash
cd frontend
npm install # Only needed the first time
npm run dev
```

This will start the React dev server and launch the Electron window.

## Development

- **Backend Code**: `src/main/java/com/example/demo`
- **Frontend Code**: `frontend/src`

## Building for Production

To build the Electron app for distribution:

```bash
cd frontend
npm run electron:build
```
