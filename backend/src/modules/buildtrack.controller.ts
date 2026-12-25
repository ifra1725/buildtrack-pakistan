/**
 * ============================================================
 * BuildTrack Pakistan — Main REST API Controller
 * LAB 07: REST APIs + Node.js  |  LAB 08: DTOs + ValidationPipe
 * LAB 09: Guards, Pipes        |  LAB 10: PostgreSQL (DataService)
 * Air University, Islamabad — Full-Stack Development Course
 * ============================================================
 * Every GET reads live from PostgreSQL (buildtrack_pk) when connected,
 * and every POST / PATCH / DELETE persists directly to PostgreSQL
 * while keeping in-memory store synced as fallback.
 * ============================================================
 */

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import * as bcrypt from 'bcryptjs';
import { DataService, Notification } from '../data/data.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { isValidEmail, isValidNtn, isValidPhone } from '../utils/validation';
import { ParseIdPipe } from '../pipes/parse-id.pipe';
import { CreateProjectDto, UpdateProjectDto } from '../dto/project.dto';
import {
  BulkAttendanceDto,
  CreatePurchaseRequestDto,
  UpdatePurchaseRequestDto,
  CreateProgressReportDto,
  UpdateTaskStatusDto,
  ContactMessageDto,
} from '../dto/request.dto';
import { CreateNotificationDto, MarkReadDto } from '../dto/notification.dto';

@Controller()
export class BuildTrackController {
  constructor(private readonly data: DataService) {}

  // ─── FILE UPLOADS (Images, PDFs, Documents, Avatars) ───────────────────────

  @UseGuards(JwtAuthGuard)
  @Post('uploads')
  async uploadFile(
    @Body() body: { fileName?: string; mimeType?: string; dataBase64?: string },
  ) {
    const rawName = String(body.fileName || 'upload.bin').trim();
    const ext = path.extname(rawName).toLowerCase();
    const allowed = [
      '.png', '.jpg', '.jpeg', '.webp', '.gif',
      '.pdf', '.csv', '.txt', '.doc', '.docx', '.xls', '.xlsx', '.dwg',
    ];
    if (!allowed.includes(ext)) {
      throw new BadRequestException(
        `Unsupported file extension "${ext || 'none'}". Allowed: ${allowed.join(', ')}`,
      );
    }
    const base64Input = String(body.dataBase64 || '');
    const stripped = base64Input.includes(',')
      ? base64Input.split(',')[1]
      : base64Input;
    if (!stripped) {
      throw new BadRequestException('File data is empty.');
    }
    const buffer = Buffer.from(stripped, 'base64');
    if (buffer.length === 0 || buffer.length > 10 * 1024 * 1024) {
      throw new BadRequestException('File size must be between 1 byte and 10 MB.');
    }

    const uploadDir = path.join(process.cwd(), 'uploads');
    fs.mkdirSync(uploadDir, { recursive: true });
    const safeBase = path
      .basename(rawName, ext)
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .slice(0, 60) || 'file';
    const storedName = `${Date.now()}-${safeBase}${ext}`;
    fs.writeFileSync(path.join(uploadDir, storedName), buffer);

    const sizeStr =
      buffer.length >= 1024 * 1024
        ? `${(buffer.length / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(buffer.length / 1024))} KB`;

    return {
      url: `/api/uploads/${storedName}`,
      fileName: rawName,
      storedName,
      fileType: ext.replace('.', '').toUpperCase(),
      fileSize: sizeStr,
    };
  }

  @Get('uploads/:filename')
  serveUploadedFile(
    @Param('filename') filename: string,
    @Query('download') download: string,
    @Res() res: Response,
  ) {
    const safe = path.basename(String(filename || ''));
    const fullPath = path.join(process.cwd(), 'uploads', safe);
    if (!safe || !fs.existsSync(fullPath)) {
      throw new NotFoundException(`Uploaded file "${safe}" not found.`);
    }
    if (download === '1' || download === 'true') {
      return res.download(fullPath, safe);
    }
    return res.sendFile(fullPath);
  }

  // ─── HEALTH ─────────────────────────────────────────────────────────────────

  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'BuildTrack Pakistan API',
      version: '2.0.0',
      databaseMode: this.data.dbConnected
        ? 'PostgreSQL (buildtrack_pk — Live Synced)'
        : 'In-Memory Fallback',
      timestamp: new Date().toISOString(),
      labStack: {
        'Lab 07': 'Node.js REST API',
        'Lab 08': 'NestJS DTOs + class-validator',
        'Lab 09': 'Guards + Middleware + Pipes',
        'Lab 10': 'PostgreSQL + TypeORM / pg.Pool',
      },
    };
  }

  // ─── PROJECTS ───────────────────────────────────────────────────────────────

  @Get('projects')
  async getProjects() {
    return this.data.loadProjects();
  }

  @Get('projects/:id')
  async getProject(@Param('id', ParseIdPipe) id: string) {
    const list = await this.data.loadProjects();
    return list.find((p: any) => p.id === id) || null;
  }

  @UseGuards(JwtAuthGuard)
  @Post('projects')
  async createProject(@Body() body: CreateProjectDto, @Req() req: any) {
    if (req.user?.role !== 'ADMIN') {
      throw new ForbiddenException('Only Administrator can create new portfolio projects.');
    }
    if (body.deadline < body.startDate) {
      throw new BadRequestException('Project deadline cannot be earlier than the start date.');
    }
    const status = body.status || 'PLANNING';
    const rawActual = Number(body.actualProgress ?? (status === 'COMPLETED' ? 100 : 0));
    const actualProgress = Math.max(0, Math.min(100, Number.isFinite(rawActual) ? rawActual : 0));
    const rawPlanned = Number(body.plannedProgress ?? (actualProgress > 0 ? actualProgress : 10));
    const plannedProgress = Math.max(0, Math.min(100, Number.isFinite(rawPlanned) ? rawPlanned : 10));
    const clientId = String((body as any).id || '').trim();
    const id = clientId && !/\d{10,}/.test(clientId) ? clientId : await this.data.nextId('projects', 'prj');

    let resolvedManagerId = (body.managerId || '').trim() || undefined;
    if (!resolvedManagerId && this.data.pool && this.data.dbConnected) {
      const mRes = await this.data.pool.query(
        `SELECT id FROM users
         WHERE role = 'PROJECT_MANAGER' AND status = 'ACTIVE' AND LOWER(name) = LOWER($1)
         LIMIT 1`,
        [body.managerName.trim()],
      );
      resolvedManagerId = mRes.rows[0]?.id || (await this.data.getPrimaryActivePmId());
    } else if (!resolvedManagerId) {
      resolvedManagerId = await this.data.getPrimaryActivePmId();
    }

    const item: any = {
      ...body,
      id,
      managerId: resolvedManagerId,
      code: (body as any).code || `BT-PK-${Math.floor(10 + Math.random() * 89)}`,
      spentPKR: 0,
      imageUrl: body.imageUrl || '/images/hero-site.jpg',
      completionDate: status === 'COMPLETED' ? new Date().toISOString().slice(0, 10) : null,
      status,
      plannedProgress,
      actualProgress,
      budgetPKR: Number(body.budgetPKR),
    };

    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        `INSERT INTO projects (id, code, name, description, location, city, category, status, manager_name, manager_id, contractor_id, contractor_name, start_date, deadline, completion_date, budget_pkr, spent_pkr, planned_progress, actual_progress, image_url)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
         ON CONFLICT (id) DO NOTHING`,
        [
          item.id,
          item.code,
          item.name,
          item.description,
          item.location,
          item.city,
          item.category,
          item.status,
          item.managerName,
          item.managerId || null,
          item.contractorId || null,
          item.contractorName || '',
          item.startDate,
          item.deadline,
          item.completionDate || null,
          item.budgetPKR,
          item.spentPKR || 0,
          item.plannedProgress || 10,
          item.actualProgress || 0,
          item.imageUrl,
        ],
      );
    }
    this.data.store.projects.unshift(item);

    await this._pushNotification({
      id: await this.data.nextId('notifications', 'notif'),
      title: 'New Project Created',
      message: `${req.user?.name || body.managerName} created a new project: "${body.name}" in ${body.city}. Budget: PKR ${Number(body.budgetPKR).toLocaleString('en-PK')}.`,
      type: 'PROJECT_UPDATE',
      priority: 'MEDIUM',
      recipientId: 'usr-admin-1',
      recipientRole: 'ADMIN',
      fromUserId: req.user?.id || 'system',
      fromUserName: req.user?.name || body.managerName,
      projectId: item.id,
      projectName: body.name,
      actionUrl: '/app/projects',
      read: false,
      createdAt: new Date().toISOString(),
    });

    return item;
  }

  @UseGuards(JwtAuthGuard)
  @Patch('projects/:id')
  async updateProject(
    @Param('id', ParseIdPipe) id: string,
    @Body() body: UpdateProjectDto,
    @Req() req: any,
  ) {
    if (req.user?.role === 'CONTRACTOR') {
      throw new ForbiddenException('Contractors cannot modify project status, deadline, or planned baseline.');
    }
    const existingList = await this.data.loadProjects();
    const currentProj: any = existingList.find((p: any) => p.id === id);
    if (!currentProj) {
      throw new NotFoundException(`Project "${id}" not found.`);
    }
    if (body.deadline !== undefined && currentProj.startDate && body.deadline < currentProj.startDate) {
      throw new BadRequestException('Project deadline cannot be earlier than the start date.');
    }

    if (this.data.pool && this.data.dbConnected) {
      const sets: string[] = [];
      const vals: any[] = [];
      let i = 1;
      if (body.status !== undefined) {
        sets.push(`status = $${i++}`);
        vals.push(body.status);
      }
      if (body.actualProgress !== undefined) {
        sets.push(`actual_progress = $${i++}`);
        vals.push(Number(body.actualProgress));
      }
      if (body.plannedProgress !== undefined) {
        sets.push(`planned_progress = $${i++}`);
        vals.push(Number(body.plannedProgress));
      }
      if (body.spentPKR !== undefined) {
        sets.push(`spent_pkr = $${i++}`);
        vals.push(Number(body.spentPKR));
      }
      if (body.deadline !== undefined) {
        sets.push(`deadline = $${i++}`);
        vals.push(body.deadline);
      }
      if (body.managerId !== undefined) {
        if (req.user?.role !== 'ADMIN') {
          throw new ForbiddenException('Only Administrator can reassign project managers.');
        }
        sets.push(`manager_id = $${i++}`);
        vals.push(body.managerId || null);
      }
      if (body.managerName !== undefined) {
        if (req.user?.role !== 'ADMIN') {
          throw new ForbiddenException('Only Administrator can reassign project managers.');
        }
        sets.push(`manager_name = $${i++}`);
        vals.push(body.managerName);
      }
      if (sets.length > 0) {
        vals.push(id);
        await this.data.pool.query(
          `UPDATE projects SET ${sets.join(', ')} WHERE id = $${i}`,
          vals,
        );
      }
    }

    const idx = this.data.store.projects.findIndex((p) => p.id === id);
    if (idx !== -1) {
      this.data.store.projects[idx] = { ...this.data.store.projects[idx], ...body };

      if (body.status) {
        await this._pushNotification({
          id: await this.data.nextId('notifications', 'notif'),
          title: `Project Status Updated: ${body.status.replace('_', ' ')}`,
          message: `Project "${this.data.store.projects[idx].name}" status changed to ${body.status} by ${req.user?.name || 'Manager'}.`,
          type: 'PROJECT_UPDATE',
          priority: body.status === 'DELAYED' ? 'CRITICAL' : 'MEDIUM',
          recipientId: 'usr-admin-1',
          recipientRole: 'ADMIN',
          fromUserId: req.user?.id || 'system',
          fromUserName: req.user?.name || 'System',
          projectId: id,
          projectName: this.data.store.projects[idx].name,
          actionUrl: '/app/projects',
          read: false,
          createdAt: new Date().toISOString(),
        });
      }

      return this.data.store.projects[idx];
    }
    return null;
  }

  // ─── CONTRACTORS ─────────────────────────────────────────────────────────────

  @Get('contractors')
  async getContractors() {
    return this.data.loadContractors();
  }

  @UseGuards(JwtAuthGuard)
  @Post('contractors')
  async createContractor(@Body() body: any, @Req() req: any) {
    if (req.user?.role !== 'ADMIN') {
      throw new ForbiddenException('Only Administrator can register PEC contractors.');
    }
    const companyName = String(body.companyName || '').trim();
    const contactPerson = String(body.contactPerson || '').trim();
    const pecLicense = String(body.pecLicense || '').trim();
    const ntn = String(body.ntn || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    if (companyName.length < 3 || contactPerson.length < 3 || pecLicense.length < 6) {
      throw new BadRequestException('Company name, contact person, and valid PEC license are required.');
    }
    if (ntn && !isValidNtn(ntn)) {
      throw new BadRequestException('FBR NTN must contain 7 to 15 digits (no letters).');
    }
    if (!isValidPhone(phone)) {
      throw new BadRequestException('Please enter a valid Pakistani phone number (e.g. +92-300-1234567 or 03001234567).');
    }
    if (!isValidEmail(email)) {
      throw new BadRequestException('Please provide a valid official email address.');
    }
    const onTimeRate = Math.max(0, Math.min(100, Number(body.onTimeRate ?? 92)));
    const rating = Math.max(1, Math.min(5, Number(body.rating ?? 4.7)));
    const activeProjects = Math.max(0, Number(body.activeProjects ?? 1));
    const clientId = String(body.id || '').trim();
    const id = clientId && !/\d{10,}/.test(clientId) ? clientId : await this.data.nextId('contractors', 'con');
    const item = {
      ...body,
      id,
      subcontractors: body.subcontractors || ['Local Civil Crew'],
      status: 'ACTIVE',
      companyName,
      pecLicense,
      contactPerson: String(body.contactPerson || '').trim(),
      email: String(body.email || '').trim().toLowerCase(),
      onTimeRate: Number.isFinite(onTimeRate) ? Math.round(onTimeRate) : 92,
      rating: Number.isFinite(rating) ? Number(rating.toFixed(1)) : 4.7,
      activeProjects: Number.isFinite(activeProjects) ? Math.round(activeProjects) : 1,
    };

    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        `INSERT INTO contractors (id, company_name, contact_person, pec_license, ntn, specialization, city, phone, email, subcontractors, active_projects, rating, on_time_rate, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
         ON CONFLICT (id) DO NOTHING`,
        [
          item.id,
          item.companyName,
          item.contactPerson,
          item.pecLicense,
          item.ntn,
          item.specialization,
          item.city,
          item.phone,
          item.email,
          JSON.stringify(item.subcontractors || []),
          item.activeProjects,
          item.rating,
          item.onTimeRate,
          item.status,
        ],
      );
    }

    this.data.store.contractors.unshift(item);
    return item;
  }

  @UseGuards(JwtAuthGuard)
  @Patch('contractors/:id/manager')
  async assignContractorManager(
    @Param('id', ParseIdPipe) id: string,
    @Body() body: { managerId?: string; projectId?: string },
    @Req() req: any,
  ) {
    if (req.user?.role !== 'ADMIN') {
      throw new ForbiddenException('Only Administrator can assign contractors to Project Managers.');
    }
    const managerId = body.managerId ? String(body.managerId).trim() : null;
    const projectId = body.projectId ? String(body.projectId).trim() : undefined;

    if (this.data.pool && this.data.dbConnected) {
      const sets: string[] = [];
      const vals: any[] = [];
      let i = 1;
      if (body.managerId !== undefined) {
        sets.push(`manager_id = $${i++}`);
        vals.push(managerId);
      }
      if (projectId !== undefined) {
        sets.push(`project_id = $${i++}`);
        vals.push(projectId || null);
      }
      if (sets.length > 0) {
        vals.push(id);
        const upd = await this.data.pool.query(
          `UPDATE contractors SET ${sets.join(', ')} WHERE id = $${i} RETURNING id`,
          vals,
        );
        if (upd.rows.length === 0) {
          throw new NotFoundException(`Contractor "${id}" not found.`);
        }
      }
    }

    const con = this.data.store.contractors.find((c: any) => c.id === id);
    if (con) {
      if (body.managerId !== undefined) (con as any).managerId = managerId;
      if (projectId !== undefined) (con as any).projectId = projectId;
    }
    return con || { id, managerId, projectId };
  }

  // ─── EMPLOYEES ───────────────────────────────────────────────────────────────

  @Get('employees')
  async getEmployees() {
    return this.data.loadEmployees();
  }

  @UseGuards(JwtAuthGuard)
  @Post('employees')
  async createEmployee(@Body() body: any, @Req() req: any) {
    if (req.user?.role === 'CONTRACTOR') {
      throw new ForbiddenException('Contractors cannot register site employees.');
    }
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    if (name.length < 3 || !isValidEmail(email)) {
      throw new BadRequestException('Valid employee name (min 3 chars) and email are required.');
    }
    if (!isValidPhone(phone)) {
      throw new BadRequestException('Please enter a valid Pakistani phone number (e.g. +92-300-1234567 or 03001234567).');
    }
    const clientId = String(body.id || '').trim();
    const id = clientId && !/\d{10,}/.test(clientId) ? clientId : await this.data.nextId('employees', 'emp');
    const item = {
      ...body,
      id,
      attendance: 'PRESENT',
      name,
      email,
      designation: String(body.designation || '').trim(),
    };

    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        `INSERT INTO employees (id, name, designation, department, phone, email, city, project_id, project_name, attendance, joined_date)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (id) DO NOTHING`,
        [
          item.id,
          item.name,
          item.designation,
          item.department,
          item.phone,
          item.email,
          item.city,
          item.projectId,
          item.projectName,
          item.attendance,
          item.joinedDate || new Date().toISOString().slice(0, 10),
        ],
      );
    }

    this.data.store.employees.unshift(item);
    return item;
  }

  @UseGuards(JwtAuthGuard)
  @Patch('employees/:id/attendance')
  async updateAttendance(
    @Param('id', ParseIdPipe) id: string,
    @Body() body: { attendance: string },
    @Req() req: any,
  ) {
    if (req.user?.role === 'CONTRACTOR') {
      throw new ForbiddenException('Contractors cannot modify employee attendance.');
    }
    if (!['PRESENT', 'ON_LEAVE', 'ABSENT'].includes(body.attendance)) {
      throw new BadRequestException('Attendance must be PRESENT, ON_LEAVE, or ABSENT.');
    }
    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query('UPDATE employees SET attendance = $1 WHERE id = $2', [
        body.attendance,
        id,
      ]);
      const empRow = await this.data.pool.query(
        'SELECT id, name, project_id as "projectId", project_name as "projectName" FROM employees WHERE id = $1',
        [id],
      );
      if (empRow.rows.length > 0) {
        const empData = empRow.rows[0];
        const todayDate = new Date().toISOString().slice(0, 10);
        const normStatus = body.attendance === 'ON_LEAVE' ? 'LEAVE' : (body.attendance as 'PRESENT' | 'ABSENT' | 'LEAVE');
        await this.data.saveBulkAttendance(
          todayDate,
          [
            {
              subjectId: empData.id,
              subjectType: 'EMPLOYEE',
              subjectName: empData.name,
              projectId: empData.projectId || 'prj-1',
              projectName: empData.projectName || 'Margalla Crest Business Tower',
              status: normStatus,
              remarks: 'Quick toggle update',
            },
          ],
          { id: req.user?.id || 'usr-pm-1', name: req.user?.name || 'Project Manager' },
        );
      }
    }
    const emp = this.data.store.employees.find((e) => e.id === id);
    if (emp) emp.attendance = body.attendance;
    return emp;
  }

  // ─── PERMANENT ATTENDANCE MANAGEMENT ────────────────────────────────────────

  @UseGuards(JwtAuthGuard)
  @Get('attendance')
  async getAttendance(
    @Query('date') date: string | undefined,
    @Query('projectId') projectId: string | undefined,
    @Req() req: any,
  ) {
    const cleanDate =
      date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : new Date().toISOString().slice(0, 10);
    return this.data.loadAttendanceForDate(cleanDate, projectId, {
      id: req.user?.id || req.user?.sub,
      name: req.user?.name,
      role: req.user?.role,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('attendance/history')
  async getAttendanceHistory(
    @Query('projectId') projectId: string | undefined,
    @Query('from') from: string | undefined,
    @Query('to') to: string | undefined,
    @Query('limit') limit: string | undefined,
    @Req() req: any,
  ) {
    return this.data.loadAttendanceHistory(
      {
        projectId,
        from: from && /^\d{4}-\d{2}-\d{2}$/.test(from) ? from : undefined,
        to: to && /^\d{4}-\d{2}-\d{2}$/.test(to) ? to : undefined,
        limit: limit ? Number(limit) : 100,
      },
      {
        id: req.user?.id || req.user?.sub,
        name: req.user?.name,
        role: req.user?.role,
      },
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('attendance/bulk')
  async saveBulkAttendance(@Body() body: BulkAttendanceDto, @Req() req: any) {
    if (req.user?.role === 'CONTRACTOR') {
      throw new ForbiddenException('Contractors cannot mark or modify attendance records.');
    }
    const saved = await this.data.saveBulkAttendance(body.attendanceDate, body.records, {
      id: req.user?.id || req.user?.sub,
      name: req.user?.name || 'Project Manager',
    });
    return {
      success: true,
      attendanceDate: body.attendanceDate,
      savedCount: saved.length,
      records: saved,
      message: `Saved attendance for ${saved.length} personnel on ${body.attendanceDate}.`,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('attendance/export')
  async exportAttendanceCsv(
    @Query('date') date: string | undefined,
    @Query('projectId') projectId: string | undefined,
    @Req() req: any,
    @Res() res: Response,
  ) {
    if (req.user?.role === 'CONTRACTOR') {
      throw new ForbiddenException('Only Project Manager or Administrator can export attendance CSV.');
    }
    const cleanDate =
      date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : new Date().toISOString().slice(0, 10);

    const data = await this.data.loadAttendanceForDate(cleanDate, projectId, {
      id: req.user?.id || req.user?.sub,
      name: req.user?.name,
      role: req.user?.role,
    });

    const escapeCsv = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Contractor/Employee Name',
      'Employee ID',
      'Project Name',
      'Attendance Date',
      'Attendance Status',
      'Marked By',
    ];
    const rows = (data.records || []).map((r: any) =>
      [
        escapeCsv(r.subjectName),
        escapeCsv(r.subjectId),
        escapeCsv(r.projectName),
        escapeCsv(r.attendanceDate),
        escapeCsv(r.status),
        escapeCsv(r.markedByName),
      ].join(','),
    );
    const csv = [headers.join(','), ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="BuildTrack-Attendance-${cleanDate}.csv"`,
    );
    res.send(csv);
  }

  // ─── TASKS & MILESTONES ──────────────────────────────────────────────────────

  @Get('tasks')
  async getTasks() {
    return this.data.loadTasks();
  }

  @UseGuards(JwtAuthGuard)
  @Post('tasks')
  async createTask(@Body() body: any, @Req() req: any) {
    if (req.user?.role === 'CONTRACTOR') {
      throw new ForbiddenException('Contractors cannot assign new tasks.');
    }
    const clientId = String(body.id || '').trim();
    const id = clientId && !/\d{10,}/.test(clientId) ? clientId : await this.data.nextId('tasks', 'tsk');
    const item = { progressPct: 0, ...body, id };

    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        `INSERT INTO tasks (id, title, description, project_id, project_name, assignee_name, status, priority, deadline, dependency, progress_pct)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (id) DO NOTHING`,
        [
          item.id,
          item.title,
          item.description || '',
          item.projectId,
          item.projectName,
          item.assigneeName,
          item.status || 'TODO',
          item.priority || 'MEDIUM',
          item.deadline,
          item.dependency || '',
          item.progressPct || 0,
        ],
      );
    }

    this.data.store.tasks.unshift(item);
    return item;
  }

  @UseGuards(JwtAuthGuard)
  @Patch('tasks/:id')
  async updateTask(
    @Param('id', ParseIdPipe) id: string,
    @Body() body: UpdateTaskStatusDto,
    @Req() req: any,
  ) {
    const pct =
      (body as any).progressPct !== undefined
        ? Number((body as any).progressPct)
        : body.status === 'COMPLETED'
          ? 100
          : body.status === 'REVIEW'
            ? 85
            : body.status === 'IN_PROGRESS'
              ? 50
              : 10;

    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        'UPDATE tasks SET status = $1, progress_pct = $2 WHERE id = $3',
        [body.status, pct, id],
      );
    }

    const idx = this.data.store.tasks.findIndex((t) => t.id === id);
    if (idx !== -1) {
      const prevStatus = this.data.store.tasks[idx].status;
      this.data.store.tasks[idx] = { ...this.data.store.tasks[idx], ...body, progressPct: pct };

      if (body.status === 'COMPLETED' && prevStatus !== 'COMPLETED') {
        const targetId = body.targetManagerId || 'usr-pm-1';
        await this._pushNotification({
          id: await this.data.nextId('notifications', 'notif'),
          title: 'Task Completed ✅',
          message: `${body.updatedByName || req.user?.name || 'Contractor'} marked task "${this.data.store.tasks[idx].title}" as COMPLETED on project "${this.data.store.tasks[idx].projectName || 'your project'}".`,
          type: 'TASK_UPDATE',
          priority: 'MEDIUM',
          recipientId: targetId,
          recipientRole: 'PROJECT_MANAGER',
          fromUserId: req.user?.id || body.updatedById || 'unknown',
          fromUserName: body.updatedByName || req.user?.name || 'Contractor',
          projectId: this.data.store.tasks[idx].projectId,
          projectName: this.data.store.tasks[idx].projectName,
          actionUrl: '/app/tasks',
          read: false,
          createdAt: new Date().toISOString(),
        });
      }

      return this.data.store.tasks[idx];
    }
    return null;
  }

  @Get('milestones')
  async getMilestones() {
    return this.data.loadMilestones();
  }

  // ─── MATERIALS & PURCHASE REQUESTS ──────────────────────────────────────────

  @Get('materials')
  async getMaterials() {
    return this.data.loadMaterials();
  }

  @UseGuards(JwtAuthGuard)
  @Patch('materials/:id/restock')
  async restockMaterial(
    @Param('id', ParseIdPipe) id: string,
    @Body() body: { qty: number },
    @Req() req: any,
  ) {
    if (req.user?.role === 'CONTRACTOR') {
      throw new ForbiddenException('Contractors cannot directly restock site inventory.');
    }
    const qty = Number(body.qty);
    if (!Number.isFinite(qty) || qty <= 0 || qty > 1000000) {
      throw new BadRequestException('Restock quantity must be between 1 and 1,000,000.');
    }
    if (this.data.pool && this.data.dbConnected) {
      const upd = await this.data.pool.query(
        'UPDATE materials SET available_stock = available_stock + $1 WHERE id = $2 RETURNING id',
        [qty, id],
      );
      if (upd.rows.length === 0) {
        throw new NotFoundException(`Material "${id}" not found.`);
      }
    }
    const mat = this.data.store.materials.find((m) => m.id === id);
    if (!mat) {
      throw new NotFoundException(`Material "${id}" not found.`);
    }
    mat.availableStock = Number(mat.availableStock) + qty;
    return mat;
  }

  @Get('purchase-requests')
  @UseGuards(JwtAuthGuard)
  async getPurchaseRequests(@Req() req: any) {
    return this.data.loadPurchaseRequestsForUser({
      id: req.user?.id || req.user?.sub,
      name: req.user?.name,
      role: req.user?.role,
    });
  }

  @Get('purchase-requests/:id')
  @UseGuards(JwtAuthGuard)
  async getPurchaseRequestById(@Param('id', ParseIdPipe) id: string, @Req() req: any) {
    const all = await this.data.loadPurchaseRequests();
    const pr: any = all.find((p: any) => p.id === id);
    if (!pr) {
      throw new NotFoundException(`Purchase request "${id}" not found.`);
    }
    const userId = req.user?.id || req.user?.sub;
    const role = req.user?.role;
    if (role === 'CONTRACTOR') {
      const isOwner =
        pr.requestedById === userId ||
        (!pr.requestedById &&
          req.user?.name &&
          pr.requestedBy?.toLowerCase() === req.user.name.toLowerCase());
      if (!isOwner) {
        throw new ForbiddenException('You can only view your own purchase requests.');
      }
    } else if (role === 'PROJECT_MANAGER') {
      const singlePm = await this.data.isSinglePmMode();
      if (!singlePm) {
        const assignedIds = await this.data.getPmAssignedProjectIds(userId);
        if (
          pr.targetManagerId !== userId &&
          !assignedIds.includes(pr.projectId) &&
          pr.requestedById !== userId
        ) {
          throw new ForbiddenException('This purchase request belongs to another Project Manager.');
        }
      }
    }
    return pr;
  }

  @UseGuards(JwtAuthGuard)
  @Post('purchase-requests')
  async createPurchaseRequest(@Body() body: CreatePurchaseRequestDto, @Req() req: any) {
    const qty = Number(body.quantityNeeded || (body as any).quantity || 0);
    const userId = req.user?.id || req.user?.sub;
    const userName = req.user?.name || body.requestedByName || (body as any).requestedBy || 'Unknown';
    const userRole = req.user?.role || body.requestedByRole || 'CONTRACTOR';

    let targetManagerId = body.targetManagerId || (await this.data.getPrimaryActivePmId());
    if (this.data.pool && this.data.dbConnected && body.projectId) {
      const pRes = await this.data.pool.query(
        `SELECT u.id AS manager_id
         FROM projects p
         JOIN users u ON (
           u.id = p.manager_id
           OR (p.manager_id IS NULL AND LOWER(u.name) = LOWER(p.manager_name))
         )
         WHERE p.id = $1 AND u.role = 'PROJECT_MANAGER' AND u.status = 'ACTIVE'
         LIMIT 1`,
        [body.projectId],
      );
      if (pRes.rows[0]?.manager_id) {
        targetManagerId = pRes.rows[0].manager_id;
      }
    }

    const clientId = String((body as any).id || '').trim();
    const id = clientId && !/\d{10,}/.test(clientId) ? clientId : await this.data.nextId('purchase_requests', 'pr');
    const item: any = {
      ...body,
      id,
      prNumber: (body as any).prNumber || `PR-PK-2026-${Math.floor(100 + Math.random() * 899)}`,
      status: 'PENDING',
      requestedDate: (body as any).requestedDate || new Date().toISOString().slice(0, 10),
      materialId: (body as any).materialId || 'mat-1',
      requestedBy: userName,
      quantity: qty,
      quantityNeeded: qty,
      estimatedCostPKR: Number(body.estimatedCostPKR || 0),
      requestedById: userId,
      requestedByName: userName,
      requestedByRole: userRole,
      targetManagerId,
    };

    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        `INSERT INTO purchase_requests (id, pr_number, material_id, material_name, project_id, project_name, requested_by, requested_by_id, requested_by_role, quantity, quantity_needed, unit, estimated_cost_pkr, status, justification, target_manager_id, requested_date)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
         ON CONFLICT (id) DO NOTHING`,
        [
          item.id,
          item.prNumber,
          item.materialId,
          item.materialName,
          item.projectId,
          item.projectName,
          item.requestedBy,
          item.requestedById || null,
          item.requestedByRole || null,
          qty,
          qty,
          item.unit,
          item.estimatedCostPKR,
          item.status,
          item.justification || '',
          item.targetManagerId,
          item.requestedDate,
        ],
      );
    }

    this.data.store.purchaseRequests.unshift(item);

    if (userRole === 'CONTRACTOR') {
      await this._pushNotification({
        id: await this.data.nextId('notifications', 'notif'),
        title: '📦 Purchase Request — Your Approval Needed',
        message: `${item.requestedBy} (Contractor) is requesting ${qty} ${body.unit} of ${body.materialName} for project "${body.projectName}". Estimated cost: PKR ${Number(body.estimatedCostPKR).toLocaleString('en-PK')}.`,
        type: 'PURCHASE_REQUEST',
        priority: 'HIGH',
        recipientId: targetManagerId,
        recipientRole: 'PROJECT_MANAGER',
        fromUserId: item.requestedById || 'unknown',
        fromUserName: item.requestedBy,
        projectId: body.projectId,
        projectName: body.projectName,
        actionUrl: '/app/purchase-requests',
        read: false,
        createdAt: new Date().toISOString(),
      });
    } else if (userRole === 'PROJECT_MANAGER') {
      await this._pushNotification({
        id: await this.data.nextId('notifications', 'notif'),
        title: '📦 Purchase Request — Admin Approval Needed',
        message: `${item.requestedBy} (Project Manager) submitted purchase request for ${qty} ${body.unit} of ${body.materialName} on "${body.projectName}". PKR ${Number(body.estimatedCostPKR).toLocaleString('en-PK')}.`,
        type: 'PURCHASE_REQUEST',
        priority: 'HIGH',
        recipientId: 'usr-admin-1',
        recipientRole: 'ADMIN',
        fromUserId: userId || 'unknown',
        fromUserName: item.requestedBy,
        projectId: body.projectId,
        projectName: body.projectName,
        actionUrl: '/app/purchase-requests',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    return item;
  }

  @UseGuards(JwtAuthGuard)
  @Patch('purchase-requests/:id')
  async updatePurchaseRequest(
    @Param('id', ParseIdPipe) id: string,
    @Body() body: UpdatePurchaseRequestDto,
    @Req() req: any,
  ) {
    if (req.user?.role === 'CONTRACTOR') {
      throw new ForbiddenException('Contractors cannot approve or reject purchase requests.');
    }

    const allPRs = await this.data.loadPurchaseRequests();
    const existingPr: any = allPRs.find((p: any) => p.id === id);
    if (!existingPr) {
      throw new NotFoundException(`Purchase request "${id}" not found.`);
    }

    if (
      req.user?.role === 'PROJECT_MANAGER' &&
      (existingPr.requestedByRole === 'PROJECT_MANAGER' ||
        existingPr.targetManagerId === 'usr-admin-1')
    ) {
      throw new ForbiddenException(
        'Project Manager purchase requests require Administrator approval.',
      );
    }

    if (req.user?.role === 'PROJECT_MANAGER') {
      const singlePm = await this.data.isSinglePmMode();
      if (!singlePm) {
        const pmId = req.user?.id || req.user?.sub;
        const assignedIds = await this.data.getPmAssignedProjectIds(pmId);
        if (
          existingPr.targetManagerId !== pmId &&
          !assignedIds.includes(existingPr.projectId)
        ) {
          throw new ForbiddenException('You can only process purchase requests for your assigned projects.');
        }
      }
    }

    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        'UPDATE purchase_requests SET status = $1, approver_comment = $2 WHERE id = $3',
        [body.status, body.approverComment || null, id],
      );
    }

    const pr = this.data.store.purchaseRequests.find((p) => p.id === id);
    if (pr) {
      (pr as any).status = body.status;
      if (body.approverComment) (pr as any).approverComment = body.approverComment;

      if ((pr as any).requestedById) {
        const statusLabel = body.status === 'APPROVED' ? '✅ Approved' : '❌ Rejected';
        const priority = body.status === 'APPROVED' ? 'MEDIUM' : 'HIGH';

        await this._pushNotification({
          id: await this.data.nextId('notifications', 'notif'),
          title: `Purchase Request ${statusLabel}`,
          message: `Your purchase request for ${(pr as any).materialName} (${(pr as any).prNumber}) on project "${(pr as any).projectName}" has been ${body.status} by ${req.user?.name || 'Manager'}. ${body.approverComment ? 'Note: ' + body.approverComment : ''}`,
          type: 'PURCHASE_REQUEST',
          priority,
          recipientId: (pr as any).requestedById,
          recipientRole: (pr as any).requestedByRole,
          fromUserId: req.user?.id || 'unknown',
          fromUserName: req.user?.name || 'Manager',
          projectId: (pr as any).projectId,
          projectName: (pr as any).projectName,
          actionUrl: '/app/purchase-requests',
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
    }
    return pr || existingPr;
  }

  // ─── BUDGET & EXPENSES ───────────────────────────────────────────────────────

  @Get('expenses')
  @UseGuards(JwtAuthGuard)
  async getExpenses(@Req() req: any) {
    if (req.user?.role !== 'ADMIN') {
      throw new ForbiddenException('Financial ledger is restricted to Administrator.');
    }
    return this.data.loadExpenses();
  }

  @UseGuards(JwtAuthGuard)
  @Post('expenses')
  async createExpense(@Body() body: any, @Req() req: any) {
    if (req.user?.role !== 'ADMIN') {
      throw new ForbiddenException('Only Administrator can certify IPC expenses.');
    }
    const amount = Number(body.amountPKR);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException('Expense amount must be greater than 0 PKR.');
    }
    const vendor = String(body.vendor || '').trim();
    const description = String(body.description || '').trim();
    if (!vendor || !description) {
      throw new BadRequestException('Vendor name and expense description are required.');
    }
    const clientId = String(body.id || '').trim();
    const id = clientId && !/\d{10,}/.test(clientId) ? clientId : await this.data.nextId('expenses', 'exp');
    const item = {
      ...body,
      id,
      amountPKR: amount,
      date: body.date || new Date().toISOString().slice(0, 10),
      vendor,
      description,
    };

    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        `INSERT INTO expenses (id, project_id, project_name, category, vendor, description, amount_pkr, date, ipc_ref)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (id) DO NOTHING`,
        [
          item.id,
          item.projectId,
          item.projectName,
          item.category,
          item.vendor,
          item.description,
          amount,
          item.date,
          item.ipcRef || '',
        ],
      );
      await this.data.pool.query(
        'UPDATE projects SET spent_pkr = spent_pkr + $1 WHERE id = $2',
        [amount, item.projectId],
      );
    }

    this.data.store.expenses.unshift(item);

    const proj = this.data.store.projects.find((p) => p.id === body.projectId);
    if (proj) {
      (proj as any).spentPKR = Number((proj as any).spentPKR || 0) + amount;
      const pct = ((proj as any).spentPKR / Number((proj as any).budgetPKR || 1)) * 100;
      if (pct > 80) {
        await this._pushNotification({
          id: await this.data.nextId('notifications', 'notif'),
          title: `⚠️ Budget Alert — ${(proj as any).name}`,
          message: `Project "${(proj as any).name}" has used ${pct.toFixed(0)}% of its PKR budget. Total spent: PKR ${((proj as any).spentPKR).toLocaleString('en-PK')} of PKR ${((proj as any).budgetPKR).toLocaleString('en-PK')} allocated.`,
          type: 'ALERT',
          priority: pct > 95 ? 'CRITICAL' : 'HIGH',
          recipientId: 'usr-admin-1',
          recipientRole: 'ADMIN',
          fromUserId: 'system',
          fromUserName: 'BuildTrack System',
          projectId: proj.id,
          projectName: (proj as any).name,
          actionUrl: '/app/budget',
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
    }

    return item;
  }

  // ─── PROGRESS REPORTS & DOCUMENTS ───────────────────────────────────────────

  @Get('progress-reports')
  async getProgressReports() {
    return this.data.loadProgressReports();
  }

  @UseGuards(JwtAuthGuard)
  @Post('progress-reports')
  async createProgressReport(@Body() body: CreateProgressReportDto, @Req() req: any) {
    const pct = Number(body.completionPct || 0);
    const clientId = String((body as any).id || '').trim();
    const id = clientId && !/\d{10,}/.test(clientId) ? clientId : await this.data.nextId('progress_reports', 'rep');
    const item: any = {
      submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' PKT',
      imageUrl: body.imageUrl || '/images/team-site-engineers.jpg',
      submittedBy: req.user?.name || body.submittedByName || (body as any).submittedBy || 'Unknown',
      role: req.user?.role || body.submittedByRole || (body as any).role || 'CONTRACTOR',
      attachment: (body as any).attachment || '',
      ...body,
      id,
      completionPct: pct,
      submittedById: req.user?.id || body.submittedById,
      submittedByName: req.user?.name || body.submittedByName,
      submittedByRole: req.user?.role || body.submittedByRole,
    };

    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        `INSERT INTO progress_reports (id, project_id, project_name, submitted_by, submitted_by_id, submitted_by_role, role, completion_pct, description, image_url, attachment, submitted_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
         ON CONFLICT (id) DO NOTHING`,
        [
          item.id,
          item.projectId,
          item.projectName,
          item.submittedBy,
          item.submittedById || null,
          item.submittedByRole || item.role,
          item.role,
          pct,
          item.description,
          item.imageUrl,
          item.attachment,
          item.submittedAt,
        ],
      );
      await this.data.pool.query(
        'UPDATE projects SET actual_progress = $1 WHERE id = $2',
        [pct, item.projectId],
      );
    }

    this.data.store.progressReports.unshift(item);

    const proj = this.data.store.projects.find((p) => p.id === body.projectId);
    if (proj) {
      (proj as any).actualProgress = pct;
    }

    const userRole = req.user?.role || body.submittedByRole || '';
    const targetId =
      userRole === 'CONTRACTOR'
        ? body.targetManagerId || (await this.data.getPrimaryActivePmId())
        : 'usr-admin-1';
    const targetRole = userRole === 'CONTRACTOR' ? 'PROJECT_MANAGER' : 'ADMIN';

    await this._pushNotification({
      id: await this.data.nextId('notifications', 'notif'),
      title: '📊 Progress Report Submitted',
      message: `${item.submittedBy} submitted a progress report for "${body.projectName}". Completion: ${pct}%. ${body.description.substring(0, 100)}${body.description.length > 100 ? '...' : ''}`,
      type: 'PROGRESS_REPORT',
      priority: 'MEDIUM',
      recipientId: targetId,
      recipientRole: targetRole,
      fromUserId: item.submittedById || 'unknown',
      fromUserName: item.submittedBy,
      projectId: body.projectId,
      projectName: body.projectName,
      actionUrl: '/app/progress-reports',
      read: false,
      createdAt: new Date().toISOString(),
    });

    return item;
  }

  @Get('documents')
  async getDocuments() {
    return this.data.loadDocuments();
  }

  @UseGuards(JwtAuthGuard)
  @Post('documents')
  async createDocument(@Body() body: any, @Req() req: any) {
    const title = String(body.title || '').trim();
    if (title.length < 3) {
      throw new BadRequestException('Document title must be at least 3 characters.');
    }
    const clientId = String(body.id || '').trim();
    const id = clientId && !/\d{10,}/.test(clientId) ? clientId : await this.data.nextId('documents', 'doc');
    const item = {
      id,
      title,
      category: String(body.category || 'BOQ & CONTRACTS').trim(),
      fileType: String(body.fileType || 'PDF').trim().toUpperCase(),
      fileSize: String(body.fileSize || '1.2 MB').trim(),
      projectId: String(body.projectId || 'prj-1').trim(),
      projectName: String(body.projectName || 'Margalla Crest Business Tower').trim(),
      uploadedBy: req.user?.name || String(body.uploadedBy || 'BuildTrack User'),
      uploadedAt: new Date().toISOString().slice(0, 10),
      previewUrl: String(body.previewUrl || '/images/hero-site.jpg').trim(),
    };

    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        `INSERT INTO documents (id, title, category, file_type, file_size, project_id, project_name, uploaded_by, uploaded_at, preview_url, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW())
         ON CONFLICT (id) DO NOTHING`,
        [
          item.id,
          item.title,
          item.category,
          item.fileType,
          item.fileSize,
          item.projectId,
          item.projectName,
          item.uploadedBy,
          item.uploadedAt,
          item.previewUrl,
        ],
      );
    }

    this.data.store.documents.unshift(item);
    return item;
  }

  // ─── NOTIFICATIONS API ───────────────────────────────────────────────────────

  @UseGuards(JwtAuthGuard)
  @Get('notifications')
  async getNotifications(@Req() req: any) {
    const all = await this.data.loadNotifications();
    const userId = req.user?.id || req.user?.sub;
    const userRole = req.user?.role;

    return all
      .filter((n) => n.recipientId === userId || n.recipientRole === userRole)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  @UseGuards(JwtAuthGuard)
  @Get('notifications/unread-count')
  async getUnreadCount(@Req() req: any) {
    const all = await this.data.loadNotifications();
    const userId = req.user?.id || req.user?.sub;
    const userRole = req.user?.role;
    const count = all.filter(
      (n) => !n.read && (n.recipientId === userId || n.recipientRole === userRole),
    ).length;
    return { count };
  }

  @UseGuards(JwtAuthGuard)
  @Patch('notifications/:id/read')
  async markNotificationRead(
    @Param('id', ParseIdPipe) id: string,
    @Body() body: MarkReadDto,
  ) {
    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query('UPDATE notifications SET read = $1 WHERE id = $2', [
        body.read,
        id,
      ]);
    }
    const notif = this.data.notifications.find((n) => n.id === id);
    if (notif) notif.read = body.read;
    return notif;
  }

  @UseGuards(JwtAuthGuard)
  @Patch('notifications/mark-all-read')
  async markAllRead(@Req() req: any) {
    const userId = req.user?.id || req.user?.sub;
    const userRole = req.user?.role;
    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        'UPDATE notifications SET read = TRUE WHERE recipient_id = $1 OR recipient_role = $2',
        [userId, userRole],
      );
    }
    this.data.notifications
      .filter((n) => n.recipientId === userId || n.recipientRole === userRole)
      .forEach((n) => (n.read = true));
    return { success: true };
  }

  @UseGuards(JwtAuthGuard)
  @Post('notifications')
  async createNotification(@Body() body: CreateNotificationDto, @Req() req: any) {
    const notif: Notification = {
      id: await this.data.nextId('notifications', 'notif'),
      read: false,
      createdAt: new Date().toISOString(),
      fromUserId: req.user?.id || body.fromUserId || 'unknown',
      fromUserName: req.user?.name || body.fromUserName || 'Unknown',
      priority: body.priority || 'MEDIUM',
      ...body,
    };
    await this._pushNotification(notif);
    return notif;
  }

  @UseGuards(JwtAuthGuard)
  @Delete('notifications/:id')
  async deleteNotification(@Param('id', ParseIdPipe) id: string) {
    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query('DELETE FROM notifications WHERE id = $1', [id]);
    }
    const idx = this.data.notifications.findIndex((n) => n.id === id);
    if (idx !== -1) {
      this.data.notifications.splice(idx, 1);
    }
    return { success: true };
  }

  // ─── AI RISK & ANALYTICS ─────────────────────────────────────────────────────

  @Get('risk-alerts')
  async getRiskAlerts() {
    return this.data.loadRiskAlerts();
  }

  @Get('risk-alerts/model-info')
  getRiskModelInfo() {
    return this.data.getRiskModelInfo();
  }

  @Get('analytics/overview')
  async getAnalyticsOverview() {
    const projects = await this.data.loadProjects();
    const contractors = await this.data.loadContractors();
    const employees = await this.data.loadEmployees();
    const totalBudgetPKR = projects.reduce((sum, p) => sum + Number((p as any).budgetPKR || 0), 0);
    const totalSpentPKR = projects.reduce((sum, p) => sum + Number((p as any).spentPKR || 0), 0);
    return {
      kpis: {
        totalProjects: projects.length,
        activeProjects: projects.filter((p) => (p as any).status === 'IN_PROGRESS').length,
        completedProjects: projects.filter((p) => (p as any).status === 'COMPLETED').length,
        delayedProjects: projects.filter((p) => (p as any).status === 'DELAYED').length,
        contractors: contractors.length,
        employees: employees.length,
        totalBudgetPKR,
        totalSpentPKR,
      },
      monthlyFinancials: this.data.getMonthlyFinancials(),
    };
  }

  // ─── USERS (Admin) ───────────────────────────────────────────────────────────

  @UseGuards(JwtAuthGuard)
  @Get('users')
  async getUsers(@Req() req: any) {
    if (req.user?.role !== 'ADMIN') {
      throw new ForbiddenException('Only Administrator can access user directory.');
    }
    const list = await this.data.loadUsers();
    return list.map(({ passwordHash, ...u }: any) => u);
  }

  @UseGuards(JwtAuthGuard)
  @Post('users')
  async createUser(@Body() body: any, @Req() req: any) {
    if (req.user?.role !== 'ADMIN') {
      throw new ForbiddenException('Only Admin can provision users directly.');
    }
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    if (name.length < 3 || !isValidEmail(email)) {
      throw new BadRequestException('Valid full name (min 3 chars) and email are required.');
    }
    if (!isValidPhone(phone)) {
      throw new BadRequestException('Enter a valid Pakistani phone number (e.g. +92-300-1234567 or 03001234567).');
    }
    if (body.role === 'ADMIN') {
      throw new ForbiddenException('Additional Admin accounts cannot be created.');
    }
    if (this.data.pool && this.data.dbConnected) {
      const existing = await this.data.pool.query(
        'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
        [email],
      );
      if (existing.rows.length > 0) {
        throw new BadRequestException('A user with this email already exists.');
      }
    } else if (this.data.store.users.some((u: any) => u.email.toLowerCase() === email)) {
      throw new BadRequestException('A user with this email already exists.');
    }
    const hash = await bcrypt.hash(body.password || 'BuildTrack@2026', 10);
    const clientId = String(body.id || '').trim();
    const id = clientId && !/\d{10,}/.test(clientId) ? clientId : await this.data.nextId('users', 'usr');
    const newUser = {
      id,
      name,
      email,
      passwordHash: hash,
      role: body.role || 'PROJECT_MANAGER',
      phone: String(body.phone || '+92-300-0000000').trim(),
      designation: String(body.designation || 'Project Member').trim(),
      city: String(body.city || 'Islamabad').trim(),
      status: 'ACTIVE',
    };

    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        `INSERT INTO users (id, name, email, password_hash, role, phone, designation, city, status, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'ACTIVE',NOW())
         ON CONFLICT (email) DO NOTHING`,
        [
          newUser.id,
          newUser.name,
          newUser.email,
          newUser.passwordHash,
          newUser.role,
          newUser.phone,
          newUser.designation,
          newUser.city,
        ],
      );
    }

    this.data.store.users.unshift(newUser);
    const { passwordHash, ...sanitized } = newUser;
    return sanitized;
  }

  @UseGuards(JwtAuthGuard)
  @Patch('users/profile/avatar')
  async updateMyAvatar(@Body() body: { avatarUrl?: string }, @Req() req: any) {
    const userId = req.user?.id || req.user?.sub;
    if (!userId) {
      throw new ForbiddenException('Authentication required.');
    }
    const avatarUrl = String(body.avatarUrl || '').trim();
    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        'UPDATE users SET avatar_url = $1 WHERE id = $2',
        [avatarUrl || null, userId],
      );
    }
    const usr = this.data.store.users.find((u: any) => u.id === userId);
    if (usr) (usr as any).avatarUrl = avatarUrl || undefined;
    return { success: true, id: userId, avatarUrl };
  }

  @UseGuards(JwtAuthGuard)
  @Patch('users/:id/status')
  async updateUserStatus(
    @Param('id', ParseIdPipe) id: string,
    @Body() body: { status: 'ACTIVE' | 'INACTIVE' },
    @Req() req: any,
  ) {
    if (req.user?.role !== 'ADMIN') {
      throw new ForbiddenException('Only Administrator can activate or deactivate user accounts.');
    }
    if (!['ACTIVE', 'INACTIVE'].includes(body.status)) {
      throw new BadRequestException('Status must be ACTIVE or INACTIVE.');
    }
    if (id === (req.user?.id || req.user?.sub) && body.status === 'INACTIVE') {
      throw new BadRequestException('Administrator cannot deactivate their own account.');
    }

    if (this.data.pool && this.data.dbConnected) {
      const upd = await this.data.pool.query(
        'UPDATE users SET status = $1 WHERE id = $2 RETURNING id, name, email, role, status',
        [body.status, id],
      );
      if (upd.rows.length === 0) {
        throw new NotFoundException(`User "${id}" not found.`);
      }
    }
    const usr = this.data.store.users.find((u: any) => u.id === id);
    if (usr) (usr as any).status = body.status;
    return { success: true, id, status: body.status };
  }

  // ─── CONTACT FORM (Public) ───────────────────────────────────────────────────

  @Post('contact')
  async submitContact(@Body() body: ContactMessageDto) {
    const cleanName = body.name.trim();
    const cleanEmail = body.email.trim().toLowerCase();
    const cleanPhone = (body.phone || '').trim();
    const cleanSubject = body.subject.trim();
    const cleanMessage = body.message.trim();

    if (cleanName.length < 3 || !/[a-zA-Z]{2,}/.test(cleanName)) {
      throw new BadRequestException('Please enter a valid full name (at least 3 characters with letters).');
    }
    if (!isValidEmail(cleanEmail)) {
      throw new BadRequestException('Please enter a valid email address.');
    }
    if (!isValidPhone(cleanPhone)) {
      throw new BadRequestException('Please enter a valid Pakistani phone number (e.g. +92-300-1234567 or 03001234567).');
    }
    if (cleanSubject.length < 3 || cleanMessage.length < 10) {
      throw new BadRequestException('Subject (min 3 chars) and message (min 10 chars) are required.');
    }

    const msg = {
      id: await this.data.nextId('contact_messages', 'msg'),
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      subject: cleanSubject,
      message: cleanMessage,
      createdAt: new Date().toISOString(),
    };

    if (this.data.pool && this.data.dbConnected) {
      await this.data.pool.query(
        `INSERT INTO contact_messages (id, name, email, phone, subject, message, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,NOW())`,
        [msg.id, msg.name, msg.email, msg.phone || '', msg.subject, msg.message],
      );
    }

    (this.data.store as any).contactMessages.push(msg);

    await this._pushNotification({
      id: await this.data.nextId('notifications', 'notif'),
      title: '📧 New Website Inquiry',
      message: `${body.name} (${body.email}) submitted a contact form. Subject: "${body.subject}". Message: "${body.message.substring(0, 100)}..."`,
      type: 'SYSTEM',
      priority: 'LOW',
      recipientId: 'usr-admin-1',
      recipientRole: 'ADMIN',
      fromUserId: 'public',
      fromUserName: body.name,
      actionUrl: '/app/dashboard',
      read: false,
      createdAt: new Date().toISOString(),
    });

    return {
      success: true,
      message: 'Thank you! Your inquiry has been received by BuildTrack Pakistan.',
      data: msg,
    };
  }

  // ─── PRIVATE HELPER ──────────────────────────────────────────────────────────

  private async _pushNotification(notif: Notification) {
    await this.data.insertNotification(notif);
  }
}
