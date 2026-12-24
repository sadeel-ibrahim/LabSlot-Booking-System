# LabSlot Booking System

Computer Labs & Smart Classrooms Booking System (MVP) — **Software Engineering (901341) PBL Project**, Team LabSlot.

## Overview
This repository contains the source code, relational database scripts, test cases, and documentation for the **LabSlot Booking System** MVP (3-Tier architecture, 4 core tables, `FR-1` to `FR-5`, `NFR-1` to `NFR-5`), including booking conflict-prevention logic, role-based access control, and frontend user interfaces.

## Repository Structure
- `src/` — Backend scripts (`server.js`, `seed.js`), client state helper (`mockData.js`), and HTML views.
- `database/` — Database schema and SQL scripts (`schema.sql`, `labslot.sql`).
- `tests/` — Functional and UI test cases (`labslot_test_cases.md`).
- Root — `package.json`, `README.md`, `.gitignore`.

## Completed Tasks & Team Roles
- **Sadeel Ibrahim (Team Leader & Integration):** Created and organized the GitHub repository, managed collaborators and branches, oversaw merges into `main`, and coordinated repository integration and final submission.
- **Arwa (Database & Schema):** Designed and prepared the relational database schema and tables (`database/schema.sql`, `database/labslot.sql`).
- **Balqees (Backend):** Developed the Node.js/Express backend (`src/server.js`, `src/seed.js`, `package.json`), booking conflict-prevention logic, and role-based access control.
- **Manar (Frontend, Docs & Tests):** Built and structured the frontend screens (`src/*.html`), `src/mockData.js`, and test cases (`tests/labslot_test_cases.md`).

## Key Project Files
- **Frontend:** `src/login.html`, `src/register.html`, `src/rooms.html`, `src/booking_request.html`, `src/my_bookings.html`, `src/supervisor_dashboard.html`, `src/admin_rooms.html`, `src/mockData.js`
- **Backend:** `src/server.js`, `src/seed.js`, `package.json`
- **Database:** `database/schema.sql`, `database/labslot.sql`
- **Testing & Documentation:** `tests/labslot_test_cases.md`, `README.md`

## Local Setup Requirements
1. Start **MySQL** (e.g., via XAMPP) and import **`database/schema.sql`** into phpMyAdmin/MySQL.
2. Copy `.env.example` to `.env` (if present in your local environment) and configure your database credentials and `JWT_SECRET`.
3. Install dependencies, seed data, and start the backend (`npm start` runs `node src/server.js`):
   ```bash
   npm install
   npm run seed
   npm start 
   ```


   ### Final Pre-Submission Checklist (Step 5)
- [x] Working System (MVP): Covers FR-1 to FR-5 & NFR-1 to NFR-5 across 4 core tables (`users`, `rooms`, `bookings`, `approvals`) on a 3-Tier architecture.
- [x] Quick User Guide: Included in `LabSlot_All_4_Stages_2.pdf` (Step 3).
- [x] Moodle & GitHub: `README.md` updated, `main` branch current, `dromali123-lang` access verified, Moodle status set to **Submitted**.
