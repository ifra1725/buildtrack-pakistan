# BuildTrack Pakistan — Construction Project Lifecycle & Contractor Management System

**Tagline:** *Building Projects. Managing Progress. Delivering Success.*

An enterprise full-stack construction management web application localized for **Pakistan** (Islamabad, Lahore, Karachi, Rawalpindi, Multan) featuring **PKR (Crore/Lac)** financial tracking, **PEC-registered** contractor governance, BOQ/IPC expense workflows, permanent date-wise attendance, and a **Random Forest Machine Learning** delay predictor.

Built as a **CS-301L Full-Stack Web Development** project at the Department of Computer Science, **Air University, Islamabad**.

---

## Key Features

- **3-Role Company Governance & Security (`Admin → Project Manager → Contractors`):**
  - New Project Manager and Contractor signups enter a `PENDING` queue and require explicit Admin approval before login.
  - Passwords hashed with `bcryptjs` (10 salt rounds) and protected by 7-day JWT Bearer tokens (`JwtAuthGuard`), role-based access control (`403 Forbidden` enforcement), `LoggerMiddleware`, `ValidationPipe`, and custom `ParseIdPipe`.
- **Multi-Project Portfolio & Agile Task Tracking:**
  - Public showcase website (`/`, `/about`, `/services`, `/projects`, `/contact`) plus authenticated role dashboards (`/app/*`).
  - Project creation with photo uploads, inline status/deadline/planned-% schedule editing, 4-column Kanban task boards, and milestone tracking.
- **Permanent Date-Wise Attendance & CSV Export:**
  - PostgreSQL `attendance_records` table with composite unique constraints (`subject_id, project_id, attendance_date`) to prevent duplicate entries while preserving full date history and 1-click CSV export.
- **Privacy-Enforced Purchase Requests & Material Inventory:**
  - Contractors can submit and view **only their own** purchase requests (enforced at both API query and route-ID level); Project Managers review, approve, or reject requests with comments.
  - Real-time stock monitoring with low-stock threshold alerts and restock workflows.
- **PKR Financial Control & Analytics:**
  - Crore/Lac project budgets, IPC expense logging, automated high-priority alerts above 80% spend, interactive Recharts visualizations, and CSV executive exports.
- **Random Forest AI Delay & Risk Prediction:**
  - Trained in Node.js/TypeScript on a 600-row historical construction dataset (`backend/ai/construction_delay_dataset.csv`, 80/20 split) combining **25 CART Regression Trees** (estimating delay days, **R² = 0.9892**, **MAE = 2.2 days**) and **25 CART Classification Trees** (`HIGH` / `MEDIUM` / `LOW` risk with voting confidence, **96.67% test accuracy**).
  - Connected directly to live PostgreSQL project, task, material, and purchase request data (`/api/risk-alerts` & `/api/risk-alerts/model-info`).

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, React Router, Context API, Recharts, Lucide React |
| **Backend** | NestJS (Node.js + TypeScript), JWT (`@nestjs/jwt`), `bcryptjs`, `class-validator`, `class-transformer`, REST APIs |
| **Database** | PostgreSQL (`pg.Pool` parameterized SQL queries, TypeORM configuration, SQL migrations) |
| **AI / ML** | Random Forest Regressor & Classifier in Node.js/TypeScript (`backend/ai/`, `backend/src/ai/random-forest.ts`) |
| **DevOps & Testing** | Node Test Runner (`node:test` — 7 unit tests), Postman Collection, Docker Compose, GitHub Actions CI/CD |

---

## Project Structure

```text
buildtrack/
├── frontend/                  # React 18 + TypeScript + Vite + Tailwind UI
│   ├── public/images/         # Construction & project photography
│   └── src/
│       ├── components/        # PublicLayout, DashboardLayout, BrandLogo, Motion
│       ├── context/           # Global AppContext + API integration & auth state
│       ├── pages/             # Public, Auth, and Role Dashboard modules
│       └── utils/             # Input sanitizers & Pakistani phone/NTN/email validators
├── backend/                   # NestJS + PostgreSQL + JWT + Random Forest API
│   ├── ai/                    # CSV dataset, train-model.js trainer, trained JSON model
│   ├── migrations/            # SQL schema migrations (attendance & multi-PM support)
│   ├── prisma/                # Prisma schema reference & seed script
│   ├── src/
│   │   ├── ai/                # Random Forest inference engine
│   │   ├── auth/              # AuthController, AuthService, JwtAuthGuard, AuthModule
│   │   ├── data/              # DataService (pg.Pool + AI risk computation) & SQL seed
│   │   ├── dto/               # Validated request/response DTOs
│   │   ├── middleware/        # LoggerMiddleware
│   │   ├── modules/           # BuildTrackController (REST endpoints)
│   │   └── pipes/             # Custom ParseIdPipe
│   └── test/                  # Automated unit tests (validation & Random Forest)
├── postman/                   # Ready-to-import Postman API collection
├── .github/workflows/ci.yml   # GitHub Actions CI (backend build/test + frontend build)
└── docker-compose.yml         # PostgreSQL, Backend, and Frontend container setup
```

---

## Quick Start in VS Code

1. **Install dependencies:**
   ```powershell
   npm run install:all
   ```

2. **Configure PostgreSQL & environment variables:**
   - Copy `backend/.env.example` to `backend/.env` and set your PostgreSQL credentials (`DB_NAME=buildtrack_pk`).
   - Run `backend/src/data/buildtrack_seed.sql` and `backend/migrations/001_attendance_and_multi_pm.sql` in PostgreSQL (if running without DB, the backend automatically falls back to an in-memory seeded dataset).

3. **Start Backend (Terminal 1 — `http://localhost:3001/api`):**
   ```powershell
   cd backend
   npm run start:dev
   ```

4. **Start Frontend (Terminal 2 — `http://localhost:5173`):**
   ```powershell
   cd frontend
   npm run dev
   ```
   *(Or run the VS Code Task: **Ctrl + Shift + P → Tasks: Run Task → BuildTrack: Start Full Stack**.)*

---

## AI Model Training, Build & Tests

```powershell
cd backend
npm run train:ai    # Generates 600-row CSV & trains Random Forest model JSON
npm run build       # Compiles NestJS TypeScript to dist/
npm test            # Runs 7 unit tests (validation + Random Forest predictions)
```

```powershell
cd frontend
npx tsc --noEmit    # Frontend TypeScript check
npm run build       # Production Vite bundle
```

---

## Role Accounts (Local Testing)

Seeded accounts for **Administrator** (`admin@buildtrack.pk`), **Project Manager** (`ayesha.pm@buildtrack.pk`), and **Contractor** (`contractor@buildtrack.pk`) are configured in `backend/src/data/buildtrack_seed.sql` and `backend/src/data/seed-data.ts`. New PM/Contractor accounts can also be requested via `/register` and approved by Admin in **User Management**.

---

## Optional: Run with Docker Compose

```powershell
docker compose up -d --build
```
