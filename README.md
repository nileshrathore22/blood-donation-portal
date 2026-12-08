# BloodConnect — Full-Stack MERN Blood Donation & Donor Coordination Portal

> **Project 33 | Stack: MongoDB Atlas + Express.js + React.js + Node.js + Nodemailer SMTP + AI Engine**

## Live Demo
> Hosted on Netlify — https://blood-donation-portal-a3ax.netlify.app/

A high-resolution, clinical-grade MERN stack platform for blood donor coordination, dynamic MongoDB-backed donor registration, emergency hospital requests, donation camp appointments, automated Gmail SMTP notifications, and AI donor matching & demand forecasting.

---

## Architecture & Modules

| Module | Route | Backend API | Description |
|---|---|---|---|
| **Home & Compatibility** | `/` | `/api/config/form-fields`, `/api/ai/insights` | 4K Bento Hero with live MongoDB telemetry, eligibility checklist, ABO/Rh compatibility matrix, and camp preview |
| **Donor Directory** | `/directory` | `GET /api/donors` | Live searchable directory from MongoDB filtered by blood group, city, and availability |
| **Register as a Donor** | `/register` | `GET /api/config/form-fields`, `POST /api/donors` | Dynamic form fields served from backend schema; saves to MongoDB & emails Donor Card via SMTP |
| **Blood Requests & Sync** | `/requests` | `GET / POST /api/requests`, `POST /api/ai/match-donors` | Live hospital requests, create urgent requests with SMTP alerts, and AI Donor Smart Matcher |
| **Campaigns & Appointments** | `/campaigns` | `GET /api/campaigns`, `POST /api/campaigns/:id/register` | Reserve donation camp slots in MongoDB, receive SMTP pass, and track attendance |
| **AI Donation Insights** | `/insights` | `GET /api/ai/insights`, `POST /api/ai/match-donors` | Live MongoDB aggregations, next-month AI demand forecast, suggested drives, and matcher simulator |
| **Contact & Support** | `/contact` | `POST /api/contact`, `GET /api/contact` | Saves inquiry directly into MongoDB and sends confirmation + admin emails via Gmail SMTP |
| **Floating AI Assistant** | Global Widget | `POST /api/ai/chat` | Live database-aware assistant (supports Gemini API + built-in clinical rule engine) |

---

## Running Locally in VS Code

Open **two terminals** in VS Code (`Ctrl + ~`):

### Terminal 1 — Start Backend (Express + MongoDB + SMTP + AI)
```powershell
cd F:\MERN-STACK\blood-donation-portal\server
npm install
npm start
# Runs on http://localhost:5000
```

### Terminal 2 — Start Frontend (React)
```powershell
cd F:\MERN-STACK\blood-donation-portal
npm install
npm start
# Opens http://localhost:3000 (proxies /api/* to http://localhost:5000)
```

---

## Environment Variables (`server/.env`)

See `server/.env.example` for required configuration:
- `PORT=5000`
- `MONGODB_URI=...`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `ADMIN_EMAIL`
- `GEMINI_API_KEY=...`
- `CLIENT_URL=http://localhost:3000`
