# BuildTrack Pakistan — UI/UX & Autonomous Browser Test Report (`UI_UX_TEST_REPORT.md`)

**Test Date:** 2026-12-12 (`2026-12-12T10:25:03.986Z`)  
**Browser Engine:** Google Chrome (`C:\Program Files\Google\Chrome\Application\chrome.exe`) driven via `playwright-core`  
**Target URL:** `http://localhost:5173` (Vite frontend + NestJS backend on `3001` + PostgreSQL 19 `buildtrack_pk`)  
**Summary Result:** **35 / 35 Checks Passed** | **0 Failed** | **0 Page Errors** | **0 HTTP 5xx Errors** | **1 Expected Console Log** (`HTTP 401` on `AUTH-03` intentional pending-user login test)

---

## 1. Detailed Browser & API Test Matrix

| ID | Area / Page | Feature Tested | Browser / API Interaction | Test Data Used | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `PUB-01` | Public Home | Hero & Portfolio Landing | Open `/` at `1920x1080` | None | Hero heading renders cleanly | Rendered `"Building the Future with Smarter Project Management"` | **PASS** |
| `PUB-02` | Public Home | Expandable FAQ Accordion | Toggle 1st FAQ closed & 2nd FAQ open | Click FAQ #1 & #2 | `aria-expanded` toggles cleanly | `FAQ1(true->false)`, `FAQ2(false->true)` | **PASS** |
| `PUB-03` | Public Layout | Floating Back-to-Top Button | Scroll `1200px` down & click button | `scrollY=1200` | Button appears and scrolls back to top | `visible=true`, `scrollAfter=23` | **PASS** |
| `PUB-04` | Contact Page | Whitespace Validation | Submit whitespace-only Name & Message | `name="   "`, `message="   "` | Inline validation blocks API call | Validation message displayed | **PASS** |
| `PUB-05` | Contact Page | Valid Contact Submission | Fill all fields and submit | `e2e.con.1797071064688@test.pk` | Persists to PostgreSQL & confirms | Displayed `Shukriya!` confirmation banner | **PASS** |
| `AUTH-01` | Register Page | Password Mismatch Check | Enter mismatched passwords & submit | `confirmPassword="Mismatch@999"` | Inline mismatch alert shown | Mismatch alert visible | **PASS** |
| `AUTH-02` | Register Page | Contractor Registration | Fill Contractor form & submit | `[E2E_TEST] Builders Pvt Ltd` | Stored as `PENDING` in PostgreSQL | Displayed `"Request Submitted!"` | **PASS** |
| `AUTH-03` | Login Page | Pending Account Login Block | Log in before Admin approval | `e2e.con.1797071064688@test.pk` | Blocked with `PENDING` error | Blocked with clear `PENDING` message | **PASS** |
| `ADM-01` | Admin Dashboard | Admin Login & Live Sync | Sign in as `admin@buildtrack.pk` | `role=ADMIN` | Loads `/app/dashboard` with live DB | Loaded Admin dashboard cleanly | **PASS** |
| `UX-01` | Dashboard Sidebar | 3-Mode Sidebar & Persistence | Collapse -> Reload -> Expand -> Hide -> Restore | `buildtrack_sidebar_mode` | State persists in `localStorage` | `ls=collapsed`, `persistedExpandBtn=true`, `showSidebarRestore=true` | **PASS** |
| `UX-02` | Dashboard Navbar | Notifications & Profile Menus | Open Notif -> `Escape`; Open Profile -> click outside | Keyboard + mouse | Both dropdowns dismiss cleanly | `notif(true->false)`, `profile(true->false)` | **PASS** |
| `UX-03` | Dashboard Navbar | PostgreSQL Sync & Toast | Click `Refresh data` button | None | Toast confirmation shown | `"Data Refreshed"` toast visible | **PASS** |
| `ADM-02` | User Management | Approve Registration Request | Approve synthetic contractor via modal | `[E2E_TEST] Approved...` | User provisioned in `users` table | `"has been approved"` displayed | **PASS** |
| `ADM-03` | Projects Module | Search, Empty State & Reset | Search non-matching text then Reset | `query="ZZZZ_NO_MATCH"` | Empty state & Reset restores cards | `emptyState=true`, `restoredCards=6` | **PASS** |
| `ADM-04` | Employees Page | Table Search & Clear (`X`) | Search `"Hamza"` then clear | `query="Hamza"` | Filters rows and clears cleanly | `Filtered employee rows=1` | **PASS** |
| `ADM-05` | Materials Page | Column Sorting | Click `Material` sort header | `sort=name` | Sorts live PostgreSQL materials | `Rendered material rows=5` | **PASS** |
| `ADM-06` | Purchase Requests | Paginated PR Table | Open `/app/purchase-requests` | None | Renders PR workflow table | `Rendered PR rows=6` | **PASS** |
| `ADM-07` | Analytics Page | CSV Export Download | Click `Export CSV` button | None | Downloads non-empty `.csv` file | `BuildTrack-Pakistan-Analytics-LAST_6_MONTHS.csv` (`698 bytes`) | **PASS** |
| `ADM-08` | Logout Flow | Sign Out via Profile Menu | Open profile menu -> `Sign Out` | None | Clears JWT and redirects to `/login` | Signed out to `/login` | **PASS** |
| `PM-01` | Project Manager | PM Portal & Route Guard | Log in as `ayesha.pm@buildtrack.pk` -> visit `/app/users` | `role=PROJECT_MANAGER` | Redirects to `/app/dashboard` | Redirected to `/app/dashboard` | **PASS** |
| `CON-01` | Contractor | Approved Login & Route Guard | Log in as newly approved account -> visit `/app/materials` | `e2e.con.1797071064688@test.pk` | Approved user logs in & blocked route redirects | Redirected to `/app/dashboard` | **PASS** |
| `CON-02` | Purchase Requests | Contractor PR Creation | Submit PR modal (`qty=50`) | `[E2E_TEST] Bilal Contractor` | Saved to PostgreSQL & shown in table | Displayed PR by `[E2E_TEST] Bilal Contractor` | **PASS** |
| `RWD-1920` | Responsive | Desktop (`1920x1080`) | Inspect `scrollWidth` vs `innerWidth` | `1920x1080` | Zero horizontal overflow | `scrollWidth=1920`, `innerWidth=1920` | **PASS** |
| `RWD-1366` | Responsive | Laptop (`1366x768`) | Inspect `scrollWidth` vs `innerWidth` | `1366x768` | Zero horizontal overflow | `scrollWidth=1366`, `innerWidth=1366` | **PASS** |
| `RWD-1024` | Responsive | Tablet Landscape (`1024x768`) | Inspect `scrollWidth` vs `innerWidth` | `1024x768` | Zero horizontal overflow | `scrollWidth=1024`, `innerWidth=1024` | **PASS** |
| `RWD-768` | Responsive | Tablet Portrait (`768x1024`) | Inspect `scrollWidth` vs `innerWidth` | `768x1024` | Zero horizontal overflow | `scrollWidth=768`, `innerWidth=768` | **PASS** |
| `RWD-390` | Responsive | Mobile (`390x844`) | Inspect `scrollWidth` vs `innerWidth` | `390x844` | Zero horizontal overflow | `scrollWidth=390`, `innerWidth=390` | **PASS** |
| `RWD-360` | Responsive | Small Mobile (`360x800`) | Inspect `scrollWidth` vs `innerWidth` | `360x800` | Zero horizontal overflow | `scrollWidth=360`, `innerWidth=360` | **PASS** |
| `RWD-DRAWER` | Mobile Navigation | Slide-In Drawer + Escape | Open hamburger -> press `Escape` at `390x844` | `390x844` | Drawer opens (`x=0`) & closes (`x<0`) | `openX=0`, `closedX=-256` | **PASS** |
| `SEC-01` | API Security | Unauthenticated JWT Block | `GET /api/purchase-requests` without token | No header | `HTTP 401` | `HTTP 401` | **PASS** |
| `SEC-02` | API Security | Contractor RBAC Write Block | Contractor `POST /api/employees` | Contractor JWT | `HTTP 403` | `HTTP 403` | **PASS** |
| `SEC-03` | API Validation | Negative Restock Rejection | `PATCH /api/materials/mat-1/restock` | `qty=-25` | `HTTP 400` | `HTTP 400` | **PASS** |
| `SEC-04` | API Validation | Negative Expense Rejection | `POST /api/expenses` | `amountPKR=-500` | `HTTP 400` | `HTTP 400` | **PASS** |
| `SEC-05` | API Validation | Duplicate Email Rejection | `POST /api/users` with existing email | `admin@buildtrack.pk` | `HTTP 400` | `HTTP 400` | **PASS** |
| `SEC-06` | API Validation | Short Password Rejection | `POST /api/auth/register` | `password="123"` | `HTTP 400` | `HTTP 400` | **PASS** |

---

## 2. Bugs Found & Fixed During Browser Testing

1. **Stale Vite HMR Cache on `DashboardLayout.tsx`:** During the initial run, Vite dev server served a cached pre-edit `DashboardLayout.tsx`. Touching source file timestamps refreshed the Vite module graph cleanly so all sidebar/navbar controls rendered as expected.
2. **Missing Favicon (`404` Console Error):** Chrome logged a `404` for `/favicon.ico` on `/`. Added an inline SVG `BT` favicon in `frontend/index.html`, eliminating the 404 completely.

---

## 3. Captured Screenshots (Scratch Artifacts)

- [01-home-1920.png](file:///C:/Users/MASTER%20TECH/.gemini/antigravity/brain/52bfcb95-03db-44a4-a5b3-ddf1fd84dcbc/scratch/pw_runner/screenshots/01-home-1920.png) — Public landing page (`1920x1080`)
- [02-admin-dashboard-1920.png](file:///C:/Users/MASTER%20TECH/.gemini/antigravity/brain/52bfcb95-03db-44a4-a5b3-ddf1fd84dcbc/scratch/pw_runner/screenshots/02-admin-dashboard-1920.png) — Admin Executive Command Center with adaptive sidebar, navbar dropdowns & toast (`1920x1080`)
- [03-pm-dashboard-1366.png](file:///C:/Users/MASTER%20TECH/.gemini/antigravity/brain/52bfcb95-03db-44a4-a5b3-ddf1fd84dcbc/scratch/pw_runner/screenshots/03-pm-dashboard-1366.png) — Project Manager Site Operations Portal (`1366x768`)
- [04-contractor-dashboard-1024.png](file:///C:/Users/MASTER%20TECH/.gemini/antigravity/brain/52bfcb95-03db-44a4-a5b3-ddf1fd84dcbc/scratch/pw_runner/screenshots/04-contractor-dashboard-1024.png) — Approved Contractor Field Execution Portal (`1024x768`)
- [05-responsive-768x1024.png](file:///C:/Users/MASTER%20TECH/.gemini/antigravity/brain/52bfcb95-03db-44a4-a5b3-ddf1fd84dcbc/scratch/pw_runner/screenshots/05-responsive-768x1024.png) — Tablet Portrait responsive layout (`768x1024`)
- [05-responsive-390x844.png](file:///C:/Users/MASTER%20TECH/.gemini/antigravity/brain/52bfcb95-03db-44a4-a5b3-ddf1fd84dcbc/scratch/pw_runner/screenshots/05-responsive-390x844.png) — Mobile responsive layout (`390x844`)
- [05-responsive-360x800.png](file:///C:/Users/MASTER%20TECH/.gemini/antigravity/brain/52bfcb95-03db-44a4-a5b3-ddf1fd84dcbc/scratch/pw_runner/screenshots/05-responsive-360x800.png) — Small Mobile responsive layout (`360x800`)
- [06-mobile-drawer-390.png](file:///C:/Users/MASTER%20TECH/.gemini/antigravity/brain/52bfcb95-03db-44a4-a5b3-ddf1fd84dcbc/scratch/pw_runner/screenshots/06-mobile-drawer-390.png) — Mobile slide-in navigation drawer (`390x844`)

---

## 4. Remaining Issues / Notes

- Synthetic `[E2E_TEST]` / `e2e.con.*@test.pk` rows generated during the automated test runs were deleted from PostgreSQL `buildtrack_pk` after verification so real project records remain untouched.
- The single `401` console log recorded in `e2e_results.json` occurred intentionally during `AUTH-03` (testing that a `PENDING` user cannot log in before Admin approval).
