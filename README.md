# Bengaluru CivicFix – Smart Civic Complaint & Resolution System

A complete full-stack MERN (MongoDB, Express.js, React, Node.js) web application enabling Bengaluru citizens to report civic infrastructure issues, government officials to manage and resolve assigned tasks, and administrators to oversee users, categories, assignments, and live city analytics.

---

## Key Features

- **Citizen Portal:** Register/login, submit complaints with Bengaluru ward & optional photograph (`JPG`/`PNG`/`WEBP`), track live status timeline, view official comments, edit/withdraw `Pending` complaints, and manage profile.
- **Official Portal:** View assigned workload statistics, filter complaints by category/area/status/search, inspect photos, post resolution comments, and update statuses (`Assigned`, `In Progress`, `Resolved`, `Rejected`).
- **Admin Command Portal:** Real MongoDB dashboard KPIs, interactive Chart.js analytics (category, status, and area hotspots + CSV export), assign complaints to officials, manage citizens, create/manage officials, and manage civic categories.
- **Security:** `bcryptjs` password hashing, JWT authentication, role-based authorization middleware (`citizen`, `official`, `admin`), input validation (`express-validator`), Helmet headers, and strict CORS.

---

## Project Structure

```text
bengaluru-civicfix/
├── .gitignore
├── README.md
├── render.yaml                 # Render backend deployment blueprint
├── docs/
│   ├── PROJECT_REPORT.md       # Full CIA-3 abstract, SRS, architecture, schema, API & test report
│   ├── SPRINT_AND_WORKLOG.md   # Sprint plan, team roles & daily worklog template
│   └── DEPLOYMENT_GUIDE.md     # Step-by-step GitHub, Atlas, Render & Vercel guide
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── app.js
│   ├── server.js
│   ├── config/                 # MongoDB Atlas connection & civic constants
│   ├── models/                 # Mongoose schemas (User, Complaint, Category)
│   ├── controllers/            # Auth, Complaint, Category, Admin handlers
│   ├── routes/                 # Express REST endpoints
│   ├── middleware/             # JWT auth, role guard, validation, Multer upload, error handler
│   ├── services/               # MongoDB aggregation statistics service
│   ├── utils/                  # JWT sign/verify helpers
│   ├── seed/                   # Safe database seed script (seedData.js)
│   ├── tests/                  # Automated API & QA tests (25 tests)
│   └── uploads/                # Uploaded complaint photographs (gitignored)
└── frontend/
    ├── .env.example
    ├── vercel.json             # SPA rewrite rule for Vercel deployment
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx             # React Router + role-protected routes
        ├── index.css           # Navy, White & Teal civic design system
        ├── components/         # Navbar, Sidebar layout, StatCards, Badges, Filters
        ├── pages/              # Public, Citizen, Official, and Admin pages
        ├── context/            # AuthContext & ToastContext
        ├── services/           # Axios API client & endpoint modules
        └── utils/              # Formatters & URL helpers
```

---

## Quick Start (Local Development)

### 1. Prerequisites
- Node.js `v18+` (verified on `v24.16.0`)
- A free **MongoDB Atlas** cluster (or local MongoDB server)

### 2. Configure Environment Variables
1. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=<your-mongodb-atlas-connection-string>
   JWT_SECRET=<your-long-random-secret>
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   MAX_FILE_SIZE_MB=5
   ```
2. Create `frontend/.env` from `frontend/.env.example`:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   VITE_UPLOADS_BASE_URL=http://localhost:5000
   ```

### 3. Install Dependencies
```powershell
npm install --prefix backend
npm install --prefix frontend
```

### 4. Seed Demo Data
Seeds 1 Admin, 2 Officials, 3 Citizens, 6 Categories, and 12 sample Bengaluru complaints:
```powershell
npm --prefix backend run seed
```

### 5. Run Both Servers
Open two terminals in the root directory:
- **Terminal 1 (Backend):** `npm --prefix backend run dev`
- **Terminal 2 (Frontend):** `npm --prefix frontend run dev`

Open **http://localhost:5173** in your browser.

---

## Demo Credentials (Local Development Seed)

*(Passwords are configurable via `SEED_ADMIN_PASSWORD`, `SEED_OFFICIAL_PASSWORD`, `SEED_CITIZEN_PASSWORD` in `backend/.env`; defaults below are for local demo testing only.)*

| Role | Email | Demo Password |
| :--- | :--- | :--- |
| **Admin** | `admin@civicfix.bengaluru.in` | `AdminDemo@2026` |
| **Official (Roads/Drains)** | `suresh.official@civicfix.bengaluru.in` | `OfficialDemo@2026` |
| **Official (Water/Lights)** | `meenakshi.official@civicfix.bengaluru.in` | `OfficialDemo@2026` |
| **Citizen 1** | `ananya.citizen@civicfix.bengaluru.in` | `CitizenDemo@2026` |
| **Citizen 2** | `karthik.citizen@civicfix.bengaluru.in` | `CitizenDemo@2026` |
| **Citizen 3** | `priya.citizen@civicfix.bengaluru.in` | `CitizenDemo@2026` |

---

## Testing

```powershell
# Run all 25 backend API, RBAC, upload, and QA edge-case tests
npm --prefix backend test

# Build frontend production bundle
npm --prefix frontend run build
```

---

## Documentation & Deployment

- [Full CIA-3 Technical Report](docs/PROJECT_REPORT.md)
- [Sprint Plan, Team Roles & Worklog Template](docs/SPRINT_AND_WORKLOG.md)
- [Cloud Deployment Guide (Atlas + Render + Vercel)](docs/DEPLOYMENT_GUIDE.md)
