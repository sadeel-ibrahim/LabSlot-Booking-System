const LABSLOT_STORAGE_KEY = "labslot_state_v1";

const DEFAULT_STATE = {
  users: [
    { user_id: 1, name: "Student Account #2301", email: "student@example.com", role: "user" },
    { user_id: 2, name: "Supervisor Account", email: "supervisor@example.com", role: "supervisor" },
    { user_id: 3, name: "System Administrator", email: "admin@example.com", role: "admin" }
  ],
  rooms: [
    {
      room_id: 1,
      name: "Software Engineering Lab 1",
      capacity: 35,
      type: "Computer Lab",
      equipment: "35 Desktop PCs, Smart Board, High-Speed LAN",
      slots: ["09:00 - 10:30", "11:00 - 12:30", "14:00 - 15:30"]
    },
    {
      room_id: 2,
      name: "Smart Auditorium B-204",
      capacity: 60,
      type: "Smart Classroom",
      equipment: "Interactive Projector, Wireless Mic, Audio System",
      slots: ["08:30 - 10:00", "12:30 - 14:00"]
    },
    {
      room_id: 3,
      name: "AI & Data Computing Lab 3",
      capacity: 30,
      type: "Computer Lab",
      equipment: "30 GPU Workstations, Dual Monitors, Projector",
      slots: ["10:30 - 12:00", "13:30 - 15:00", "15:00 - 16:30"]
    },
    {
      room_id: 4,
      name: "Networks & Security Lab 2",
      capacity: 30,
      type: "Computer Lab",
      equipment: "30 PCs, Cisco Routers & Switches",
      slots: ["10:30 - 12:00", "14:00 - 15:30"]
    }
  ],
  bookings: [
    {
      booking_id: "BK-1042",
      user_id: 1,
      requester_name: "Student Account #2301",
      requester_role: "Student • CS Department",
      room_id: 1,
      room_name: "Software Engineering Lab 1",
      room_type: "Computer Lab",
      booking_date: "2026-11-26",
      display_date: "Nov 26, 2026",
      time_slot: "09:00 AM – 10:30 AM",
      start_time: "09:00",
      end_time: "10:30",
      purpose: "Software Engineering Sprint Review",
      status: "pending",
      reason: ""
    },
    {
      booking_id: "BK-1039",
      user_id: 1,
      requester_name: "Student Account #2301",
      requester_role: "Student • CS Department",
      room_id: 2,
      room_name: "Smart Auditorium B-204",
      room_type: "Smart Classroom",
      booking_date: "2026-11-29",
      display_date: "Nov 29, 2026",
      time_slot: "12:30 PM – 02:00 PM",
      start_time: "12:30",
      end_time: "14:00",
      purpose: "Graduation Project Presentation",
      status: "approved",
      reason: "Approved for academic session"
    },
    {
      booking_id: "BK-1028",
      user_id: 1,
      requester_name: "Student Account #2301",
      requester_role: "Student • CS Department",
      room_id: 3,
      room_name: "AI & Data Computing Lab 3",
      room_type: "Computer Lab",
      booking_date: "2026-11-20",
      display_date: "Nov 20, 2026",
      time_slot: "10:30 AM – 12:00 PM",
      start_time: "10:30",
      end_time: "12:00",
      purpose: "Deep Learning Model Training",
      status: "rejected",
      reason: "Scheduled hardware maintenance"
    },
    {
      booking_id: "BK-1015",
      user_id: 1,
      requester_name: "Student Account #2301",
      requester_role: "Student • CS Department",
      room_id: 1,
      room_name: "Software Engineering Lab 1",
      room_type: "Computer Lab",
      booking_date: "2026-11-12",
      display_date: "Nov 12, 2026",
      time_slot: "02:00 PM – 03:30 PM",
      start_time: "14:00",
      end_time: "15:30",
      purpose: "Database Design Workshop",
      status: "approved",
      reason: "Approved for academic session"
    }
  ],
  draftSelection: {
    room_name: "Software Engineering Lab 1",
    room_meta: "Computer Lab • Capacity: 35 Seats • 35 PCs, Smart Board",
    short_room: "SE Lab 1",
    date_label: "Nov 26, 2026",
    time_slot: "09:00 AM – 10:30 AM"
  }
};

function getLabSlotState() {
  const saved = localStorage.getItem(LABSLOT_STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(LABSLOT_STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
    return structuredClone(DEFAULT_STATE);
  }
  try {
    return JSON.parse(saved);
  } catch {
    localStorage.setItem(LABSLOT_STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
    return structuredClone(DEFAULT_STATE);
  }
}

function saveLabSlotState(state) {
  localStorage.setItem(LABSLOT_STORAGE_KEY, JSON.stringify(state));
}

function resetLabSlotState() {
  localStorage.setItem(LABSLOT_STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
  return structuredClone(DEFAULT_STATE);
}
