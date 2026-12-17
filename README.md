# LabSlot Booking System

Computer Labs & Smart Classrooms Booking System (MVP) — **Phase 3: Development, Programming & Testing (10%)**  
Software Engineering (901341) PBL Project, Team LabSlot.

## Overview
This repository contains the source code and documentation for **Phase 3** of the LabSlot Booking System, covering the relational database schema, backend REST API, frontend user interfaces, booking conflict-prevention logic, and test cases.

## Completed Tasks & Team Roles
- **Sadeel Ibrahim (Team Leader):** Created and organized the GitHub repository, managed team collaborators and branches, oversaw merging and integration into `main`, and coordinated the final Phase 3 submission.
- **Arwa:** Designed and prepared the relational database schema and tables (`schema.sql`).
- **Balqees:** Developed the Node.js/Express backend (`server.js`, `seed.js`, `package.json`), implemented booking conflict-prevention logic and role-based access control, and uploaded the backend files to GitHub.
- **Manar:** Built and structured the frontend screens, integrated `mockData.js` (`localStorage`) state handling, uploaded the frontend work to GitHub, and prepared and executed the `Test Cases`.

## Key Project Files
- **Frontend:** `login.html`, `register.html`, `rooms.html`, `booking_request.html`, `my_bookings.html`, `supervisor_dashboard.html`, `admin_rooms.html`, `mockData.js`
- **Backend & Database:** `server.js`, `seed.js`, `package.json`, `schema.sql`
- **Testing & Documentation:** `TEST_CASES.md`, `README.md`

## Local Setup Requirements
1. Start **MySQL** (e.g., via XAMPP) and import **`schema.sql`** into phpMyAdmin/MySQL.
2. Copy `.env.example` to `.env` and configure your database credentials and `JWT_SECRET`.
3. Install dependencies and run the backend from the project directory:
   ```bash
   npm install
   npm run seed
   npm start
