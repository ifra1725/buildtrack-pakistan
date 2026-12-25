/**
 * ============================================================
 * LAB 10 — PostgreSQL Integration + Lab 08 Service Pattern
 * Topic: PostgreSQL + pg.Pool + TypeORM Entities, Repositories
 * Air University, Islamabad — Full-Stack Development Course
 * ============================================================
 * Connects directly to PostgreSQL (buildtrack_pk) via pg.Pool.
 * All 15 tables are loaded from PostgreSQL and kept in sync
 * with every REST API mutation (INSERT / UPDATE / DELETE).
 * Falls back to in-memory store if PostgreSQL is offline.
 * ============================================================
 */

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';
import { createInitialData } from './seed-data';
import {
  loadTrainedRandomForest,
  predictWithRandomForest,
  TrainedRandomForestModel,
} from '../ai/random-forest';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  priority: string;
  recipientId: string;
  recipientRole?: string;
  fromUserId?: string;
  fromUserName?: string;
  projectId?: string;
  projectName?: string;
  actionUrl?: string;
  read: boolean;
  createdAt: string;
}

@Injectable()
export class DataService implements OnModuleInit {
  private readonly logger = new Logger(DataService.name);

  // LAB 10: PostgreSQL database pool via pg
  public pool: Pool | null = null;
  public dbConnected = false;

  // In-memory store (synced with PostgreSQL when DB is online)
  public store: ReturnType<typeof createInitialData> & { registrationRequests: any[] } = {
    ...createInitialData(),
    registrationRequests: [],
  };

  // Notifications store — role-based targeting
  public notifications: Notification[] = [];
  private seqCounters: Record<string, number> = {};
  private rfModel: TrainedRandomForestModel | null = loadTrainedRandomForest();

  getRiskModelInfo() {
    if (!this.rfModel) {
      return {
        loaded: false,
        modelName: 'Rule-Based Fallback Risk Engine',
        algorithm: 'Deterministic Weighted Heuristic',
        features: ['variance', 'overdue_tasks', 'low_stock_count', 'pending_prs', 'budget_pct', 'is_delayed_status'],
        datasetFile: null,
        datasetRows: 0,
        trainRows: 0,
        testRows: 0,
        numTrees: 0,
        metrics: null,
        trainedAt: null,
      };
    }
    return {
      loaded: true,
      modelName: this.rfModel.modelName,
      algorithm: this.rfModel.algorithm,
      features: this.rfModel.features,
      datasetFile: this.rfModel.datasetFile,
      datasetRows: this.rfModel.datasetRows,
      trainRows: this.rfModel.trainRows,
      testRows: this.rfModel.testRows,
      numTrees: this.rfModel.numTrees,
      metrics: this.rfModel.metrics,
      trainedAt: this.rfModel.trainedAt,
    };
  }

  async nextId(
    table:
      | 'projects'
      | 'contractors'
      | 'employees'
      | 'tasks'
      | 'purchase_requests'
      | 'expenses'
      | 'progress_reports'
      | 'documents'
      | 'users'
      | 'registration_requests'
      | 'contact_messages'
      | 'notifications',
    prefix: string,
  ): Promise<string> {
    const key = `${table}:${prefix}`;
    const regex = `^${prefix}-([0-9]{1,6})$`;
    let maxNum = this.seqCounters[key] || 0;

    if (this.pool && this.dbConnected) {
      const res = await this.pool.query(
        `SELECT COALESCE(MAX(SUBSTRING(id FROM $1)::int), 0) AS max_num
         FROM ${table}
         WHERE id ~ $2`,
        [regex, regex],
      );
      maxNum = Math.max(maxNum, Number(res.rows[0]?.max_num || 0));
    } else {
      const map: Record<string, any[]> = {
        projects: this.store.projects,
        contractors: this.store.contractors,
        employees: this.store.employees,
        tasks: this.store.tasks,
        purchase_requests: this.store.purchaseRequests,
        expenses: this.store.expenses,
        progress_reports: this.store.progressReports,
        documents: this.store.documents,
        users: this.store.users,
        registration_requests: this.store.registrationRequests,
        contact_messages: (this.store as any).contactMessages || [],
        notifications: this.notifications,
      };
      const re = new RegExp(regex);
      for (const row of map[table] || []) {
        const m = re.exec(String(row?.id || ''));
        if (m) maxNum = Math.max(maxNum, Number(m[1]));
      }
    }

    const next = maxNum + 1;
    this.seqCounters[key] = next;
    return `${prefix}-${next}`;
  }

  async onModuleInit() {
    try {
      this.pool = new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 5432,
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'buildtrack123',
        database: process.env.DB_NAME || 'buildtrack_pk',
      });

      await this.pool.query('SELECT 1');
      this.dbConnected = true;
      this.logger.log('✅ Connected directly to PostgreSQL database (buildtrack_pk)');

      // Ensure optional sync columns and permanent attendance table exist
      await this.pool.query(`
        ALTER TABLE contractors ADD COLUMN IF NOT EXISTS subcontractors TEXT;
        ALTER TABLE contractors ADD COLUMN IF NOT EXISTS manager_id VARCHAR(50);
        ALTER TABLE contractors ADD COLUMN IF NOT EXISTS user_id VARCHAR(50);
        ALTER TABLE contractors ADD COLUMN IF NOT EXISTS project_id VARCHAR(50);
        ALTER TABLE projects ADD COLUMN IF NOT EXISTS manager_id VARCHAR(50);
        ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
        ALTER TABLE purchase_requests ADD COLUMN IF NOT EXISTS material_id VARCHAR(50);
        ALTER TABLE purchase_requests ADD COLUMN IF NOT EXISTS quantity INT DEFAULT 0;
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
      `);

      // Sync all tables from PostgreSQL into memory on startup
      await this.syncAllFromDb();
    } catch (err: any) {
      this.dbConnected = false;
      this.logger.warn(
        `PostgreSQL connection failed: ${err.message} — using In-Memory Fallback`,
      );
      this.seedInitialNotifications();
    }
  }

  async syncAllFromDb() {
    if (!this.pool || !this.dbConnected) return;
    const [
      users,
      regReqs,
      projects,
      contractors,
      employees,
      tasks,
      milestones,
      materials,
      purchaseRequests,
      expenses,
      progressReports,
      documents,
      riskAlerts,
      notifications,
    ] = await Promise.all([
      this.loadUsers(),
      this.loadRegistrationRequests(),
      this.loadProjects(),
      this.loadContractors(),
      this.loadEmployees(),
      this.loadTasks(),
      this.loadMilestones(),
      this.loadMaterials(),
      this.loadPurchaseRequests(),
      this.loadExpenses(),
      this.loadProgressReports(),
      this.loadDocuments(),
      this.loadRiskAlerts(),
      this.loadNotifications(),
    ]);

    if (users.length > 0) this.store.users = users;
    this.store.registrationRequests = regReqs;
    if (projects.length > 0) this.store.projects = projects;
    if (contractors.length > 0) this.store.contractors = contractors;
    if (employees.length > 0) this.store.employees = employees;
    if (tasks.length > 0) this.store.tasks = tasks;
    if (milestones.length > 0) this.store.milestones = milestones;
    if (materials.length > 0) this.store.materials = materials;
    if (purchaseRequests.length > 0) this.store.purchaseRequests = purchaseRequests;
    if (expenses.length > 0) this.store.expenses = expenses;
    if (progressReports.length > 0) this.store.progressReports = progressReports;
    if (documents.length > 0) this.store.documents = documents;
    if (riskAlerts.length > 0) this.store.riskAlerts = riskAlerts;
    if (notifications.length > 0) {
      this.notifications = notifications;
    } else {
      this.seedInitialNotifications();
    }
  }

  // ─── LIVE POSTGRESQL LOADERS ───────────────────────────────────────────────

  async loadUsers() {
    if (!this.pool || !this.dbConnected) return this.store.users;
    const res = await this.pool.query(
      'SELECT id, name, email, password_hash as "passwordHash", role, phone, designation, city, status, avatar_url as "avatarUrl" FROM users ORDER BY created_at DESC',
    );
    this.store.users = res.rows;
    return res.rows;
  }

  async loadRegistrationRequests() {
    if (!this.pool || !this.dbConnected) return this.store.registrationRequests;
    const res = await this.pool.query(
      'SELECT id, name, email, password_hash as "passwordHash", role, phone, designation, city, company_name as "companyName", pec_license as "pecLicense", status, admin_comment as "adminComment", reviewed_at as "reviewedAt", created_at as "createdAt" FROM registration_requests ORDER BY created_at DESC',
    );
    this.store.registrationRequests = res.rows;
    return res.rows;
  }

  async loadProjects() {
    if (!this.pool || !this.dbConnected) return this.store.projects;
    const res = await this.pool.query(
      `SELECT id, code, name, description, location, city, category, status,
              manager_name as "managerName", manager_id as "managerId",
              contractor_id as "contractorId", contractor_name as "contractorName",
              TO_CHAR(start_date, 'YYYY-MM-DD') as "startDate",
              TO_CHAR(deadline, 'YYYY-MM-DD') as "deadline",
              TO_CHAR(completion_date, 'YYYY-MM-DD') as "completionDate",
              budget_pkr::float8 as "budgetPKR",
              spent_pkr::float8 as "spentPKR",
              planned_progress as "plannedProgress",
              actual_progress as "actualProgress",
              image_url as "imageUrl"
       FROM projects ORDER BY created_at DESC, id ASC`,
    );
    this.store.projects = res.rows;
    return res.rows;
  }

  async loadContractors() {
    if (!this.pool || !this.dbConnected) return this.store.contractors;
    const res = await this.pool.query(
      `SELECT id, company_name as "companyName", contact_person as "contactPerson",
              pec_license as "pecLicense", ntn, specialization, city, phone, email,
              subcontractors,
              active_projects as "activeProjects",
              rating::float8 as "rating",
              on_time_rate as "onTimeRate",
              status,
              manager_id as "managerId",
              user_id as "userId",
              project_id as "projectId"
       FROM contractors ORDER BY created_at DESC, id ASC`,
    );
    const parsed = res.rows.map((r: any) => {
      let subs: string[] = [];
      if (Array.isArray(r.subcontractors)) subs = r.subcontractors;
      else if (typeof r.subcontractors === 'string' && r.subcontractors.trim()) {
        try {
          subs = JSON.parse(r.subcontractors);
        } catch {
          subs = r.subcontractors.split(',').map((s: string) => s.trim()).filter(Boolean);
        }
      }
      return { ...r, subcontractors: subs };
    });
    this.store.contractors = parsed;
    return parsed;
  }

  async loadEmployees() {
    if (!this.pool || !this.dbConnected) return this.store.employees;
    const res = await this.pool.query(
      `SELECT id, name, designation, department, phone, email, city,
              project_id as "projectId", project_name as "projectName",
              attendance, TO_CHAR(joined_date, 'YYYY-MM-DD') as "joinedDate"
       FROM employees ORDER BY created_at DESC, id ASC`,
    );
    this.store.employees = res.rows;
    return res.rows;
  }

  async loadTasks() {
    if (!this.pool || !this.dbConnected) return this.store.tasks;
    const res = await this.pool.query(
      `SELECT id, title, description, project_id as "projectId",
              project_name as "projectName", assignee_name as "assigneeName",
              status, priority, TO_CHAR(deadline, 'YYYY-MM-DD') as "deadline",
              dependency, progress_pct as "progressPct"
       FROM tasks ORDER BY created_at DESC, id ASC`,
    );
    this.store.tasks = res.rows;
    return res.rows;
  }

  async loadMilestones() {
    if (!this.pool || !this.dbConnected) return this.store.milestones;
    const res = await this.pool.query(
      `SELECT id, project_id as "projectId", project_name as "projectName",
              phase, title, TO_CHAR(target_date, 'YYYY-MM-DD') as "targetDate",
              status, completion
       FROM milestones ORDER BY id ASC`,
    );
    this.store.milestones = res.rows;
    return res.rows;
  }

  async loadMaterials() {
    if (!this.pool || !this.dbConnected) return this.store.materials;
    const res = await this.pool.query(
      `SELECT id, name, category, unit,
              available_stock as "availableStock",
              min_threshold as "minThreshold",
              consumed_qty as "consumedQty",
              unit_cost_pkr as "unitCostPKR",
              supplier, city
       FROM materials ORDER BY id ASC`,
    );
    this.store.materials = res.rows;
    return res.rows;
  }

  async loadPurchaseRequests() {
    if (!this.pool || !this.dbConnected) return this.store.purchaseRequests;
    const res = await this.pool.query(
      `SELECT id, pr_number as "prNumber", material_id as "materialId",
              material_name as "materialName", project_id as "projectId",
              project_name as "projectName", requested_by as "requestedBy",
              requested_by_id as "requestedById", requested_by as "requestedByName",
              requested_by_role as "requestedByRole",
              COALESCE(NULLIF(quantity, 0), quantity_needed) as "quantity",
              quantity_needed as "quantityNeeded",
              unit,
              estimated_cost_pkr::float8 as "estimatedCostPKR",
              status, justification, approver_comment as "approverComment",
              target_manager_id as "targetManagerId",
              TO_CHAR(requested_date, 'YYYY-MM-DD') as "requestedDate"
       FROM purchase_requests ORDER BY created_at DESC, id ASC`,
    );
    this.store.purchaseRequests = res.rows;
    return res.rows;
  }

  async loadExpenses() {
    if (!this.pool || !this.dbConnected) return this.store.expenses;
    const res = await this.pool.query(
      `SELECT id, project_id as "projectId", project_name as "projectName",
              category, vendor, description,
              amount_pkr::float8 as "amountPKR",
              TO_CHAR(date, 'YYYY-MM-DD') as "date",
              ipc_ref as "ipcRef"
       FROM expenses ORDER BY date DESC, created_at DESC, id ASC`,
    );
    this.store.expenses = res.rows;
    return res.rows;
  }

  async loadProgressReports() {
    if (!this.pool || !this.dbConnected) return this.store.progressReports;
    const res = await this.pool.query(
      `SELECT id, project_id as "projectId", project_name as "projectName",
              submitted_by as "submittedBy", submitted_by_id as "submittedById",
              submitted_by_role as "submittedByRole", role,
              completion_pct as "completionPct", description,
              image_url as "imageUrl", attachment,
              submitted_at as "submittedAt"
       FROM progress_reports ORDER BY created_at DESC, id ASC`,
    );
    this.store.progressReports = res.rows;
    return res.rows;
  }

  async loadDocuments() {
    if (!this.pool || !this.dbConnected) return this.store.documents;
    const res = await this.pool.query(
      `SELECT id, title, category, file_type as "fileType", file_size as "fileSize",
              project_id as "projectId", project_name as "projectName",
              uploaded_by as "uploadedBy", uploaded_at as "uploadedAt",
              preview_url as "previewUrl"
       FROM documents ORDER BY created_at DESC, id ASC`,
    );
    this.store.documents = res.rows;
    return res.rows;
  }

  private _computeRiskAlerts(
    projects: any[],
    tasks: any[],
    materials: any[],
    purchaseRequests: any[],
  ) {
    // Current date in PKT (UTC+5) as YYYY-MM-DD
    const today = new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10);
    const lowStockMaterials = materials.filter(
      (m: any) => Number(m.availableStock || 0) < Number(m.minThreshold || 0),
    );

    const activeProjects = projects.filter((p: any) => p.status !== 'COMPLETED');
    const alerts = activeProjects.map((p: any) => {
      const plannedProgress = Number(p.plannedProgress || 0);
      const actualProgress = Number(p.actualProgress || 0);
      const variance = Math.max(0, plannedProgress - actualProgress);

      const projectTasks = tasks.filter((t: any) => t.projectId === p.id);
      const overdueList = projectTasks.filter(
        (t: any) => t.status !== 'COMPLETED' && t.deadline && String(t.deadline) < today,
      );
      const overdueTasks = overdueList.length;

      const pendingPRs = purchaseRequests.filter(
        (pr: any) => pr.projectId === p.id && pr.status === 'PENDING',
      );
      const prMatIds = new Set(pendingPRs.map((pr: any) => pr.materialId).filter(Boolean));
      const relevantLowStock = lowStockMaterials.filter(
        (m: any) =>
          prMatIds.has(m.id) ||
          String(m.city || '').toLowerCase() === String(p.city || '').toLowerCase(),
      );

      const budgetPct =
        Number(p.budgetPKR || 0) > 0
          ? Math.round((Number(p.spentPKR || 0) / Number(p.budgetPKR)) * 100)
          : 0;

      const isDelayedStatus = p.status === 'DELAYED' ? 1 : 0;
      let riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
      let delayDaysEstimate: number;
      let confidencePct = 100;
      let modelSource: 'RANDOM_FOREST' | 'RULE_BASED' = 'RULE_BASED';

      if (this.rfModel) {
        const prediction = predictWithRandomForest(this.rfModel, {
          variance,
          overdueTasks,
          lowStockCount: relevantLowStock.length,
          pendingPrs: pendingPRs.length,
          budgetPct,
          isDelayedStatus,
        });
        riskLevel = prediction.riskLevel;
        delayDaysEstimate = prediction.delayDaysEstimate;
        confidencePct = prediction.confidencePct;
        modelSource = 'RANDOM_FOREST';
      } else {
        const isHigh =
          variance >= 15 ||
          overdueTasks >= 3 ||
          (p.status === 'DELAYED' && (variance >= 8 || overdueTasks >= 2));
        const isMedium =
          !isHigh &&
          (variance >= 4 ||
            overdueTasks >= 1 ||
            relevantLowStock.length > 0 ||
            p.status === 'DELAYED' ||
            budgetPct >= 85);

        riskLevel = isHigh ? 'HIGH' : isMedium ? 'MEDIUM' : 'LOW';
        delayDaysEstimate = Math.round(
          variance * 1.4 + overdueTasks * 4 + relevantLowStock.length * 3,
        );
        if (riskLevel === 'LOW' && delayDaysEstimate === 0 && pendingPRs.length > 0) {
          delayDaysEstimate = 2;
        }
      }

      const reasons: string[] = [];
      if (variance > 0) {
        reasons.push(
          `Actual progress (${actualProgress}%) trails planned baseline (${plannedProgress}%) by ${variance}%.`,
        );
      } else {
        reasons.push(
          `Execution is aligned with plan (${actualProgress}% actual vs ${plannedProgress}% planned).`,
        );
      }
      if (overdueTasks > 0) {
        const sampleTitles = overdueList
          .slice(0, 2)
          .map((t: any) => `"${t.title}"`)
          .join(', ');
        reasons.push(
          `${overdueTasks} overdue task${overdueTasks > 1 ? 's' : ''} past deadline (${sampleTitles}).`,
        );
      }
      if (relevantLowStock.length > 0) {
        const matInfo = relevantLowStock
          .slice(0, 2)
          .map(
            (m: any) =>
              `${m.name} (${m.availableStock} ${m.unit} left vs ${m.minThreshold} threshold)`,
          )
          .join('; ');
        reasons.push(`Material stock warning: ${matInfo}.`);
      }
      if (budgetPct >= 85) {
        reasons.push(`Budget burn is elevated at ${budgetPct}% of allocated PKR budget.`);
      }

      const actions: string[] = [];
      if (pendingPRs.length > 0) {
        const prCodes = pendingPRs
          .slice(0, 2)
          .map((pr: any) => pr.prNumber)
          .join(', ');
        actions.push(`Fast-track pending purchase request${pendingPRs.length > 1 ? 's' : ''} (${prCodes}).`);
      }
      if (relevantLowStock.length > 0) {
        actions.push(
          `Restock ${relevantLowStock.map((m: any) => m.name).slice(0, 2).join(' & ')} immediately above safety buffer.`,
        );
      }
      if (overdueTasks > 0 || variance >= 8) {
        actions.push(
          'Deploy an additional field crew / weekend shift to clear overdue critical-path milestones in parallel.',
        );
      }
      if (actions.length === 0) {
        actions.push(
          'Maintain current weekly site inspections and monitor material lead times proactively.',
        );
      }

      return {
        id: `rsk-${p.id}`,
        projectId: p.id,
        projectName: p.name,
        city: p.city,
        riskLevel,
        delayDaysEstimate,
        plannedProgress,
        actualProgress,
        overdueTasks,
        confidencePct,
        modelSource,
        aiExplanation: reasons.join(' '),
        recommendation: actions.join(' '),
      };
    });

    const rank: Record<string, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    alerts.sort(
      (a, b) =>
        (rank[a.riskLevel] ?? 9) - (rank[b.riskLevel] ?? 9) ||
        b.delayDaysEstimate - a.delayDaysEstimate,
    );
    return alerts;
  }

  async loadRiskAlerts() {
    const [projects, tasks, materials, purchaseRequests] =
      this.pool && this.dbConnected
        ? await Promise.all([
            this.loadProjects(),
            this.loadTasks(),
            this.loadMaterials(),
            this.loadPurchaseRequests(),
          ])
        : [
            this.store.projects,
            this.store.tasks,
            this.store.materials,
            this.store.purchaseRequests,
          ];

    const computed = this._computeRiskAlerts(projects, tasks, materials, purchaseRequests);
    this.store.riskAlerts = computed;

    if (this.pool && this.dbConnected) {
      try {
        const activeIds = computed.map((r) => r.id);
        if (activeIds.length > 0) {
          await this.pool.query(
            'DELETE FROM risk_alerts WHERE NOT (id = ANY($1::text[]))',
            [activeIds],
          );
          for (const r of computed) {
            await this.pool.query(
              `INSERT INTO risk_alerts
                 (id, project_id, project_name, city, risk_level, delay_days_estimate, planned_progress, actual_progress, overdue_tasks, ai_explanation, recommendation)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
               ON CONFLICT (id) DO UPDATE SET
                 project_name = EXCLUDED.project_name,
                 city = EXCLUDED.city,
                 risk_level = EXCLUDED.risk_level,
                 delay_days_estimate = EXCLUDED.delay_days_estimate,
                 planned_progress = EXCLUDED.planned_progress,
                 actual_progress = EXCLUDED.actual_progress,
                 overdue_tasks = EXCLUDED.overdue_tasks,
                 ai_explanation = EXCLUDED.ai_explanation,
                 recommendation = EXCLUDED.recommendation`,
              [
                r.id,
                r.projectId,
                r.projectName,
                r.city,
                r.riskLevel,
                r.delayDaysEstimate,
                r.plannedProgress,
                r.actualProgress,
                r.overdueTasks,
                r.aiExplanation,
                r.recommendation,
              ],
            );
          }
        } else {
          await this.pool.query('DELETE FROM risk_alerts');
        }
      } catch (err: any) {
        console.warn('Risk alerts DB sync skipped:', err?.message || err);
      }
    }

    return computed;
  }

  async loadNotifications(): Promise<Notification[]> {
    if (!this.pool || !this.dbConnected) return this.notifications;
    const res = await this.pool.query(
      `SELECT id, title, message, type, priority,
              recipient_id as "recipientId", recipient_role as "recipientRole",
              from_user_id as "fromUserId", from_user_name as "fromUserName",
              project_id as "projectId", project_name as "projectName",
              action_url as "actionUrl", read,
              created_at as "createdAt"
       FROM notifications ORDER BY created_at DESC`,
    );
    this.notifications = res.rows.map((r: any) => ({
      ...r,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
    }));
    return this.notifications;
  }

  async insertNotification(notif: Notification) {
    this.notifications.unshift(notif);
    if (this.pool && this.dbConnected) {
      try {
        await this.pool.query(
          `INSERT INTO notifications (id, title, message, type, priority, recipient_id, recipient_role, from_user_id, from_user_name, project_id, project_name, action_url, read, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
           ON CONFLICT (id) DO NOTHING`,
          [
            notif.id,
            notif.title,
            notif.message,
            notif.type,
            notif.priority || 'MEDIUM',
            notif.recipientId,
            notif.recipientRole || null,
            notif.fromUserId || null,
            notif.fromUserName || null,
            notif.projectId || null,
            notif.projectName || null,
            notif.actionUrl || null,
            !!notif.read,
            notif.createdAt || new Date().toISOString(),
          ],
        );
      } catch (err: any) {
        this.logger.warn(`Failed to insert notification in DB: ${err.message}`);
      }
    }
  }

  private seedInitialNotifications() {
    const now = new Date();
    const timeAgo = (mins: number) =>
      new Date(now.getTime() - mins * 60 * 1000).toISOString();

    this.notifications = [
      {
        id: 'notif-1',
        title: 'Purchase Request Submitted',
        message:
          'Engr. Hamza Farooq requested 3,500 bags of Maple Leaf OPC Cement for Margalla Crest Business Tower. Estimated cost: PKR 49,70,000.',
        type: 'PURCHASE_REQUEST',
        priority: 'HIGH',
        recipientId: 'usr-pm-1',
        recipientRole: 'PROJECT_MANAGER',
        fromUserId: 'usr-con-1',
        fromUserName: 'Engr. Hamza Farooq',
        projectId: 'prj-1',
        projectName: 'Margalla Crest Business Tower',
        actionUrl: '/app/purchase-requests',
        read: false,
        createdAt: timeAgo(25),
      },
      {
        id: 'notif-2',
        title: 'Progress Report Submitted',
        message:
          'Malik Sanaullah Afridi (Contractor) submitted a progress report for Rawalpindi Ring Road Interchange Pkg-II — 66% complete.',
        type: 'PROGRESS_REPORT',
        priority: 'MEDIUM',
        recipientId: 'usr-pm-2',
        recipientRole: 'PROJECT_MANAGER',
        fromUserId: 'usr-con-2',
        fromUserName: 'Malik Sanaullah Afridi',
        projectId: 'prj-4',
        projectName: 'Rawalpindi Ring Road Interchange Pkg-II',
        actionUrl: '/app/progress-reports',
        read: false,
        createdAt: timeAgo(45),
      },
      {
        id: 'notif-3',
        title: 'Budget Alert — Overspend Risk',
        message:
          'Rawalpindi Ring Road Interchange Pkg-II has used 76% of its budget with delayed girder erection. Admin review recommended.',
        type: 'ALERT',
        priority: 'CRITICAL',
        recipientId: 'usr-admin-1',
        recipientRole: 'ADMIN',
        fromUserId: 'system',
        fromUserName: 'BuildTrack System',
        projectId: 'prj-4',
        projectName: 'Rawalpindi Ring Road Interchange Pkg-II',
        actionUrl: '/app/budget',
        read: false,
        createdAt: timeAgo(60),
      },
    ];
  }

  // ─── MULTI-PM SCOPING, PR PRIVACY & PERMANENT ATTENDANCE ───────────────────

  async isSinglePmMode(): Promise<boolean> {
    if (!this.pool || !this.dbConnected) {
      return (
        this.store.users.filter((u: any) => u.role === 'PROJECT_MANAGER' && u.status === 'ACTIVE')
          .length <= 1
      );
    }
    const res = await this.pool.query(
      `SELECT COUNT(*)::int AS cnt FROM users WHERE role = 'PROJECT_MANAGER' AND status = 'ACTIVE'`,
    );
    return Number(res.rows[0]?.cnt || 0) <= 1;
  }

  async getPrimaryActivePmId(): Promise<string> {
    if (!this.pool || !this.dbConnected) {
      const pm = this.store.users.find(
        (u: any) => u.role === 'PROJECT_MANAGER' && u.status === 'ACTIVE',
      );
      return pm?.id || 'usr-pm-1';
    }
    const res = await this.pool.query(
      `SELECT id FROM users WHERE role = 'PROJECT_MANAGER' AND status = 'ACTIVE' ORDER BY created_at DESC LIMIT 1`,
    );
    return res.rows[0]?.id || 'usr-pm-1';
  }

  async getPmAssignedProjectIds(pmUserId: string): Promise<string[]> {
    if (!this.pool || !this.dbConnected) {
      return this.store.projects
        .filter((p: any) => p.managerId === pmUserId)
        .map((p: any) => p.id);
    }
    const res = await this.pool.query(
      `SELECT p.id
       FROM projects p
       LEFT JOIN users u ON u.id = $1
       WHERE p.manager_id = $1
          OR (p.manager_id IS NULL AND u.name IS NOT NULL AND LOWER(p.manager_name) = LOWER(u.name))`,
      [pmUserId],
    );
    return res.rows.map((r: any) => r.id);
  }

  async loadPurchaseRequestsForUser(user: { id: string; name?: string; role: string }) {
    const all = await this.loadPurchaseRequests();
    if (user.role === 'ADMIN') {
      return all;
    }

    if (user.role === 'CONTRACTOR') {
      if (this.pool && this.dbConnected) {
        const res = await this.pool.query(
          `SELECT id, pr_number as "prNumber", material_id as "materialId",
                  material_name as "materialName", project_id as "projectId",
                  project_name as "projectName", requested_by as "requestedBy",
                  requested_by_id as "requestedById", requested_by as "requestedByName",
                  requested_by_role as "requestedByRole",
                  COALESCE(NULLIF(quantity, 0), quantity_needed) as "quantity",
                  quantity_needed as "quantityNeeded",
                  unit,
                  estimated_cost_pkr::float8 as "estimatedCostPKR",
                  status, justification, approver_comment as "approverComment",
                  target_manager_id as "targetManagerId",
                  TO_CHAR(requested_date, 'YYYY-MM-DD') as "requestedDate"
           FROM purchase_requests
           WHERE requested_by_id = $1
              OR ((requested_by_id IS NULL OR requested_by_id = '') AND LOWER(requested_by) = LOWER($2))
           ORDER BY created_at DESC, id ASC`,
          [user.id, user.name || ''],
        );
        return res.rows;
      }
      return all.filter(
        (pr: any) =>
          pr.requestedById === user.id ||
          (!pr.requestedById &&
            user.name &&
            pr.requestedBy?.toLowerCase() === user.name.toLowerCase()),
      );
    }

    // PROJECT_MANAGER: 1 active PM sees all; multi-PM mode scopes strictly to assigned projects
    const singlePm = await this.isSinglePmMode();
    if (singlePm) {
      return all;
    }
    const assignedProjectIds = await this.getPmAssignedProjectIds(user.id);
    return all.filter(
      (pr: any) =>
        pr.targetManagerId === user.id ||
        assignedProjectIds.includes(pr.projectId) ||
        pr.requestedById === user.id,
    );
  }

  async loadAttendanceForDate(
    attendanceDate: string,
    projectId: string | undefined,
    user: { id: string; name?: string; role: string },
  ) {
    if (!this.pool || !this.dbConnected) {
      return { attendanceDate, records: [], roster: [] };
    }

    const singlePm = user.role === 'PROJECT_MANAGER' ? await this.isSinglePmMode() : true;
    const assignedProjectIds =
      user.role === 'PROJECT_MANAGER' && !singlePm
        ? await this.getPmAssignedProjectIds(user.id)
        : [];

    const conditions: string[] = ['ar.attendance_date = $1::date'];
    const params: any[] = [attendanceDate];
    let pIdx = 2;

    if (projectId && projectId !== 'ALL') {
      conditions.push(`ar.project_id = $${pIdx++}`);
      params.push(projectId);
    }

    if (user.role === 'CONTRACTOR') {
      const conRes = await this.pool.query(
        'SELECT id FROM contractors WHERE user_id = $1 OR LOWER(email) = LOWER((SELECT email FROM users WHERE id = $1))',
        [user.id],
      );
      const subjectIds = [user.id, ...conRes.rows.map((r: any) => r.id)];
      conditions.push(`(ar.subject_id = ANY($${pIdx++}::text[]) OR LOWER(ar.subject_name) = LOWER($${pIdx++}))`);
      params.push(subjectIds, user.name || '');
    } else if (user.role === 'PROJECT_MANAGER' && !singlePm) {
      conditions.push(`ar.project_id = ANY($${pIdx++}::text[])`);
      params.push(assignedProjectIds.length > 0 ? assignedProjectIds : ['__NONE__']);
    }

    const recRes = await this.pool.query(
      `SELECT ar.id,
              ar.subject_id as "subjectId",
              ar.subject_type as "subjectType",
              ar.subject_name as "subjectName",
              ar.project_id as "projectId",
              ar.project_name as "projectName",
              TO_CHAR(ar.attendance_date, 'YYYY-MM-DD') as "attendanceDate",
              ar.status,
              ar.marked_by_id as "markedById",
              ar.marked_by_name as "markedByName",
              ar.remarks,
              ar.created_at as "createdAt",
              ar.updated_at as "updatedAt"
       FROM attendance_records ar
       WHERE ${conditions.join(' AND ')}
       ORDER BY ar.subject_type ASC, ar.subject_name ASC`,
      params,
    );

    const records = recRes.rows.map((r: any) => ({
      ...r,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
      updatedAt: r.updatedAt instanceof Date ? r.updatedAt.toISOString() : String(r.updatedAt),
    }));

    if (user.role === 'CONTRACTOR') {
      return { attendanceDate, records, roster: [] };
    }

    // Build markable roster (Contractors + Site Employees) for PM/Admin
    const [empRes, conUsersRes, projRes] = await Promise.all([
      this.pool.query(
        `SELECT id, name, designation, project_id as "projectId", project_name as "projectName"
         FROM employees ORDER BY name ASC`,
      ),
      this.pool.query(
        `SELECT u.id as "userId", u.name, u.designation, u.city,
                c.id as "contractorId", c.company_name as "companyName",
                COALESCE(c.project_id, 'prj-1') as "projectId",
                COALESCE(p.name, 'Margalla Crest Business Tower') as "projectName",
                c.manager_id as "managerId"
         FROM users u
         LEFT JOIN contractors c ON c.user_id = u.id OR LOWER(c.email) = LOWER(u.email)
         LEFT JOIN projects p ON p.id = COALESCE(c.project_id, 'prj-1')
         WHERE u.role = 'CONTRACTOR' AND u.status = 'ACTIVE'
         ORDER BY u.name ASC`,
      ),
      this.loadProjects(),
    ]);

    const recordMap = new Map<string, any>();
    for (const r of records) {
      recordMap.set(`${r.subjectId}::${r.projectId}`, r);
    }

    const roster: any[] = [];
    for (const cu of conUsersRes.rows) {
      const pid = projectId && projectId !== 'ALL' ? projectId : cu.projectId || 'prj-1';
      if (!singlePm && user.role === 'PROJECT_MANAGER' && !assignedProjectIds.includes(pid)) {
        continue;
      }
      const projObj = projRes.find((p: any) => p.id === pid);
      const saved = recordMap.get(`${cu.userId}::${pid}`) || records.find((r) => r.subjectId === cu.userId);
      roster.push({
        subjectId: cu.userId,
        subjectType: 'CONTRACTOR',
        subjectName: cu.name,
        subtitle: cu.companyName ? `${cu.companyName} (Contractor)` : 'Registered Contractor',
        projectId: pid,
        projectName: projObj?.name || cu.projectName,
        savedStatus: saved?.status || null,
        status: saved?.status || 'PRESENT',
        markedByName: saved?.markedByName || null,
        updatedAt: saved?.updatedAt || null,
        remarks: saved?.remarks || '',
      });
    }

    for (const emp of empRes.rows) {
      const pid = emp.projectId || 'prj-1';
      if (projectId && projectId !== 'ALL' && pid !== projectId) continue;
      if (!singlePm && user.role === 'PROJECT_MANAGER' && !assignedProjectIds.includes(pid)) {
        continue;
      }
      const saved = recordMap.get(`${emp.id}::${pid}`);
      roster.push({
        subjectId: emp.id,
        subjectType: 'EMPLOYEE',
        subjectName: emp.name,
        subtitle: emp.designation || 'Site Employee',
        projectId: pid,
        projectName: emp.projectName,
        savedStatus: saved?.status || null,
        status: saved?.status || 'PRESENT',
        markedByName: saved?.markedByName || null,
        updatedAt: saved?.updatedAt || null,
        remarks: saved?.remarks || '',
      });
    }

    return { attendanceDate, records, roster };
  }

  async loadAttendanceHistory(
    params: { projectId?: string; from?: string; to?: string; limit?: number },
    user: { id: string; name?: string; role: string },
  ) {
    if (!this.pool || !this.dbConnected) return [];

    const singlePm = user.role === 'PROJECT_MANAGER' ? await this.isSinglePmMode() : true;
    const assignedProjectIds =
      user.role === 'PROJECT_MANAGER' && !singlePm
        ? await this.getPmAssignedProjectIds(user.id)
        : [];

    const conditions: string[] = ['1=1'];
    const vals: any[] = [];
    let i = 1;

    if (params.projectId && params.projectId !== 'ALL') {
      conditions.push(`ar.project_id = $${i++}`);
      vals.push(params.projectId);
    }
    if (params.from) {
      conditions.push(`ar.attendance_date >= $${i++}::date`);
      vals.push(params.from);
    }
    if (params.to) {
      conditions.push(`ar.attendance_date <= $${i++}::date`);
      vals.push(params.to);
    }

    if (user.role === 'CONTRACTOR') {
      const conRes = await this.pool.query(
        'SELECT id FROM contractors WHERE user_id = $1 OR LOWER(email) = LOWER((SELECT email FROM users WHERE id = $1))',
        [user.id],
      );
      const subjectIds = [user.id, ...conRes.rows.map((r: any) => r.id)];
      conditions.push(`(ar.subject_id = ANY($${i++}::text[]) OR LOWER(ar.subject_name) = LOWER($${i++}))`);
      vals.push(subjectIds, user.name || '');
    } else if (user.role === 'PROJECT_MANAGER' && !singlePm) {
      conditions.push(`ar.project_id = ANY($${i++}::text[])`);
      vals.push(assignedProjectIds.length > 0 ? assignedProjectIds : ['__NONE__']);
    }

    const lim = Math.min(Math.max(Number(params.limit || 100), 1), 500);
    vals.push(lim);

    const res = await this.pool.query(
      `SELECT ar.id,
              ar.subject_id as "subjectId",
              ar.subject_type as "subjectType",
              ar.subject_name as "subjectName",
              ar.project_id as "projectId",
              ar.project_name as "projectName",
              TO_CHAR(ar.attendance_date, 'YYYY-MM-DD') as "attendanceDate",
              ar.status,
              ar.marked_by_id as "markedById",
              ar.marked_by_name as "markedByName",
              ar.remarks,
              ar.created_at as "createdAt",
              ar.updated_at as "updatedAt"
       FROM attendance_records ar
       WHERE ${conditions.join(' AND ')}
       ORDER BY ar.attendance_date DESC, ar.updated_at DESC, ar.subject_name ASC
       LIMIT $${i}`,
      vals,
    );

    return res.rows.map((r: any) => ({
      ...r,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
      updatedAt: r.updatedAt instanceof Date ? r.updatedAt.toISOString() : String(r.updatedAt),
    }));
  }

  async saveBulkAttendance(
    attendanceDate: string,
    records: Array<{
      subjectId: string;
      subjectType: 'EMPLOYEE' | 'CONTRACTOR';
      subjectName: string;
      projectId: string;
      projectName: string;
      status: 'PRESENT' | 'ABSENT' | 'LEAVE';
      remarks?: string;
    }>,
    markedBy: { id: string; name: string },
  ) {
    if (!this.pool || !this.dbConnected) {
      throw new Error('PostgreSQL database connection is required for permanent attendance storage.');
    }

    const client = await this.pool.connect();
    const saved: any[] = [];
    const todayStr = new Date().toISOString().slice(0, 10);

    try {
      await client.query('BEGIN');
      for (const rec of records) {
        const cleanId = `att-${attendanceDate}-${rec.subjectId}-${rec.projectId}`.slice(0, 60);
        const upsertRes = await client.query(
          `INSERT INTO attendance_records
             (id, subject_id, subject_type, subject_name, project_id, project_name, attendance_date, status, marked_by_id, marked_by_name, remarks, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7::date, $8, $9, $10, $11, NOW(), NOW())
           ON CONFLICT (subject_id, project_id, attendance_date)
           DO UPDATE SET
             status = EXCLUDED.status,
             subject_name = EXCLUDED.subject_name,
             project_name = EXCLUDED.project_name,
             marked_by_id = EXCLUDED.marked_by_id,
             marked_by_name = EXCLUDED.marked_by_name,
             remarks = EXCLUDED.remarks,
             updated_at = NOW()
           RETURNING id, subject_id as "subjectId", subject_type as "subjectType", subject_name as "subjectName",
                     project_id as "projectId", project_name as "projectName",
                     TO_CHAR(attendance_date, 'YYYY-MM-DD') as "attendanceDate",
                     status, marked_by_id as "markedById", marked_by_name as "markedByName", remarks,
                     created_at as "createdAt", updated_at as "updatedAt"`,
          [
            cleanId,
            rec.subjectId,
            rec.subjectType,
            rec.subjectName,
            rec.projectId,
            rec.projectName,
            attendanceDate,
            rec.status,
            markedBy.id,
            markedBy.name,
            rec.remarks || '',
          ],
        );
        saved.push(upsertRes.rows[0]);

        if (rec.subjectType === 'EMPLOYEE' && attendanceDate === todayStr) {
          const empStatus = rec.status === 'LEAVE' ? 'ON_LEAVE' : rec.status;
          await client.query('UPDATE employees SET attendance = $1 WHERE id = $2', [
            empStatus,
            rec.subjectId,
          ]);
          const emp = this.store.employees.find((e) => e.id === rec.subjectId);
          if (emp) emp.attendance = empStatus;
        }
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    return saved;
  }

  getMonthlyFinancials() {
    return [
      { month: 'Jun', plannedCr: 18.5, actualCr: 17.2, materialCr: 10.4, laborCr: 6.8 },
      { month: 'Jul', plannedCr: 22.0, actualCr: 20.8, materialCr: 12.1, laborCr: 8.7 },
      { month: 'Aug', plannedCr: 25.4, actualCr: 23.1, materialCr: 13.8, laborCr: 9.3 },
      { month: 'Sep', plannedCr: 28.0, actualCr: 29.4, materialCr: 17.5, laborCr: 11.9 },
      { month: 'Oct', plannedCr: 31.2, actualCr: 30.1, materialCr: 18.2, laborCr: 11.9 },
      { month: 'Nov', plannedCr: 34.0, actualCr: 32.6, materialCr: 19.6, laborCr: 13.0 },
    ];
  }
}
