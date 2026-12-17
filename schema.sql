DROP DATABASE IF EXISTS labslot;
CREATE DATABASE labslot CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE labslot;

CREATE TABLE users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('user','supervisor','admin') NOT NULL DEFAULT 'user'
) ENGINE=InnoDB;

CREATE TABLE rooms (
  room_id   INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(100) NOT NULL UNIQUE,
  capacity  INT NOT NULL CHECK (capacity > 0),
  type      ENUM('Computer Lab','Smart Classroom') NOT NULL,
  equipment VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE bookings (
  booking_id   INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT NOT NULL,
  room_id      INT NOT NULL,
  booking_date DATE NOT NULL,
  start_time   TIME NOT NULL,
  end_time     TIME NOT NULL,
  purpose      VARCHAR(255) NOT NULL,
  status       ENUM('pending','approved','rejected','cancelled') NOT NULL DEFAULT 'pending',
  CHECK (end_time > start_time),
  FOREIGN KEY (user_id) REFERENCES users(user_id),
  FOREIGN KEY (room_id) REFERENCES rooms(room_id),
  INDEX idx_room_date (room_id, booking_date)
) ENGINE=InnoDB;

CREATE TABLE approvals (
  approval_id   INT AUTO_INCREMENT PRIMARY KEY,
  booking_id    INT NOT NULL UNIQUE,
  supervisor_id INT NOT NULL,
  decision      ENUM('approved','rejected') NOT NULL,
  reason        VARCHAR(255),
  decision_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(booking_id),
  FOREIGN KEY (supervisor_id) REFERENCES users(user_id)
) ENGINE=InnoDB;

DELIMITER $$

CREATE TRIGGER trg_booking_insert BEFORE INSERT ON bookings
FOR EACH ROW
BEGIN
  DECLARE v_room INT;
  SELECT room_id INTO v_room FROM rooms WHERE room_id = NEW.room_id FOR UPDATE;

  IF NEW.status IN ('pending','approved') AND EXISTS (
    SELECT 1 FROM bookings
    WHERE room_id = NEW.room_id AND booking_date = NEW.booking_date
      AND status = 'approved'
      AND NEW.start_time < end_time AND NEW.end_time > start_time
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Booking conflict: room already booked';
  END IF;
END$$

CREATE TRIGGER trg_booking_update BEFORE UPDATE ON bookings
FOR EACH ROW
BEGIN
  DECLARE v_room INT;
  SELECT room_id INTO v_room FROM rooms WHERE room_id = NEW.room_id FOR UPDATE;

  IF NEW.status = 'approved' AND EXISTS (
    SELECT 1 FROM bookings
    WHERE room_id = NEW.room_id AND booking_date = NEW.booking_date
      AND status = 'approved' AND booking_id <> OLD.booking_id
      AND NEW.start_time < end_time AND NEW.end_time > start_time
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Booking conflict: room already booked';
  END IF;
END$$

DELIMITER ;

INSERT INTO users (name, email, password_hash, role) VALUES
('Test Student',    'student@example.com',    'TEMP_HASH', 'user'),
('Test Supervisor', 'supervisor@example.com', 'TEMP_HASH', 'supervisor'),
('Test Admin',      'admin@example.com',      'TEMP_HASH', 'admin');

INSERT INTO rooms (name, capacity, type, equipment) VALUES
('Software Engineering Lab 1', 35, 'Computer Lab',    '35 Desktop PCs, Smart Board'),
('Smart Auditorium B-204',     60, 'Smart Classroom', 'Interactive Projector, Audio System'),
('AI & Data Computing Lab 3',  30, 'Computer Lab',    '30 GPU Workstations, Dual Monitors');

INSERT INTO bookings (user_id, room_id, booking_date, start_time, end_time, purpose, status) VALUES
(1, 1, CURDATE() + INTERVAL 7 DAY, '09:00', '10:30', 'Sprint Review', 'approved'),
(1, 2, CURDATE() + INTERVAL 7 DAY, '12:30', '14:00', 'Presentation',  'pending');

INSERT INTO approvals (booking_id, supervisor_id, decision, reason) VALUES
(1, 2, 'approved', 'Room is free');