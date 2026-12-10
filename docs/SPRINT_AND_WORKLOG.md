# Bengaluru CivicFix – Sprint Plan, Team Roles & Daily Worklog Template

---

## 1. Sprint Plan

| Sprint | Phases Covered | Key Deliverables | Status |
| :--- | :--- | :--- | :--- |
| **Sprint 1: Architecture & Foundation** | Phase 1 – Phase 2 | Separate `frontend/` & `backend/` structure, `.gitignore`, `.env.example`, Express app, MongoDB Atlas connection, `User`, `Complaint`, and `Category` Mongoose schemas, `/api/health` endpoint | Completed |
| **Sprint 2: Security & Core APIs** | Phase 3 – Phase 4 | `bcryptjs` + JWT auth (`/api/auth/*`), `protect` & `authorize` RBAC middleware, Multer photo upload, Complaint CRUD, Official assignment, Status updates, MongoDB aggregation stats, `seedData.js`, 18 API tests | Completed |
| **Sprint 3: Frontend & Integration** | Phase 5 – Phase 6 | Navy/White/Teal React UI, Public/Citizen/Official/Admin pages, Chart.js analytics, ProtectedRoute, Axios JWT integration, live end-to-end verification | Completed |
| **Sprint 4: QA, Docs & Deployment** | Phase 7 – Phase 9 | Edge-case QA test suite (25/25 total passing), project documentation, deployment configs (`render.yaml`, `vercel.json`), GitHub readiness | Completed |

---

## 2. Team Role Descriptions

*(Use these standard role descriptions to assign responsibilities across your project team.)*

1. **Project Architect & Backend Lead**
   - Designs folder structure, Express middleware pipeline, error handling, and REST API contracts.
   - Configures environment variables, CORS, Helmet security headers, and deployment manifests.
2. **Database & Security Engineer**
   - Designs MongoDB Atlas schemas (`User`, `Complaint`, `Category`), indexes, and aggregation pipelines.
   - Implements `bcryptjs` password hashing, JWT authentication, and role-based access middleware (`citizen`, `official`, `admin`).
3. **Frontend UI/UX Developer**
   - Designs the responsive Navy, White, and Teal civic interface, sidebar navigation, forms, status badges, and Chart.js visualizations.
   - Implements React Router protected routes, `AuthContext`, Axios API integration, and client-side validation.
4. **QA Tester & Documentation Lead**
   - Designs and executes automated API tests, edge-case security checks, and cross-role user flow verification.
   - Maintains `README.md`, API documentation, sprint plans, and the daily worklog.

---

## 3. Daily Worklog Template

*(Fill in actual dates, member names, and tasks completed by your team—never invent entries.)*

| Date | Team Member Name | Role | Module / Feature Worked On | Tasks Completed | Blockers / Fixes | Sign-off |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `YYYY-MM-DD` | `<Member Name>` | `<Role>` | `<e.g., Auth API>` | `<Describe actual work done>` | `<None or issue + fix>` | `<Initials>` |
| `YYYY-MM-DD` | `<Member Name>` | `<Role>` | `<e.g., Citizen UI>` | `<Describe actual work done>` | `<None or issue + fix>` | `<Initials>` |
| `YYYY-MM-DD` | `<Member Name>` | `<Role>` | `<e.g., QA Testing>` | `<Describe actual work done>` | `<None or issue + fix>` | `<Initials>` |
