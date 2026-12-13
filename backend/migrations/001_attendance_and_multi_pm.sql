-- BuildTrack Pakistan Migration 001:
-- 1. Future Multi-PM foreign keys & indexes on projects and contractors
-- 2. Single active Project Manager enforcement (1 Admin -> 1 Active PM -> Multiple Contractors)
-- 3. Purchase Request ownership backfill & indexes
-- 4. Permanent date-wise attendance_records table with unique constraint

-- 1. Projects: ensure manager_id & indexes for future multi-PM scoping
ALTER TABLE projects ADD COLUMN IF NOT EXISTS manager_id VARCHAR(50);
CREATE INDEX IF NOT EXISTS idx_projects_manager_id ON projects(manager_id);
CREATE INDEX IF NOT EXISTS idx_projects_contractor_id ON projects(contractor_id);

UPDATE projects
SET manager_id = 'usr-pm-1',
    manager_name = 'Engr. Ayesha Siddiqui'
WHERE manager_id IS NULL OR manager_id = '' OR manager_id = 'usr-pm-2';

-- 2. Contractors: support assigning to a PM, linking to user account, and primary project
ALTER TABLE contractors ADD COLUMN IF NOT EXISTS manager_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE contractors ADD COLUMN IF NOT EXISTS user_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE contractors ADD COLUMN IF NOT EXISTS project_id VARCHAR(50) REFERENCES projects(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_contractors_manager_id ON contractors(manager_id);
CREATE INDEX IF NOT EXISTS idx_contractors_user_id ON contractors(user_id);

UPDATE contractors c
SET user_id = u.id
FROM users u
WHERE LOWER(c.email) = LOWER(u.email) AND c.user_id IS NULL;

UPDATE contractors
SET manager_id = 'usr-pm-1'
WHERE manager_id IS NULL;

UPDATE contractors SET project_id = 'prj-1' WHERE id = 'con-1' AND project_id IS NULL;
UPDATE contractors SET project_id = 'prj-2' WHERE id = 'con-2' AND project_id IS NULL;
UPDATE contractors SET project_id = 'prj-4' WHERE id = 'con-3' AND project_id IS NULL;
UPDATE contractors SET project_id = 'prj-6' WHERE id = 'con-4' AND project_id IS NULL;

-- 3. Users: ensure single active PM (usr-pm-1) for current phase while preserving records
UPDATE users
SET status = 'INACTIVE'
WHERE role = 'PROJECT_MANAGER' AND id <> 'usr-pm-1';

UPDATE users
SET status = 'ACTIVE'
WHERE id IN ('usr-admin-1', 'usr-pm-1');

-- 4. Purchase Requests: backfill ownership & target manager + add indexes
CREATE INDEX IF NOT EXISTS idx_pr_requested_by_id ON purchase_requests(requested_by_id);
CREATE INDEX IF NOT EXISTS idx_pr_target_manager_id ON purchase_requests(target_manager_id);

UPDATE purchase_requests pr
SET requested_by_id = u.id,
    requested_by_role = u.role
FROM users u
WHERE (pr.requested_by_id IS NULL OR pr.requested_by_id = '')
  AND LOWER(pr.requested_by) = LOWER(u.name);

UPDATE purchase_requests
SET requested_by_id = 'emp-1',
    requested_by_role = 'EMPLOYEE'
WHERE id = 'pr-1' AND (requested_by_id IS NULL OR requested_by_id = '');

UPDATE purchase_requests
SET target_manager_id = 'usr-pm-1'
WHERE target_manager_id IS NULL OR target_manager_id = '';

-- 5. Permanent Attendance Table (Employee & Contractor attendance by date & project)
CREATE TABLE IF NOT EXISTS attendance_records (
  id VARCHAR(60) PRIMARY KEY,
  subject_id VARCHAR(60) NOT NULL,
  subject_type VARCHAR(20) NOT NULL CHECK (subject_type IN ('EMPLOYEE', 'CONTRACTOR')),
  subject_name VARCHAR(200) NOT NULL,
  project_id VARCHAR(50) NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  project_name VARCHAR(300) NOT NULL,
  attendance_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('PRESENT', 'ABSENT', 'LEAVE')),
  marked_by_id VARCHAR(50) NOT NULL REFERENCES users(id),
  marked_by_name VARCHAR(200) NOT NULL,
  remarks TEXT DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_attendance_subject_project_date UNIQUE (subject_id, project_id, attendance_date)
);

CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance_records(attendance_date);
CREATE INDEX IF NOT EXISTS idx_attendance_project_date ON attendance_records(project_id, attendance_date);
CREATE INDEX IF NOT EXISTS idx_attendance_subject_date ON attendance_records(subject_id, attendance_date);

-- Seed initial today & yesterday attendance records ONLY when table is empty
INSERT INTO attendance_records (id, subject_id, subject_type, subject_name, project_id, project_name, attendance_date, status, marked_by_id, marked_by_name, remarks)
SELECT
  'att-' || CURRENT_DATE || '-' || e.id,
  e.id,
  'EMPLOYEE',
  e.name,
  COALESCE(e.project_id, 'prj-1'),
  COALESCE(e.project_name, 'Margalla Crest Business Tower'),
  CURRENT_DATE,
  CASE WHEN e.attendance = 'ON_LEAVE' THEN 'LEAVE' ELSE e.attendance END,
  'usr-pm-1',
  'Engr. Ayesha Siddiqui',
  'Initial daily roster'
FROM employees e
WHERE NOT EXISTS (SELECT 1 FROM attendance_records)
ON CONFLICT (subject_id, project_id, attendance_date) DO NOTHING;

INSERT INTO attendance_records (id, subject_id, subject_type, subject_name, project_id, project_name, attendance_date, status, marked_by_id, marked_by_name, remarks)
SELECT
  'att-' || (CURRENT_DATE - 1) || '-' || e.id,
  e.id,
  'EMPLOYEE',
  e.name,
  COALESCE(e.project_id, 'prj-1'),
  COALESCE(e.project_name, 'Margalla Crest Business Tower'),
  CURRENT_DATE - 1,
  'PRESENT',
  'usr-pm-1',
  'Engr. Ayesha Siddiqui',
  'Previous day archived record'
FROM employees e
WHERE (SELECT COUNT(*) FROM attendance_records WHERE attendance_date = CURRENT_DATE - 1) = 0
ON CONFLICT (subject_id, project_id, attendance_date) DO NOTHING;
