# BuildTrack Pakistan — Construction Project Lifecycle & Contractor Management System

**Tagline:** *Building Projects. Managing Progress. Delivering Success.*

An enterprise full-stack construction management web application localized for **Pakistan** (Islamabad, Lahore, Karachi, Rawalpindi, Multan — PKR Crore/Lac financials, PEC-registered contractors, BOQ/IPC workflows).

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Recharts, Lucide Icons
- **Backend:** NestJS (Node.js + TypeScript), JWT Authentication, REST APIs
- **Database:** PostgreSQL + Prisma ORM (with built-in instant demo-mode fallback if Postgres is not running locally)
- **DevOps & Testing:** Postman Collection, Docker Compose, GitHub Actions CI/CD, VS Code Workspace Tasks

## Quick Start in VS Code

1. Open `D:\FullStack\buildtrack` in VS Code:
   ```powershell
   code D:\FullStack\buildtrack
   ```
2. Run **Backend** (Terminal 1):
   ```powershell
   cd backend
   npm.cmd run start:dev
   ```
   *(Runs on `http://localhost:3001/api` — automatically uses PostgreSQL if available, or instant Pakistani demo dataset if Postgres isn't started yet.)*
3. Run **Frontend** (Terminal 2):
   ```powershell
   cd frontend
   npm.cmd run dev
   ```
   *(Opens on `http://localhost:5173`)*

## Demo Accounts (Password: `BuildTrack@2026`)
- **Administrator:** `admin@buildtrack.pk`
- **Project Manager:** `ayesha.pm@buildtrack.pk`
- **Contractor:** `contractor@buildtrack.pk`

## Optional: PostgreSQL via Docker
```powershell
docker compose up -d postgres
cd backend
npx.cmd prisma migrate dev --name init
npx.cmd prisma db seed
```
