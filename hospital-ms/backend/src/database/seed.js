/**
 * seed.js — Populates the SQLite database with schema + sample data.
 * Run: npm run seed
 *
 * Safe to re-run: uses INSERT OR IGNORE so duplicates are skipped.
 */
require('dotenv').config();
const fs      = require('fs');
const path    = require('path');
const bcrypt  = require('bcryptjs');
const { db }  = require('./db');

const schemaPath = path.join(__dirname, 'schema.sql');

// ── 1. Apply schema (CREATE TABLE IF NOT EXISTS is idempotent) ─
console.log('📐 Applying schema…');
const schema = fs.readFileSync(schemaPath, 'utf8');
db.exec(schema);
console.log('✅ Schema applied\n');

// ── 2. Seed users ──────────────────────────────────────────────
const adminPwd  = bcrypt.hashSync('admin123',   10);
const doctorPwd = bcrypt.hashSync('doctor123',  10);
const patPwd    = bcrypt.hashSync('patient123', 10);

const insertUser = db.prepare(`
  INSERT OR IGNORE INTO users (name, email, password, role)
  VALUES (?, ?, ?, ?)
`);

const users = [
  ['Admin User',     'admin@hospital.com',         adminPwd,  'admin'],
  ['Dr. Sarah Lee',  'sarah.lee@hospital.com',      doctorPwd, 'doctor'],
  ['Dr. Mark Davis', 'mark.davis@hospital.com',     doctorPwd, 'doctor'],
  ['John Patient',   'john@email.com',              patPwd,    'patient'],
  ['Emma Wilson',    'emma@email.com',               patPwd,    'patient'],
];

const seedUsers = db.transaction(() => {
  users.forEach((u) => insertUser.run(...u));
});
seedUsers();
console.log('✅ Users seeded');

// Helper — get user id by email
const getUserId = (email) =>
  db.prepare('SELECT id FROM users WHERE email = ?').get(email)?.id;

// ── 3. Seed doctors ────────────────────────────────────────────
const insertDoctor = db.prepare(`
  INSERT OR IGNORE INTO doctors
    (user_id, first_name, last_name, specialization, phone, email, schedule_days, consultation_fee)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const seedDoctors = db.transaction(() => {
  insertDoctor.run(getUserId('sarah.lee@hospital.com'),  'Sarah', 'Lee',   'Cardiology',   '555-0101', 'sarah.lee@hospital.com',  'Mon-Fri', 150.00);
  insertDoctor.run(getUserId('mark.davis@hospital.com'), 'Mark',  'Davis', 'Orthopedics',  '555-0102', 'mark.davis@hospital.com', 'Tue-Sat', 120.00);
});
seedDoctors();
console.log('✅ Doctors seeded');

// Helper — get id by table + field
const getId = (table, field, val) =>
  db.prepare(`SELECT id FROM ${table} WHERE ${field} = ?`).get(val)?.id;

// ── 4. Seed patients ───────────────────────────────────────────
const insertPatient = db.prepare(`
  INSERT INTO patients
    (user_id, first_name, last_name, date_of_birth, gender, phone, address, blood_type, emergency_contact)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

// Only seed if no patients exist yet
if (!db.prepare('SELECT 1 FROM patients LIMIT 1').get()) {
  const seedPatients = db.transaction(() => {
    insertPatient.run(getUserId('john@email.com'), 'John', 'Patient', '1985-06-15', 'male',   '555-1001', '123 Main St, Springfield', 'A+', 'Jane Patient - 555-1002');
    insertPatient.run(getUserId('emma@email.com'), 'Emma', 'Wilson',  '1992-11-30', 'female', '555-2001', '456 Oak Ave, Springfield',  'O-', 'Tom Wilson - 555-2002');
  });
  seedPatients();
}
console.log('✅ Patients seeded');

// ── 5. Seed appointments ───────────────────────────────────────
const johnId  = getId('patients', 'first_name', 'John');
const emmaId  = getId('patients', 'first_name', 'Emma');
const sarahId = getId('doctors',  'first_name', 'Sarah');
const markId  = getId('doctors',  'first_name', 'Mark');

const insertAppt = db.prepare(`
  INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason, status)
  VALUES (?, ?, ?, ?, ?, ?)
`);

if (!db.prepare('SELECT 1 FROM appointments LIMIT 1').get()) {
  const seedAppts = db.transaction(() => {
    // Upcoming appointment (3 days from now)
    const future = new Date();
    future.setDate(future.getDate() + 3);
    const futureDate = future.toISOString().split('T')[0];

    // Past appointment
    const past = new Date();
    past.setDate(past.getDate() - 7);
    const pastDate = past.toISOString().split('T')[0];

    insertAppt.run(johnId, sarahId, futureDate, '09:30', 'Routine heart check-up', 'scheduled');
    insertAppt.run(emmaId, markId,  pastDate,   '14:00', 'Knee pain assessment',   'completed');
  });
  seedAppts();
}
console.log('✅ Appointments seeded');

// ── 6. Seed bills ──────────────────────────────────────────────
const appt1 = db.prepare('SELECT id FROM appointments WHERE patient_id = ? LIMIT 1').get(johnId);
const appt2 = db.prepare('SELECT id FROM appointments WHERE patient_id = ? LIMIT 1').get(emmaId);

const insertBill = db.prepare(`
  INSERT INTO bills (patient_id, appointment_id, description, amount, status, paid_at)
  VALUES (?, ?, ?, ?, ?, ?)
`);

if (!db.prepare('SELECT 1 FROM bills LIMIT 1').get()) {
  const seedBills = db.transaction(() => {
    insertBill.run(johnId, appt1?.id, 'Cardiology consultation fee',         150.00, 'pending', null);
    insertBill.run(emmaId, appt2?.id, 'Orthopedics consultation + X-Ray',   250.00, 'paid',    new Date().toISOString());
  });
  seedBills();
}
console.log('✅ Bills seeded');

// ── Done ───────────────────────────────────────────────────────
console.log('\n🎉 Seed complete!\n');
console.log('Default credentials:');
console.log('  Admin   → admin@hospital.com          / admin123');
console.log('  Doctor  → sarah.lee@hospital.com      / doctor123');
console.log('  Patient → john@email.com              / patient123\n');
