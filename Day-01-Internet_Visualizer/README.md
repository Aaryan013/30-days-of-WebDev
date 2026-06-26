# Day 01: Internet Visualizer

Welcome to Day 1 of the 30 Days of WebDev challenge! 

This project is an **Advanced HTTP Request Simulator**, designed to visually break down what happens behind the scenes when your browser requests a webpage or an API endpoint.

## 🌟 Features

- **Interactive Animation Flow:** Watch a data "packet" travel from your Browser, to the DNS server, and then to the Web Server before receiving a response.
- **Dynamic Status Simulation:** Use the dropdown menu to simulate different server responses:
  - `200 OK`: Successful data retrieval.
  - `404 Not Found`: Simulates a missing resource or incorrect URL endpoint.
  - `500 Server Error`: Simulates a backend database crash or server misconfiguration.
- **Real-Time Terminal Log:** A built-in terminal provides a step-by-step console log of the exact events occurring in the background, complete with timestamps.
- **Request History Panel:** Automatically tracks your past requests, displaying the status code, start time, and total duration in milliseconds.
- **Dark & Light Mode:** Toggle between a sleek dark theme and a clean light theme with the click of a button.
- **Responsive UI:** Built with modern CSS Variables and Glassmorphism techniques.

## 🚀 How to Run

Since this project uses purely vanilla HTML, CSS, and JavaScript, no build tools or package managers are required!

1. Clone or download this repository.
2. Navigate into the `Day-01-Internet_Visualizer` folder.
3. Simply double-click the `index.html` file to open it in your default web browser.

## 📊 Architecture Diagram

The following diagram illustrates the HTTP request flow that this visualizer simulates:

```mermaid
sequenceDiagram
    participant C as Browser (Client)
    participant D as DNS Server
    participant S as Web Server

    Note over C: User clicks "Send Request"
    C->>D: 1. DNS Lookup (api.example.com)
    Note over D: Resolves domain to IP
    D-->>C: 2. IP Address (198.51.100.42)
    
    C->>S: 3. HTTP GET Request
    Note over S: Processes request & queries DB
    
    alt Status 200 OK
        S-->>C: 4. HTTP Response + JSON Data
    else Status 404 Not Found
        S--x C: 4. HTTP 404 (Resource Missing)
    else Status 500 Server Error
        S--x C: 4. HTTP 500 (DB Connection Failed)
    end
```

## 🛠️ Technologies Used

- **HTML5:** Semantic structure and SVG paths for animation routing.
- **CSS3:** Custom properties (variables), Keyframe animations, Flexbox layout, and Glassmorphism UI.
- **Vanilla JavaScript:** DOM manipulation, asynchronous orchestration (`async`/`await`), and request history management.
