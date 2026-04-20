-- ============================================================
--  Hospital Management System — SQLite Schema
--  Run once via the seed script (it calls this automatically).
-- ============================================================

PRAGMA foreign_keys = ON;

-- ─────────────────────────────────────────────
--  USERS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  email      TEXT    NOT NULL UNIQUE,
  password   TEXT    NOT NULL,
  role       TEXT    NOT NULL DEFAULT 'patient'
               CHECK (role IN ('admin', 'doctor', 'patient')),
  is_active  INTEGER NOT NULL DEFAULT 1,
  created_at TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- ─────────────────────────────────────────────
--  PATIENTS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS patients (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id           INTEGER REFERENCES users(id) ON DELETE SET NULL,
  first_name        TEXT NOT NULL,
  last_name         TEXT NOT NULL,
  date_of_birth     TEXT,
  gender            TEXT CHECK (gender IN ('male', 'female', 'other')),
  phone             TEXT,
  address           TEXT,
  blood_type        TEXT,
  emergency_contact TEXT,
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─────────────────────────────────────────────
--  DOCTORS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS doctors (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id          INTEGER REFERENCES users(id) ON DELETE SET NULL,
  first_name       TEXT NOT NULL,
  last_name        TEXT NOT NULL,
  specialization   TEXT NOT NULL,
  phone            TEXT,
  email            TEXT NOT NULL UNIQUE,
  schedule_days    TEXT    DEFAULT 'Mon-Fri',
  consultation_fee REAL    DEFAULT 0.00,
  is_available     INTEGER NOT NULL DEFAULT 1,
  created_at       TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- ─────────────────────────────────────────────
--  APPOINTMENTS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS appointments (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id       INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id        INTEGER NOT NULL REFERENCES doctors(id)  ON DELETE CASCADE,
  appointment_date TEXT    NOT NULL,
  appointment_time TEXT    NOT NULL,
  status           TEXT    NOT NULL DEFAULT 'scheduled'
                     CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  reason           TEXT,
  notes            TEXT,
  created_at       TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─────────────────────────────────────────────
--  BILLS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bills (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id     INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  appointment_id INTEGER REFERENCES appointments(id) ON DELETE SET NULL,
  description    TEXT NOT NULL,
  amount         REAL NOT NULL CHECK (amount >= 0),
  status         TEXT NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'paid', 'cancelled')),
  issued_at      TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at        TEXT,
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─────────────────────────────────────────────
--  INDEXES
-- ─────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_patients_user_id     ON patients(user_id);
CREATE INDEX IF NOT EXISTS idx_doctors_user_id      ON doctors(user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor  ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date    ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_bills_patient        ON bills(patient_id);
CREATE INDEX IF NOT EXISTS idx_bills_status         ON bills(status);

-- ─────────────────────────────────────────────
--  AUTO-UPDATE updated_at TRIGGERS
-- ─────────────────────────────────────────────
CREATE TRIGGER IF NOT EXISTS trg_users_updated_at
  AFTER UPDATE ON users FOR EACH ROW
  BEGIN UPDATE users SET updated_at = datetime('now') WHERE id = OLD.id; END;

CREATE TRIGGER IF NOT EXISTS trg_patients_updated_at
  AFTER UPDATE ON patients FOR EACH ROW
  BEGIN UPDATE patients SET updated_at = datetime('now') WHERE id = OLD.id; END;

CREATE TRIGGER IF NOT EXISTS trg_doctors_updated_at
  AFTER UPDATE ON doctors FOR EACH ROW
  BEGIN UPDATE doctors SET updated_at = datetime('now') WHERE id = OLD.id; END;

CREATE TRIGGER IF NOT EXISTS trg_appointments_updated_at
  AFTER UPDATE ON appointments FOR EACH ROW
  BEGIN UPDATE appointments SET updated_at = datetime('now') WHERE id = OLD.id; END;

CREATE TRIGGER IF NOT EXISTS trg_bills_updated_at
  AFTER UPDATE ON bills FOR EACH ROW
  BEGIN UPDATE bills SET updated_at = datetime('now') WHERE id = OLD.id; END;
