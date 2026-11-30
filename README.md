# 🔔 Notification-Center

A browser-based notification management system built with **React**, **Service Workers**, and **IndexedDB**. The application demonstrates background notification handling and persistent client-side storage, providing a foundation for managing notifications in a modern web application.

## 🚀 Features

- **Notification Management:** Create and manage application notifications.
- **Persistent Storage:** Uses IndexedDB to store notification data locally in the browser.
- **Service Worker Integration:** Leverages Service Workers for browser notification handling.
- **Asynchronous Database Operations:** Implements promise-based IndexedDB operations for database interactions.
- **React Integration:** Uses React to manage application state and render notification updates.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | UI development |
| JavaScript (ES6+) | Application logic |
| Vite | Development server and build tool |
| Service Workers | Background notification handling |
| IndexedDB | Persistent client-side storage |
| HTML5 / CSS3 | Application structure and styling |

## 🏗️ Architecture Overview

The application uses three main layers:

### 1. React Application
Responsible for:
- Rendering the notification interface.
- Handling user interactions.
- Managing application state.
- Communicating with the IndexedDB layer.

### 2. Service Worker
Responsible for:
- Handling browser notification-related events.
- Supporting notification processing independently of the React UI where applicable.
- Managing notification-related background functionality.

### 3. IndexedDB
Responsible for:
- Creating and managing the browser database.
- Persisting notification records.
- Reading and retrieving stored notifications.
- Maintaining notification data across page reloads.

## 🔄 Application Flow

1. The user creates a notification through the React application.
2. The application sends the notification data to the IndexedDB layer.
3. IndexedDB stores the notification persistently.
4. The React application retrieves stored notifications and displays them.
5. The Service Worker handles supported browser notification events independently of the application's UI lifecycle.

## 📂 Project Structure

```text
notification-center/
│
├── public/
│   └── service-worker.js
│
├── src/
│   ├── components/
│   ├── services/
│   │   └── indexedDB.js
│   ├── App.jsx
│   └── main.jsx
│
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

*Note: Update the folder structure above to match the actual project structure.*

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- A modern browser with Service Worker and IndexedDB support.

### Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/notification-center.git
```

Navigate to the project directory:

```bash
cd notification-center
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

### Production Build

```bash
npm run build
```

## 🧠 Technical Concepts Demonstrated

This project explores the following frontend engineering concepts:

- Browser APIs and Service Worker lifecycle.
- IndexedDB database creation and version management.
- Asynchronous JavaScript and Promise-based operations.
- Separation of UI and data persistence layers.
- Client-side data persistence.
- React state management and component architecture.

## 🔮 Future Enhancements

- Notification read/unread status.
- Notification categories and
