-- ============================================================
-- BuildTrack Pakistan — PostgreSQL Database Schema + Seed Data
-- LAB 10: PostgreSQL basics + TypeORM entities
-- Air University, Islamabad
-- ============================================================

-- ─── USERS TABLE ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(200) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(30) NOT NULL CHECK (role IN ('ADMIN','PROJECT_MANAGER','CONTRACTOR')),
  phone VARCHAR(30),
  designation VARCHAR(200),
  city VARCHAR(100),
  status VARCHAR(20) DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── PROJECTS TABLE ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(50) PRIMARY KEY,
  code VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(300) NOT NULL,
  description TEXT,
  location VARCHAR(300),
  city VARCHAR(100),
  category VARCHAR(30) CHECK (category IN ('RESIDENTIAL','COMMERCIAL','INFRASTRUCTURE')),
  status VARCHAR(30) DEFAULT 'PLANNING' CHECK (status IN ('PLANNING','IN_PROGRESS','ON_HOLD','COMPLETED','DELAYED')),
  manager_name VARCHAR(200),
  manager_id VARCHAR(50),
  contractor_id VARCHAR(50),
  contractor_name VARCHAR(200),
  start_date DATE,
  deadline DATE,
  completion_date DATE,
  budget_pkr BIGINT DEFAULT 0,
  spent_pkr BIGINT DEFAULT 0,
  planned_progress INT DEFAULT 0,
  actual_progress INT DEFAULT 0,
  image_url VARCHAR(500) DEFAULT '/images/hero-site.jpg',
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── CONTRACTORS TABLE ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS contractors (
  id VARCHAR(50) PRIMARY KEY,
  company_name VARCHAR(300) NOT NULL,
  contact_person VARCHAR(200),
  pec_license VARCHAR(100),
  ntn VARCHAR(100),
  specialization VARCHAR(100),
  city VARCHAR(100),
  phone VARCHAR(30),
  email VARCHAR(200),
  active_projects INT DEFAULT 0,
  rating DECIMAL(3,1) DEFAULT 4.5,
  on_time_rate INT DEFAULT 90,
  status VARCHAR(20) DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── EMPLOYEES TABLE ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS employees (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  designation VARCHAR(200),
  department VARCHAR(100),
  phone VARCHAR(30),
  email VARCHAR(200),
  city VARCHAR(100),
  project_id VARCHAR(50),
  project_name VARCHAR(300),
  attendance VARCHAR(20) DEFAULT 'PRESENT' CHECK (attendance IN ('PRESENT','ABSENT','ON_LEAVE')),
  joined_date DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── TASKS TABLE ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tasks (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(300) NOT NULL,
  description TEXT,
  project_id VARCHAR(50),
  project_name VARCHAR(300),
  assignee_name VARCHAR(200),
  status VARCHAR(20) DEFAULT 'TODO' CHECK (status IN ('TODO','IN_PROGRESS','REVIEW','COMPLETED')),
  priority VARCHAR(20) DEFAULT 'MEDIUM' CHECK (priority IN ('LOW','MEDIUM','HIGH','CRITICAL')),
  deadline DATE,
  dependency VARCHAR(300),
  progress_pct INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── MILESTONES TABLE ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS milestones (
  id VARCHAR(50) PRIMARY KEY,
  project_id VARCHAR(50),
  project_name VARCHAR(300),
  phase VARCHAR(200),
  title VARCHAR(300),
  target_date DATE,
  status VARCHAR(20) DEFAULT 'UPCOMING' CHECK (status IN ('COMPLETED','IN_PROGRESS','DELAYED','UPCOMING')),
  completion INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── MATERIALS TABLE ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS materials (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(300) NOT NULL,
  category VARCHAR(100),
  unit VARCHAR(50),
  available_stock INT DEFAULT 0,
  min_threshold INT DEFAULT 10,
  consumed_qty INT DEFAULT 0,
  unit_cost_pkr INT DEFAULT 0,
  supplier VARCHAR(300),
  city VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── PURCHASE REQUESTS TABLE ─────────────────────────────────
CREATE TABLE IF NOT EXISTS purchase_requests (
  id VARCHAR(50) PRIMARY KEY,
  pr_number VARCHAR(50) UNIQUE,
  material_name VARCHAR(300),
  project_id VARCHAR(50),
  project_name VARCHAR(300),
  requested_by VARCHAR(200),
  requested_by_id VARCHAR(50),
  requested_by_role VARCHAR(30),
  quantity_needed INT DEFAULT 0,
  unit VARCHAR(50),
  estimated_cost_pkr BIGINT DEFAULT 0,
  status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
  justification TEXT,
  approver_comment TEXT,
  target_manager_id VARCHAR(50),
  requested_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── EXPENSES TABLE ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS expenses (
  id VARCHAR(50) PRIMARY KEY,
  project_id VARCHAR(50),
  project_name VARCHAR(300),
  category VARCHAR(100),
  vendor VARCHAR(300),
  description TEXT,
  amount_pkr BIGINT DEFAULT 0,
  date DATE,
  ipc_ref VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── PROGRESS REPORTS TABLE ──────────────────────────────────
CREATE TABLE IF NOT EXISTS progress_reports (
  id VARCHAR(50) PRIMARY KEY,
  project_id VARCHAR(50),
  project_name VARCHAR(300),
  submitted_by VARCHAR(200),
  submitted_by_id VARCHAR(50),
  submitted_by_role VARCHAR(30),
  role VARCHAR(30),
  completion_pct INT DEFAULT 0,
  description TEXT,
  image_url VARCHAR(500),
  attachment VARCHAR(500),
  submitted_at VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── DOCUMENTS TABLE ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS documents (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(300),
  category VARCHAR(100),
  file_type VARCHAR(20),
  file_size VARCHAR(30),
  project_id VARCHAR(50),
  project_name VARCHAR(300),
  uploaded_by VARCHAR(200),
  uploaded_at VARCHAR(50),
  preview_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── RISK ALERTS TABLE ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS risk_alerts (
  id VARCHAR(50) PRIMARY KEY,
  project_id VARCHAR(50),
  project_name VARCHAR(300),
  city VARCHAR(100),
  risk_level VARCHAR(10) CHECK (risk_level IN ('LOW','MEDIUM','HIGH')),
  delay_days_estimate INT DEFAULT 0,
  planned_progress INT DEFAULT 0,
  actual_progress INT DEFAULT 0,
  overdue_tasks INT DEFAULT 0,
  ai_explanation TEXT,
  recommendation TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── NOTIFICATIONS TABLE ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(300),
  message TEXT,
  type VARCHAR(50),
  priority VARCHAR(20) DEFAULT 'MEDIUM',
  recipient_id VARCHAR(50),
  recipient_role VARCHAR(30),
  from_user_id VARCHAR(50),
  from_user_name VARCHAR(200),
  project_id VARCHAR(50),
  project_name VARCHAR(300),
  action_url VARCHAR(300),
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── CONTACT MESSAGES TABLE ──────────────────────────────────
CREATE TABLE IF NOT EXISTS contact_messages (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(200),
  email VARCHAR(200),
  phone VARCHAR(30),
  subject VARCHAR(300),
  message TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- SEED DATA — Pakistani Construction Data
-- ============================================================

-- Users
INSERT INTO users (id, name, email, password_hash, role, phone, designation, city, status) VALUES
('usr-admin-1',  'Engr. Tariq Mahmood Qureshi',  'admin@buildtrack.pk',              '$2a$10$placeholder_hash', 'ADMIN',           '+92-300-8541290', 'Chief Executive & Managing Director',       'Islamabad', 'ACTIVE'),
('usr-pm-1',     'Engr. Ayesha Siddiqui',         'ayesha.pm@buildtrack.pk',          '$2a$10$placeholder_hash', 'PROJECT_MANAGER', '+92-321-4490812', 'Senior Project Manager (PEC Registered)',    'Lahore',    'ACTIVE'),
('usr-pm-2',     'Engr. Bilal Ahmed Khan',         'bilal.pm@buildtrack.pk',           '$2a$10$placeholder_hash', 'PROJECT_MANAGER', '+92-333-5129044', 'Infrastructure Project Director',            'Rawalpindi','ACTIVE'),
('usr-con-1',    'Chaudhry Usman Raza',            'contractor@buildtrack.pk',         '$2a$10$placeholder_hash', 'CONTRACTOR',      '+92-345-9012345', 'Director — Lahore Skybuild Associates',      'Lahore',    'ACTIVE'),
('usr-con-2',    'Malik Sanaullah Afridi',          'sanaullah@frontierbuilders.pk',   '$2a$10$placeholder_hash', 'CONTRACTOR',      '+92-312-7788990', 'Lead Civil Contractor — Frontier Works',     'Islamabad', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

-- Projects
INSERT INTO projects (id, code, name, description, location, city, category, status, manager_name, manager_id, contractor_id, contractor_name, start_date, deadline, budget_pkr, spent_pkr, planned_progress, actual_progress, image_url) VALUES
('prj-1','BT-ISB-01','Margalla Crest Business Tower','22-storey Grade-A commercial tower in Blue Area with smart BMS and double-glazed curtain wall.','Jinnah Avenue, Blue Area','Islamabad','COMMERCIAL','IN_PROGRESS','Engr. Ayesha Siddiqui','usr-pm-1','con-1','Habib Construction Services (Pvt) Ltd','2025-03-15','2027-06-30',800000000,320000000,45,38,'/images/project-karachi-tower.jpg'),
('prj-2','BT-KHI-01','Karachi Port Business Tower','42-storey iconic waterfront tower at Karachi Port with LEED Gold certification.','Marine Drive, Clifton','Karachi','COMMERCIAL','IN_PROGRESS','Engr. Ayesha Siddiqui','usr-pm-1','con-2','Frontier Works Builders (Pvt) Ltd','2024-09-01','2027-12-31',1200000000,805000000,72,67,'/images/project-karachi-tower.jpg'),
('prj-3','BT-LHR-01','Lahore Ring Road Flyover Extension','8.4 km dual carriageway flyover extension from Thokar Niaz Baig to M-2 Interchange.','Thokar Niaz Baig','Lahore','INFRASTRUCTURE','DELAYED','Engr. Bilal Ahmed Khan','usr-pm-2','con-1','Lahore Skybuild Associates (Pvt) Ltd','2024-01-10','2026-12-31',1500000000,1170000000,65,45,'/images/project-infra-flyover.jpg'),
('prj-4','BT-RWP-01','Rawalpindi Metro Station Expansion','Expansion of Saddar Metro Station with 3 new platforms and disabled accessibility upgrades.','Saddar, Rawalpindi','Rawalpindi','INFRASTRUCTURE','IN_PROGRESS','Engr. Bilal Ahmed Khan','usr-pm-2','con-2','Frontier Works Builders (Pvt) Ltd','2025-06-01','2027-03-31',600000000,180000000,35,30,'/images/project-infra-flyover.jpg'),
('prj-5','BT-ISB-02','DHA Islamabad Phase-7 Villas','Premium gated community of 240 villas with underground utilities and landscaped parks.','DHA Phase 7','Islamabad','RESIDENTIAL','COMPLETED','Engr. Ayesha Siddiqui','usr-pm-1','con-1','Habib Construction Services (Pvt) Ltd','2022-04-01','2025-09-30',450000000,441000000,100,100,'/images/project-lahore-villas.jpg'),
('prj-6','BT-ISB-03','Blue Area Commercial Complex','8-floor mixed-use commercial complex with retail, offices and rooftop garden.','Blue Area, F-7','Islamabad','COMMERCIAL','COMPLETED','Engr. Bilal Ahmed Khan','usr-pm-2','con-2','Frontier Works Builders (Pvt) Ltd','2023-01-15','2025-11-30',250000000,247000000,100,100,'/images/hero-site.jpg')
ON CONFLICT (id) DO NOTHING;

-- Contractors
INSERT INTO contractors (id, company_name, contact_person, pec_license, ntn, specialization, city, phone, email, active_projects, rating, on_time_rate, status) VALUES
('con-1','Habib Construction Services (Pvt) Ltd','Engr. Habibur Rahman Siddiqui','PEC-C-12345','NTN-7823451-2','Civil & High-Rise Construction','Islamabad','+92-51-2345678','info@habibconstruction.pk',3,4.8,94,'ACTIVE'),
('con-2','Frontier Works Builders (Pvt) Ltd','Chaudhry Usman Raza','PEC-C-67890','NTN-5541237-9','Infrastructure & Roads','Lahore','+92-42-3456789','contact@frontierworks.pk',2,4.5,89,'ACTIVE'),
('con-3','National Highway Constructors','Malik Sanaullah Afridi','PEC-C-11223','NTN-3312098-5','Highways & Bridges','Rawalpindi','+92-51-4567890','info@nhcpk.com',1,4.2,85,'ACTIVE'),
('con-4','Modern Structures Pakistan','Engr. Zafar Iqbal','PEC-C-44556','NTN-8821453-7','Residential & Commercial','Karachi','+92-21-5678901','info@modernstructures.pk',0,4.6,91,'ACTIVE')
ON CONFLICT (id) DO NOTHING;

-- Employees
INSERT INTO employees (id, name, designation, department, phone, email, city, project_id, project_name, attendance, joined_date) VALUES
('emp-1','Engr. Kamran Hussain','Site Engineer (Civil)','Engineering','+ 92-300-1122334','kamran@buildtrack.pk','Islamabad','prj-1','Margalla Crest Business Tower','PRESENT','2024-01-15'),
('emp-2','Engr. Zara Noor','Structural Designer','Engineering','+92-321-5544332','zara@buildtrack.pk','Lahore','prj-2','Karachi Port Business Tower','PRESENT','2024-03-01'),
('emp-3','Muhammad Farhan Ali','QA/QC Inspector','Quality Control','+92-333-6677889','farhan@buildtrack.pk','Rawalpindi','prj-3','Lahore Ring Road Flyover Extension','ABSENT','2023-11-10'),
('emp-4','Nasreen Fatima','Safety Officer (HSE)','HSE','+92-312-8899001','nasreen@buildtrack.pk','Islamabad','prj-4','Rawalpindi Metro Station Expansion','PRESENT','2025-06-15'),
('emp-5','Engr. Hassan Mehmood','Project Coordinator','Management','+92-345-2233445','hassan@buildtrack.pk','Lahore','prj-1','Margalla Crest Business Tower','PRESENT','2024-02-20'),
('emp-6','Ayub Khan Khattak','Senior Surveyor','Survey','+92-311-3344556','ayub@buildtrack.pk','Peshawar','prj-3','Lahore Ring Road Flyover Extension','ON_LEAVE','2023-08-05')
ON CONFLICT (id) DO NOTHING;

-- Tasks
INSERT INTO tasks (id, title, description, project_id, project_name, assignee_name, status, priority, deadline, progress_pct) VALUES
('tsk-1','Foundation Piling Work','Install 320 bored cast-in-situ piles to 28m depth as per structural drawings.','prj-1','Margalla Crest Business Tower','Chaudhry Usman Raza','COMPLETED','HIGH','2025-08-30',100),
('tsk-2','Ground Floor Slab Casting','Pour and cure 850 m² ground floor slab with C35 concrete mix.','prj-1','Margalla Crest Business Tower','Engr. Kamran Hussain','COMPLETED','HIGH','2025-11-15',100),
('tsk-3','Basement Waterproofing','Apply crystalline waterproofing membrane to all basement walls and slab soffits.','prj-1','Margalla Crest Business Tower','Engr. Kamran Hussain','IN_PROGRESS','MEDIUM','2026-02-28',55),
('tsk-4','Steel Structure Fabrication','Fabricate 1,200 tonnes structural steel columns and beams in yard.','prj-2','Karachi Port Business Tower','Chaudhry Usman Raza','IN_PROGRESS','CRITICAL','2026-04-15',70),
('tsk-5','Earthwork & Embankment','Complete 4.2 km road embankment with compacted sub-base and sub-grade layers.','prj-3','Lahore Ring Road Flyover Extension','Malik Sanaullah Afridi','DELAYED','CRITICAL','2025-10-31',30),
('tsk-6','Rebar Fixing — Piers','Fix reinforcement steel for 24 flyover piers as per bridge drawing BT-LHR-B04.','prj-3','Lahore Ring Road Flyover Extension','Engr. Hassan Mehmood','TODO','HIGH','2026-05-30',0)
ON CONFLICT (id) DO NOTHING;

-- Milestones
INSERT INTO milestones (id, project_id, project_name, phase, title, target_date, status, completion) VALUES
('ms-1','prj-1','Margalla Crest Business Tower','Phase 1','Site Preparation & Piling Complete','2025-09-30','COMPLETED',100),
('ms-2','prj-1','Margalla Crest Business Tower','Phase 2','Structure Up to 10th Floor','2026-06-30','IN_PROGRESS',35),
('ms-3','prj-2','Karachi Port Business Tower','Phase 1','Foundation & Basement Complete','2025-12-31','COMPLETED',100),
('ms-4','prj-2','Karachi Port Business Tower','Phase 2','Structure Up to 25th Floor','2026-09-30','IN_PROGRESS',65),
('ms-5','prj-3','Lahore Ring Road Flyover Extension','Phase 1','Earthwork & Sub-base','2025-10-31','DELAYED',30),
('ms-6','prj-4','Rawalpindi Metro Station Expansion','Phase 1','Excavation & Foundation','2026-03-31','IN_PROGRESS',30)
ON CONFLICT (id) DO NOTHING;

-- Materials
INSERT INTO materials (id, name, category, unit, available_stock, min_threshold, consumed_qty, unit_cost_pkr, supplier, city) VALUES
('mat-1','OPC Cement (53 Grade)','Cement','Bags (50kg)',850,200,4200,1100,'Lucky Cement Ltd','Islamabad'),
('mat-2','TMT Steel Rebar (Fe-500)','Steel','MT',45,20,320,185000,'Ittefaq Foundry Ltd','Lahore'),
('mat-3','Burnt Clay Bricks (Class-A)','Masonry','Thousands',120,30,580,18000,'Rawalpindi Brick Kiln','Rawalpindi'),
('mat-4','Coarse Sand (Lawrencepur)','Aggregate','Cubic Meters',280,50,1400,4500,'Attock Sand Suppliers','Islamabad'),
('mat-5','Electrical Conduit Wire (25mm)','Electrical','Rolls',8,15,142,8500,'Pakistan Cables Ltd','Karachi'),
('mat-6','uPVC Pipes (4-inch)','Plumbing','Pieces',45,20,210,850,'Wateen Plastics','Lahore'),
('mat-7','Ceramic Floor Tiles (60x60)','Finishing','Sqm',320,100,1800,1800,'Master Tiles','Gujranwala'),
('mat-8','Structural Steel Sections','Steel','MT',12,5,89,195000,'Amreli Steels','Karachi')
ON CONFLICT (id) DO NOTHING;

-- Purchase Requests
INSERT INTO purchase_requests (id, pr_number, material_name, project_id, project_name, requested_by, requested_by_id, requested_by_role, quantity_needed, unit, estimated_cost_pkr, status, justification, target_manager_id, requested_date) VALUES
('pr-1','PR-PK-2026-301','OPC Cement (53 Grade)','prj-3','Lahore Ring Road Flyover Extension','Chaudhry Usman Raza','usr-con-1','CONTRACTOR',500,'Bags (50kg)',550000,'PENDING','Pier shuttering work starting next week — cement stock critically low.','usr-pm-2','2026-11-20'),
('pr-2','PR-PK-2026-302','TMT Steel Rebar (Fe-500)','prj-1','Margalla Crest Business Tower','Engr. Ayesha Siddiqui','usr-pm-1','PROJECT_MANAGER',200,'MT',37000000,'PENDING','Floors 8–12 rebar fixing scheduled for Dec 2026.','usr-admin-1','2026-11-22'),
('pr-3','PR-PK-2026-303','Coarse Sand (Lawrencepur)','prj-4','Rawalpindi Metro Station Expansion','Malik Sanaullah Afridi','usr-con-2','CONTRACTOR',300,'Cubic Meters',1350000,'APPROVED','Backfilling work in Section C needs immediate sand supply.','usr-pm-2','2026-11-18'),
('pr-4','PR-PK-2026-304','Electrical Conduit Wire (25mm)','prj-2','Karachi Port Business Tower','Chaudhry Usman Raza','usr-con-1','CONTRACTOR',50,'Rolls',425000,'REJECTED','Floors 20–25 electrical rough-in phase.','usr-pm-1','2026-11-15')
ON CONFLICT (id) DO NOTHING;

-- Expenses
INSERT INTO expenses (id, project_id, project_name, category, vendor, description, amount_pkr, date) VALUES
('exp-1','prj-1','Margalla Crest Business Tower','Materials','Lucky Cement Ltd','OPC Cement supply — 4,200 bags for foundation and basement',4620000,'2026-09-15'),
('exp-2','prj-1','Margalla Crest Business Tower','Labor','Kamran & Co. Labour Contractors','Skilled + unskilled labour — September 2026 wages',8500000,'2026-09-30'),
('exp-3','prj-2','Karachi Port Business Tower','Equipment','Al-Faisal Crane Services','Tower crane monthly hire — 2 cranes × 2 months',12000000,'2026-10-01'),
('exp-4','prj-3','Lahore Ring Road Flyover Extension','Materials','Ittefaq Foundry Ltd','TMT Steel Rebar supply — 180 MT for piers',33300000,'2026-10-20'),
('exp-5','prj-3','Lahore Ring Road Flyover Extension','Labor','NLC Labour Force','Road construction labour force — October 2026',9800000,'2026-10-31'),
('exp-6','prj-4','Rawalpindi Metro Station Expansion','Materials','Attock Sand Suppliers','Coarse sand — 300 m³ for backfilling Section C',1350000,'2026-11-05')
ON CONFLICT (id) DO NOTHING;

-- Progress Reports
INSERT INTO progress_reports (id, project_id, project_name, submitted_by, submitted_by_id, submitted_by_role, role, completion_pct, description, image_url, submitted_at) VALUES
('rep-1','prj-1','Margalla Crest Business Tower','Chaudhry Usman Raza','usr-con-1','CONTRACTOR','CONTRACTOR',38,'Basement waterproofing 55% done. Ground + B1 slab casting complete. No major site issues. Requesting extra shuttering material.','/ images/team-site-engineers.jpg','2026-11-25 10:30 PKT'),
('rep-2','prj-2','Karachi Port Business Tower','Engr. Ayesha Siddiqui','usr-pm-1','PROJECT_MANAGER','PROJECT_MANAGER',67,'Floors 20-25 structure under progress. Curtain wall installation started on floors 1-10. LEED documentation submitted to certifier.','/images/project-karachi-tower.jpg','2026-11-24 15:00 PKT'),
('rep-3','prj-3','Lahore Ring Road Flyover Extension','Engr. Bilal Ahmed Khan','usr-pm-2','PROJECT_MANAGER','PROJECT_MANAGER',45,'Earthwork delayed due to heavy rain in October. Pier rebar fixing on hold pending steel delivery. Requesting timeline revision.','/ images/project-infra-flyover.jpg','2026-11-23 09:00 PKT')
ON CONFLICT (id) DO NOTHING;

-- Documents
INSERT INTO documents (id, title, category, file_type, file_size, project_id, project_name, uploaded_by, uploaded_at, preview_url) VALUES
('doc-1','Structural Drawings — Foundation','Engineering','PDF','12.4 MB','prj-1','Margalla Crest Business Tower','Engr. Ayesha Siddiqui','2025-04-10','#'),
('doc-2','Soil Investigation Report — Blue Area','Reports','PDF','8.1 MB','prj-1','Margalla Crest Business Tower','Engr. Kamran Hussain','2025-03-20','#'),
('doc-3','IPC-01 — Karachi Port Tower','Financial','PDF','2.3 MB','prj-2','Karachi Port Business Tower','Engr. Ayesha Siddiqui','2025-11-15','#'),
('doc-4','Bridge Design Drawings — Ring Road','Engineering','PDF','24.7 MB','prj-3','Lahore Ring Road Flyover Extension','Engr. Bilal Ahmed Khan','2024-02-28','#')
ON CONFLICT (id) DO NOTHING;

-- Risk Alerts
INSERT INTO risk_alerts (id, project_id, project_name, city, risk_level, delay_days_estimate, planned_progress, actual_progress, overdue_tasks, ai_explanation, recommendation) VALUES
('rsk-1','prj-3','Lahore Ring Road Flyover Extension','Lahore','HIGH',45,65,45,3,'Project is 20% behind schedule. Steel delivery delays and October rainfall caused 3-week stoppage. Budget utilization at 78% with only 45% completion — overrun risk is significant.','Expedite steel procurement from Ittefaq Foundry. Add second shift for earthwork. Request 45-day extension from NHA. Review sub-contractor contracts.'),
('rsk-2','prj-2','Karachi Port Business Tower','Karachi','MEDIUM',12,72,67,'1','Floor 25-30 structural work is behind plan by 5%. Crane availability conflict with adjacent site may cause further delays in November-December.','Coordinate crane schedule with neighbouring Clifton project. Fast-track steel erection on floors 25-28. Add weekend shifts if required.'),
('rsk-3','prj-1','Margalla Crest Business Tower','Islamabad','LOW',5,45,38,1,'Minor delay in basement waterproofing — 7% behind plan. No critical impact expected if corrective action taken in December 2026.','Increase waterproofing crew from 8 to 14 workers. Expedite material delivery from Mapei Pakistan.')
ON CONFLICT (id) DO NOTHING;

-- Notifications (pre-seeded)
INSERT INTO notifications (id, title, message, type, priority, recipient_id, recipient_role, from_user_id, from_user_name, project_id, project_name, action_url, read) VALUES
('notif-1','📦 Purchase Request — Your Approval Needed','Chaudhry Usman Raza (Contractor) requested 500 bags of cement for Lahore Ring Road Flyover. PKR 5,50,000. Please review.','PURCHASE_REQUEST','HIGH','usr-pm-2','PROJECT_MANAGER','usr-con-1','Chaudhry Usman Raza','prj-3','Lahore Ring Road Flyover Extension','/dashboard/purchase-requests',FALSE),
('notif-2','📊 Progress Report Submitted','Chaudhry Usman Raza submitted progress report for Margalla Crest Business Tower — 38% complete.','PROGRESS_REPORT','MEDIUM','usr-pm-1','PROJECT_MANAGER','usr-con-1','Chaudhry Usman Raza','prj-1','Margalla Crest Business Tower','/dashboard/progress-reports',FALSE),
('notif-3','⚠️ Budget Alert — Overspend Risk','Lahore Ring Road Flyover used 78% budget with only 45% completion. Admin review required.','ALERT','CRITICAL','usr-admin-1','ADMIN','system','BuildTrack System','prj-3','Lahore Ring Road Flyover Extension','/dashboard/budget',FALSE),
('notif-4','✅ Your Purchase Request Approved','Your sand request (PR-PK-2026-303) has been APPROVED by Engr. Bilal Ahmed Khan.','PURCHASE_REQUEST','MEDIUM','usr-con-2','CONTRACTOR','usr-pm-2','Engr. Bilal Ahmed Khan','prj-4','Rawalpindi Metro Station Expansion','/dashboard/purchase-requests',FALSE)
ON CONFLICT (id) DO NOTHING;

-- Verify everything
SELECT 'users' as table_name, COUNT(*) as rows FROM users
UNION ALL SELECT 'projects', COUNT(*) FROM projects
UNION ALL SELECT 'contractors', COUNT(*) FROM contractors
UNION ALL SELECT 'employees', COUNT(*) FROM employees
UNION ALL SELECT 'tasks', COUNT(*) FROM tasks
UNION ALL SELECT 'milestones', COUNT(*) FROM milestones
UNION ALL SELECT 'materials', COUNT(*) FROM materials
UNION ALL SELECT 'purchase_requests', COUNT(*) FROM purchase_requests
UNION ALL SELECT 'expenses', COUNT(*) FROM expenses
UNION ALL SELECT 'progress_reports', COUNT(*) FROM progress_reports
UNION ALL SELECT 'documents', COUNT(*) FROM documents
UNION ALL SELECT 'risk_alerts', COUNT(*) FROM risk_alerts
UNION ALL SELECT 'notifications', COUNT(*) FROM notifications;
