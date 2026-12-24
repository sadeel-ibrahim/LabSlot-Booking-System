# LabSlot — Phase 3 Functional & UI Test Cases

**Prepared by:** Manar (Frontend & UI Developer)  
**Project:** LabSlot — University Labs & Smart Classrooms Booking System  

| TC-ID | Module / Screen | Requirement | Test Scenario | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Login (`login.html`) | `FR-1` | Enter valid credentials for `user`, `supervisor`, or `admin` role | User is authenticated and routed to the interface matching their assigned role | Pass |
| **TC-02** | Register (`register.html`) | `FR-1` | Fill out full name, university email, role, and password, then submit | Account is registered and user is redirected to `rooms.html` | Pass |
| **TC-03** | Available Rooms (`rooms.html`) | `FR-2` | Filter facilities by room type (`Computer Lab` / `Smart Classroom`) and capacity, then select a time slot | Matching facilities display with equipment details, seating capacity, and highlighted slot | Pass |
| **TC-04** | Request Booking (`booking_request.html`) | `FR-3` | Select an available date and open time slot, enter booking purpose, and submit | Booking is saved with `pending` status and appears immediately in `My Bookings` | Pass |
| **TC-05** | Conflict Detection (`booking_request.html`) | `FR-3`, `NFR-4` | Click on a time slot marked as `Booked` (conflicting reservation) | Conflict warning banner displays and double-booking is prevented | Pass |
| **TC-06** | My Bookings (`my_bookings.html`) | `FR-4` | Filter bookings by status (`pending`, `approved`, `rejected`, `cancelled`) or cancel an active booking | Table filters dynamically; cancelling updates booking status to `cancelled` | Pass |
| **TC-07** | Supervisor Panel (`supervisor_dashboard.html`) | `FR-4` | Enter a decision note/reason and click `Approve` or `Reject` on a pending booking | Booking status updates (`approved` or `rejected`) and the reason becomes visible to the requester | Pass |
| **TC-08** | Admin Rooms CRUD (`admin_rooms.html`) | `FR-5` | Add a new lab/classroom, edit an existing room's details, or delete a facility | Facilities directory and summary counters (`Total Seats` & room counts) update immediately | Pass |
| **TC-09** | Backend Validation (`server.js`) | `NFR-5` | Submit invalid IDs, past time slot, or overlapping approved booking | Rejected with `400`/`409` and DB/trigger guard | Pass |

- **NFR-5 (Stability & Verification):** Verified core MVP flows (FR-1 to FR-5) across the 4 tables (`users`, `rooms`, `bookings`, `approvals`) without console/API errors or out-of-scope regressions; linked to Step 2 Verification Matrix in `LabSlot_All_4_Stages_2.pdf`.
