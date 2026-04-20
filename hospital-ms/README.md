# 🏥 Hospital Management System

A full-stack Hospital Management System built with **Node.js + Express** (backend) and **Vanilla HTML/CSS/JS** (frontend), backed by **PostgreSQL**.

---

## 📁 Project Structure

```
hospital-ms/
├── backend/
│   ├── src/
│   │   ├── app.js                    # Express app setup
│   │   ├── server.js                 # Entry point (DB verify + listen)
│   │   ├── database/
│   │   │   ├── db.js                 # PostgreSQL pool
│   │   │   ├── schema.sql            # All tables, indexes, triggers
│   │   │   └── seed.js               # Sample data seeder
│   │   ├── middleware/
│   │   │   ├── auth.js               # JWT authenticate + authorize()
│   │   │   ├── errorHandler.js       # Global error handler
│   │   │   └── validate.js           # express-validator result checker
│   │   ├── utils/
│   │   │   ├── jwt.js                # generateToken / verifyToken
│   │   │   └── response.js           # sendSuccess / sendError helpers
│   │   └── modules/
│   │       ├── auth/
│   │       │   ├── auth.validator.js
│   │       │   ├── auth.repository.js
│   │       │   ├── auth.service.js
│   │       │   ├── auth.controller.js
│   │       │   └── auth.routes.js
│   │       ├── patients/             # (same 5-file pattern)
│   │       ├── doctors/              # (same 5-file pattern)
│   │       ├── appointments/         # (same 5-file pattern)
│   │       └── billing/              # (same 5-file pattern)
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
└── frontend/
    ├── login.html
    ├── register.html
    ├── dashboard.html
    ├── patients.html
    ├── doctors.html
    ├── appointments.html
    ├── billing.html
    ├── css/
    │   └── style.css
    └── js/
        ├── api.js           # Central fetch client + helpers
        ├── auth.js
        ├── dashboard.js
        ├── patients.js
        ├── doctors.js
        ├── appointments.js
        └── billing.js
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

### 1 — Clone & Install

```bash
cd hospital-ms/backend
npm install
```

### 2 — Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hospital_ms
DB_USER=postgres
DB_PASSWORD=yourpassword
JWT_SECRET=change_this_secret
JWT_EXPIRES_IN=7d
```

### 3 — Create the Database

```bash
# Connect to PostgreSQL and create the database
psql -U postgres -c "CREATE DATABASE hospital_ms;"

# Run the schema
psql -U postgres -d hospital_ms -f src/database/schema.sql
```

### 4 — Seed Sample Data

```bash
npm run seed
```

This creates:

| Role    | Email                      | Password   |
|---------|----------------------------|------------|
| Admin   | admin@hospital.com         | admin123   |
| Doctor  | sarah.lee@hospital.com     | doctor123  |
| Doctor  | mark.davis@hospital.com    | doctor123  |
| Patient | john@email.com             | patient123 |
| Patient | emma@email.com             | patient123 |

### 5 — Start the Server

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

Server starts at **http://localhost:5000**

### 6 — Open the Frontend

Open your browser and navigate to:
```
http://localhost:5000/login.html
```

The Express server also serves the `frontend/` folder as static files.

---

## 🗄️ Database Schema

```
users ──┬─── patients ─── appointments ─── doctors
        │                       │
        └─── doctors            └─── bills
                                       │
                               patients ────┘
```

### Tables

| Table        | Key Fields |
|--------------|-----------|
| `users`      | id, name, email, password, role (admin/doctor/patient) |
| `patients`   | id, user_id→users, first_name, last_name, dob, gender, phone, blood_type |
| `doctors`    | id, user_id→users, first_name, last_name, specialization, email, fee |
| `appointments` | id, patient_id→patients, doctor_id→doctors, date, time, status |
| `bills`      | id, patient_id→patients, appointment_id→appointments, amount, status |

---

## 📡 API Reference

All protected endpoints require: `Authorization: Bearer <token>`

### Auth

| Method | Endpoint           | Access | Description        |
|--------|--------------------|--------|--------------------|
| POST   | `/api/auth/register` | Public | Register new user  |
| POST   | `/api/auth/login`    | Public | Login, get token   |
| GET    | `/api/auth/me`       | Any    | Get own profile    |

### Patients

| Method | Endpoint              | Access         | Description           |
|--------|-----------------------|----------------|-----------------------|
| GET    | `/api/patients`        | Any auth       | List / search patients |
| GET    | `/api/patients/:id`    | Any auth       | Get one patient        |
| POST   | `/api/patients`        | Admin, Doctor  | Create patient         |
| PUT    | `/api/patients/:id`    | Admin, Doctor  | Update patient         |
| DELETE | `/api/patients/:id`    | Admin only     | Delete patient         |

### Doctors

| Method | Endpoint           | Access   | Description     |
|--------|--------------------|----------|-----------------|
| GET    | `/api/doctors`      | Any auth | List doctors    |
| GET    | `/api/doctors/:id`  | Any auth | Get one doctor  |
| POST   | `/api/doctors`      | Admin    | Add doctor      |
| PUT    | `/api/doctors/:id`  | Admin    | Update doctor   |

### Appointments

| Method | Endpoint                        | Access         | Description        |
|--------|---------------------------------|----------------|--------------------|
| GET    | `/api/appointments`              | Any auth       | List appointments  |
| GET    | `/api/appointments/:id`          | Any auth       | Get one            |
| POST   | `/api/appointments`              | Any auth       | Book appointment   |
| PATCH  | `/api/appointments/:id/cancel`   | Any auth       | Cancel             |
| PATCH  | `/api/appointments/:id/complete` | Admin, Doctor  | Mark completed     |

### Billing

| Method | Endpoint                | Access | Description     |
|--------|-------------------------|--------|-----------------|
| GET    | `/api/bills`             | Any    | List all bills  |
| GET    | `/api/bills/:id`         | Any    | Get one bill    |
| POST   | `/api/bills`             | Admin  | Create bill     |
| PATCH  | `/api/bills/:id/pay`     | Admin  | Mark as paid    |
| PATCH  | `/api/bills/:id/cancel`  | Admin  | Cancel bill     |

---

## 🏗️ Architecture

### Layered MVC Pattern (per module)

```
HTTP Request
     ↓
  Routes          (express Router — wires validators, middleware, controller)
     ↓
  Validator       (express-validator rules)
     ↓
  Middleware      (authenticate JWT → attach req.user; authorize by role)
     ↓
  Controller      (reads req, calls service, sends response)
     ↓
  Service         (business logic — validation, guards, orchestration)
     ↓
  Repository      (all SQL queries — only layer that talks to DB)
     ↓
  PostgreSQL
```

### Key Design Decisions

- **Repository pattern** keeps SQL out of business logic. Easy to swap DB later.
- **Service layer** owns all business rules (e.g. "can't cancel an already-cancelled appointment").
- **Dynamic UPDATE builder** in repositories only sets provided fields — avoids overwriting nulls.
- **Global error handler** in `errorHandler.js` catches PostgreSQL error codes (unique violation, FK violation) and JWT errors uniformly.
- **`sendSuccess` / `sendError`** helpers ensure every response has the same `{ success, message, data }` shape.
- **Role-based frontend** hides admin buttons using the stored user role — combined with backend guards for real security.

---

## 🔐 Role Permissions Summary

| Feature              | Admin | Doctor | Patient |
|----------------------|-------|--------|---------|
| View patients        | ✅    | ✅     | ✅      |
| Create/Update patient| ✅    | ✅     | ❌      |
| Delete patient       | ✅    | ❌     | ❌      |
| Add doctor           | ✅    | ❌     | ❌      |
| Book appointment     | ✅    | ✅     | ✅      |
| Cancel appointment   | ✅    | ✅     | ✅      |
| Complete appointment | ✅    | ✅     | ❌      |
| Create/Manage bills  | ✅    | ❌     | ❌      |

---

## 🛠️ Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Runtime   | Node.js 18 |
| Framework | Express 4  |
| Database  | PostgreSQL 14+ via `pg` |
| Auth      | JWT (`jsonwebtoken`) |
| Hashing   | bcryptjs |
| Validation| express-validator |
| Frontend  | Vanilla HTML / CSS / JavaScript |
| Dev tool  | nodemon |
