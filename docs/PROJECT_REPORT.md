# Bengaluru CivicFix – Smart Civic Complaint & Resolution System
## Technical & Academic Project Report (CIA-3 Assessment)

---

## 1. Project Abstract

**Bengaluru CivicFix** is a full-stack MERN (MongoDB, Express.js, React, Node.js) civic-technology web application designed to streamline urban issue reporting, tracking, and resolution across Bengaluru. Citizens face everyday civic issues such as potholes, garbage accumulation, water leakage, broken streetlights, stormwater drainage blockages, and damaged public infrastructure. Traditional complaint mechanisms suffer from low transparency, manual dispatch delays, and lack of photographic evidence or status traceability.

Bengaluru CivicFix addresses these challenges through a three-role, role-based access control (RBAC) platform serving **Citizens**, **Government Officials**, and **Administrators**. Citizens submit geo-contextual complaints (ward/area, street landmark, category, and optional photograph) and track real-time progress; Administrators monitor city-wide metrics via MongoDB aggregations, manage users/categories, and assign field officials; and Officials filter assigned tasks, post field comments, and update complaint statuses until resolution. Authentication is secured with `bcryptjs` password hashing and signed JSON Web Tokens (JWT), backed by MongoDB Atlas persistence.

---

## 2. Problem Statement

Rapid urbanization in Bengaluru places heavy strain on roads, waste management, water supply, drainage, and street lighting. Existing grievance workflows often rely on fragmented helplines or static web forms that:
- Do not provide a unified, role-separated portal for citizens, field officials, and municipal administrators.
- Lack real-time status history timelines and official resolution comments.
- Do not protect pending complaints cleanly or prevent unauthorized edits after dispatch.
- Lack live, database-driven analytics to identify ward hotspots and category bottlenecks.

---

## 3. Objectives

1. Provide an intuitive, responsive web portal where Bengaluru citizens can register, report civic problems with photographs, and track live resolution progress.
2. Enforce strict role-based security using JWT authentication and `bcryptjs` hashing so Citizens, Officials, and Admins can only access authorized data and actions.
3. Empower Government Officials to filter assigned complaints by category, area, and status, and log field updates/comments.
4. Equip Administrators with live MongoDB-backed dashboards, Chart.js analytics, official assignment workflows, and user/category management.
5. Deliver production-ready error handling, input validation, automated API testing, and cloud deployment readiness.

---

## 4. Existing System vs. Proposed System

| Aspect | Existing System | Proposed System (Bengaluru CivicFix) |
| :--- | :--- | :--- |
| **Submission** | Phone calls, paper forms, or fragmented portals | Unified React web portal with category, area, landmark, and photo upload |
| **Tracking** | Opaque ticket numbers with minimal feedback | Live status badges (`Pending` -> `Assigned` -> `In Progress` -> `Resolved`/`Rejected`) + full `statusHistory` timeline |
| **Access Control** | Manual or weak verification | JWT + `bcryptjs` + Express `protect` & `authorize` middleware |
| **Assignment** | Manual phone/email routing | Dedicated Admin Assignment Console linked to live Official workloads |
| **Analytics** | Static spreadsheets or delayed reports | Real-time MongoDB aggregation charts (Category, Status, Bengaluru Area Hotspots) + CSV export |

---

## 5. Functional Requirements

### A. Citizen
- Register, log in, log out, and update own profile (`name`, `phone`, `area`).
- View personal dashboard statistics (Total, Pending, In Progress, Resolved).
- Submit a new complaint with category, Bengaluru area, location landmark, description, and optional photograph (JPG/PNG/WEBP, max 5 MB).
- Filter/search own complaints, view details and official responses, and edit or withdraw complaints while status is still `Pending`.

### B. Government Official
- Log in and view personal assigned task statistics.
- View and filter assigned complaints by category, area, status, and keyword.
- Inspect uploaded issue photographs and citizen details.
- Update complaint status (`Assigned`, `In Progress`, `Resolved`, `Rejected`) and add resolution comments recorded in `statusHistory`.

### C. Administrator
- View overall system statistics and interactive Chart.js analytics (category, status, and area breakdowns) plus CSV export.
- View, search, activate/deactivate, or remove citizen and official accounts.
- Create new official accounts with department and ward assignments.
- Assign active officials to complaints.
- Create, toggle active/hidden status, and delete civic categories.

---

## 6. Non-Functional Requirements

- **Security:** Passwords salted/hashed with `bcryptjs`; JWT signed with `JWT_SECRET`; `helmet` HTTP security headers; `select: false` and `toJSON` transforms prevent password hash exposure; strict CORS configuration.
- **Reliability & Validation:** Request validation via `express-validator` and Mongoose schemas; Multer file-type and file-size enforcement; centralized JSON error handling (`400`, `401`, `403`, `404`, `409`, `500`).
- **Usability & Responsiveness:** Navy, White, and Teal civic UI built with CSS Grid/Flexbox, responsive mobile sidebar drawer, loading spinners, empty states, and toast alerts.
- **Maintainability:** Clean separation of concerns across `config/`, `models/`, `controllers/`, `routes/`, `middleware/`, `services/`, `utils/`, `components/`, `pages/`, and `context/`.

---

## 7. Software Architecture

```text
+-------------------------------------------------------------------+
|                  React 18 + Vite Frontend (SPA)                   |
|  Public Pages | Citizen Portal | Official Portal | Admin Portal   |
|  AuthContext  | Axios + JWT Interceptor | Chart.js Visualizations |
+---------------------------------+---------------------------------+
                                  | HTTPS / REST JSON + Multipart
                                  v
+-------------------------------------------------------------------+
|               Node.js + Express.js REST API Server                |
|  Helmet + CORS + Morgan -> Routes -> Validation & Multer Upload   |
|  Auth Middleware (JWT protect + authorize role guard)             |
|  Controllers -> Services (MongoDB Aggregations) -> Error Handler  |
+---------------------------------+---------------------------------+
                                  | Mongoose ODM
                                  v
+-------------------------------------------------------------------+
|                 MongoDB Atlas Cloud Database                      |
|      Collections: users | complaints | categories                 |
+-------------------------------------------------------------------+
```

---

## 8. Database Schema

### 8.1 `User` Collection (`backend/models/User.js`)
- `name`: String (required, 2–80 chars)
- `email`: String (required, unique, lowercase)
- `password`: String (required, min 6 chars, `select: false`, bcrypt hashed)
- `phone`: String (required, 8–15 chars)
- `role`: String enum (`'citizen'`, `'official'`, `'admin'`, default `'citizen'`)
- `department`: String (optional, used for officials)
- `area`: String (optional Bengaluru ward/area)
- `isActive`: Boolean (default `true`)
- `createdAt`, `updatedAt`: Automatic Mongoose timestamps

### 8.2 `Complaint` Collection (`backend/models/Complaint.js`)
- `title`: String (required, 5–150 chars)
- `description`: String (required, 10–2000 chars)
- `category`: String (required)
- `location`: String (required, street/landmark)
- `area`: String (required, Bengaluru ward/area)
- `image`: String (nullable `/uploads/<filename>`)
- `status`: String enum (`'Pending'`, `'Assigned'`, `'In Progress'`, `'Resolved'`, `'Rejected'`, default `'Pending'`)
- `citizenId`: ObjectId ref `'User'` (required)
- `assignedOfficialId`: ObjectId ref `'User'` (nullable)
- `officialComment`: String (default `''`)
- `statusHistory`: Array of `{ status, changedBy (ref User), comment, changedAt }`
- `createdAt`, `updatedAt`: Automatic Mongoose timestamps
- Indexes: `{ citizenId: 1, createdAt: -1 }`, `{ assignedOfficialId: 1, status: 1 }`, `{ category: 1, area: 1, status: 1 }`

### 8.3 `Category` Collection (`backend/models/Category.js`)
- `name`: String (required, unique)
- `description`: String
- `isActive`: Boolean (default `true`)
- `createdAt`, `updatedAt`: Automatic Mongoose timestamps

---

## 9. REST API Documentation

### Health & Public Metadata
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns server & MongoDB connection state |
| `GET` | `/api/categories` | Public | Returns active categories, Bengaluru areas, statuses, and live summary counts |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Registers a new citizen account (`201`), prevents duplicate email (`409`) |
| `POST` | `/api/auth/login` | Public | Authenticates user and returns JWT + sanitized user (`200`) |
| `GET` | `/api/auth/me` | Protected | Returns authenticated user's profile (`200`) |
| `PUT` | `/api/auth/me` | Protected | Updates own `name`, `phone`, `area` without changing `role` (`200`) |
| `POST` | `/api/auth/logout` | Protected | Logout acknowledgement (`200`) |

### Complaints (`/api/complaints`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/complaints` | Citizen | Submit complaint with optional `image` multipart upload (`201`) |
| `GET` | `/api/complaints` | Protected | Role-scoped list with `category`, `area`, `status`, `search`, `page`, `limit` |
| `GET` | `/api/complaints/stats` | Protected | Real MongoDB aggregation counts for Citizen, Official, or Admin |
| `GET` | `/api/complaints/:id` | Protected | Complaint details + `statusHistory` (ownership/assignment enforced) |
| `PUT` | `/api/complaints/:id` | Citizen | Edit own complaint while `status === 'Pending'` (`200`) |
| `DELETE` | `/api/complaints/:id` | Citizen/Admin | Withdraw own `Pending` complaint (or Admin delete) + image cleanup |
| `PATCH` | `/api/complaints/:id/status` | Official/Admin | Update complaint status and `officialComment` (`200`) |
| `PATCH` | `/api/complaints/:id/assign` | Admin | Assign active official; transitions `Pending` -> `Assigned` (`200`) |

### Administration (`/api/admin`) — Admin Only
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Live totals, `categoryBreakdown`, `statusBreakdown`, `areaBreakdown`, `recentComplaints` |
| `GET` | `/api/admin/users` | List/search users filtered by `role`, `isActive`, `search` |
| `POST` | `/api/admin/users` | Create user/official account |
| `PUT` | `/api/admin/users/:id` | Update user details, role, or `isActive` (blocks self-deactivation/demotion) |
| `DELETE` | `/api/admin/users/:id` | Delete user account (blocks self-deletion) |
| `GET` | `/api/admin/officials` | List officials with live MongoDB task workload counts |
| `POST` | `/api/admin/officials` | Create a new official account |
| `GET` | `/api/admin/complaints` | List/filter all complaints across the system |
| `GET/POST/PUT/DELETE` | `/api/admin/categories` | Manage complaint categories |

---

## 10. Testing Report (Observed Results)

All automated backend tests were executed using Node's built-in test runner (`node --test tests/*.test.js`) + `supertest` against the live Express app and MongoDB Atlas database (`npm --prefix backend test`):

- **Total Tests Executed:** 25 across 3 suites
- **Passed:** 25 | **Failed:** 0 | **Skipped:** 0

1. **`tests/auth.test.js` (8 / 8 Passed):**
   - Citizen registration (`201`), password omitted, role escalation blocked
   - Duplicate email rejection (`409`)
   - Weak password / invalid inputs rejected (`400`)
   - Valid login (`200`) & invalid password rejection (`401`)
   - Protected `/api/auth/me` token checks (`200` / `401`)
   - Profile update preserving role (`200`)
   - RBAC `authorize()` guard (`403` vs `200`)
2. **`tests/complaints_admin.test.js` (10 / 10 Passed):**
   - Public metadata endpoint (`200`)
   - Complaint creation without image (`201`) and with PNG upload + static serving (`201`, `200`)
   - Non-image upload & invalid input rejection (`400`)
   - Citizen ownership & `Pending`-only edit/withdraw enforcement (`403`, `400`)
   - Blocking citizens & officials from `/api/admin/*` (`403`)
   - Admin official assignment & blocking unassigned officials (`200`, `403`)
   - Official filtering, stats, and `In Progress` -> `Resolved` updates (`200`)
   - Citizen live stats & complaint withdrawal (`200`)
   - Admin dashboard aggregations, creating/updating officials, and category CRUD (`200`, `201`)
3. **`tests/qa_edge_cases.test.js` (7 / 7 Passed):**
   - Malformed ObjectId (`400`) and unknown IDs/routes (`404`)
   - Oversized image (>5 MB) rejection (`400`)
   - Rejection of assigning citizen or inactive official (`400`)
   - Admin self-protection against deactivate/demote/delete (`400`)
   - Case-insensitive duplicate category (`409`) & paginated search (`200`)
   - Deactivated account login & existing JWT rejection (`403`)
   - Authenticated logout acknowledgement (`200`)
4. **Frontend Build & Live Integration Verification:**
   - `npm --prefix frontend run build`: `✓ 1678 modules transformed` (`dist/` built cleanly with exit code `0`).
   - Live server verification (`http://localhost:5000` + `http://localhost:5173`): Verified `/api/health` (`200`, `database: "connected"`), SPA routes (`/`, `/login`, `/citizen/dashboard`, `/official/dashboard`, `/admin/dashboard` returning `200`), and live login + dashboard API calls across all 3 seeded demo accounts.
