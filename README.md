# Cine Bus - Bus Ticket Booking and Management System

This is the **Cine Bus Management System**, built for a software engineering project running on Windows with VS Code.

## Tech Stack
- **Frontend:** React with standard CSS and Lucide Icons
- **Backend:** Node.js with Express.js
- **ORM:** Sequelize
- **Database:** SQLite (default for super easy local testing) or MySQL / SQL Server

---

## Project Structure
- `/backend`: Node.js Express API. Uses Sequelize with a dual-mode database loader (SQLite / MySQL).
- `/frontend`: React SPA dashboard running on `/admin` routing prefix. Includes full Bus and Route CRUD with validations, modals, confirmations, and dynamic flash messages.
- `database.sql`: Raw SQL Schema of the relational database.

---

## Getting Started (Quick Run)

### 1. Backend Setup
1. Open terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *Note: By default, the API will run on port `5000` and automatically create and seed a local SQLite database (`cinebus.sqlite`) so you don't need any local database setup to run it immediately!*
   
   To use MySQL instead:
   - Edit `backend/.env` and set `USE_SQLITE=false`.
   - Configure your local MySQL credentials (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`).
   - Run your MySQL server, and the Sequelize tables will synchronize automatically.

---

### 2. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm start
   ```
   The React application will launch in your browser at `http://localhost:3000/`.

---

## Features Implemented

### Admin Dashboard Overview
- Highlights active fleet stats (Total Buses, Total Routes, and Active Trips count).
- Includes direct links for fleet setup and road link setup.

### Bus Management (CRUD)
- **Read:** Visualizes registered coach records in a clean table (Bus Number, Category/Model, Total seats).
- **Create:** Modal form with validations (e.g. unique bus numbers, seat limits, format requirements).
- **Update:** Pre-populates editable data inside a modal overlay.
- **Delete:** Triggers a safe verification/confirmation dialog before removing any active fleet entry.

### Route Management (CRUD)
- **Read:** Lists route details (Departure → Arrival, Distance in KM, Estimated Travel Duration, and Ticket Pricing).
- **Trips Tracking:** Dynamically counts and displays how many scheduled trips are active on each path.
- **Create/Update:** Modal setup with form validation ensuring departure and arrival points are distinct.
- **Delete:** Triggers verification to prevent accidental path purging.

### Global Notification System
- Responsive flash messages displayed at the top-right of the screen for instant, automatic, or manual dismissible user feedback.
