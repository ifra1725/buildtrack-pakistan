/**
 * ============================================================
 * AppContext — Global State Management for BuildTrack Pakistan
 * LAB 13: React Context API + useEffect + useState + custom hooks
 * LAB 14: Redux-style pattern (see comments below)
 * LAB 15: Frontend ↔ Backend REST API communication
 * Air University, Islamabad — Full-Stack Development Course
 * ============================================================
 */

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, X, XCircle } from 'lucide-react';
import {
  AttendanceMarkStatus,
  AttendanceRecord,
  AttendanceRosterItem,
  Contractor,
  DocumentItem,
  Employee,
  Expense,
  Material,
  Milestone,
  ProgressReport,
  Project,
  PurchaseRequest,
  RiskAlert,
  Role,
  Task,
  TaskStatus,
  User,
} from '../types';
import {
  INITIAL_CONTRACTORS,
  INITIAL_DOCUMENTS,
  INITIAL_EMPLOYEES,
  INITIAL_EXPENSES,
  INITIAL_MATERIALS,
  INITIAL_MILESTONES,
  INITIAL_PROGRESS_REPORTS,
  INITIAL_PROJECTS,
  INITIAL_PURCHASE_REQUESTS,
  INITIAL_RISK_ALERTS,
  INITIAL_TASKS,
  INITIAL_USERS,
} from '../data/mockData';

// ─── TYPES ──────────────────────────────────────────────────────────────────

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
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

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

// ─── CONTEXT INTERFACE ───────────────────────────────────────────────────────

interface AppContextValue {
  user: User | null;
  token: string | null;
  apiOnline: boolean;
  dataLoading: boolean;
  refreshAllData: () => Promise<void>;
  showToast: (type: ToastType, title: string, message?: string) => void;

  login: (email: string, password: string, role?: Role) => Promise<{ ok: boolean; error?: string }>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: Role;
    phone?: string;
    city?: string;
    designation?: string;
    companyName?: string;
    pecLicense?: string;
  }) => Promise<{ ok: boolean; error?: string; message?: string }>;
  logout: () => void;

  projects: Project[];
  addProject: (p: Omit<Project, 'id'>) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;

  contractors: Contractor[];
  addContractor: (
    c: Omit<Contractor, 'id' | 'status' | 'activeProjects' | 'rating' | 'onTimeRate'> & {
      activeProjects?: number;
      rating?: number;
      onTimeRate?: number;
    },
  ) => void;

  employees: Employee[];
  addEmployee: (e: Omit<Employee, 'id' | 'attendance'>) => void;
  toggleAttendance: (id: string, attendance: Employee['attendance']) => void;

  tasks: Task[];
  addTask: (t: Omit<Task, 'id' | 'progressPct'>) => void;
  updateTaskStatus: (id: string, status: TaskStatus, projectManagerId?: string) => void;

  milestones: Milestone[];
  materials: Material[];
  restockMaterial: (id: string, qty: number) => void;

  purchaseRequests: PurchaseRequest[];
  addPurchaseRequest: (
    pr: Omit<PurchaseRequest, 'id' | 'prNumber' | 'status' | 'requestedDate'> & {
      targetManagerId?: string;
      justification?: string;
    },
  ) => void;
  updatePurchaseStatus: (id: string, status: 'APPROVED' | 'REJECTED', comment?: string) => void;

  expenses: Expense[];
  addExpense: (exp: Omit<Expense, 'id'>) => void;

  progressReports: ProgressReport[];
  addProgressReport: (
    rep: Omit<ProgressReport, 'id' | 'submittedAt'> & { targetManagerId?: string },
  ) => void;

  documents: DocumentItem[];
  addDocument: (doc: Omit<DocumentItem, 'id' | 'uploadedAt'>) => Promise<DocumentItem | null>;
  uploadFile: (
    file: File,
  ) => Promise<{ url: string; fileName: string; fileType: string; fileSize: string } | null>;
  updateUserAvatar: (avatarUrl: string) => Promise<boolean>;
  riskAlerts: RiskAlert[];
  refreshRiskAlerts: () => Promise<void>;
  users: User[];
  addUser: (u: Omit<User, 'id' | 'status'>) => void;
  toggleUserStatus: (id: string, status: 'ACTIVE' | 'INACTIVE') => Promise<boolean>;
  assignContractorManager: (id: string, managerId: string, projectId?: string) => Promise<boolean>;

  fetchAttendanceForDate: (
    date: string,
    projectId?: string,
  ) => Promise<{ attendanceDate: string; records: AttendanceRecord[]; roster: AttendanceRosterItem[] }>;
  fetchAttendanceHistory: (params?: {
    projectId?: string;
    from?: string;
    to?: string;
    limit?: number;
  }) => Promise<AttendanceRecord[]>;
  saveAttendanceBulk: (
    attendanceDate: string,
    records: Array<{
      subjectId: string;
      subjectType: 'EMPLOYEE' | 'CONTRACTOR';
      subjectName: string;
      projectId: string;
      projectName: string;
      status: AttendanceMarkStatus;
      remarks?: string;
    }>,
  ) => Promise<{ ok: boolean; savedCount?: number; message?: string }>;
  downloadAttendanceCsv: (date: string, projectId?: string) => Promise<boolean>;

  notifications: AppNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  dismissNotification: (id: string) => void;
  pushLocalNotification: (n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_USER_KEY = 'buildtrack_pk_user';
const STORAGE_TOKEN_KEY = 'buildtrack_pk_token';

// ─── PROVIDER ────────────────────────────────────────────────────────────────

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(STORAGE_TOKEN_KEY));
  const [apiOnline, setApiOnline] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [contractors, setContractors] = useState<Contractor[]>(INITIAL_CONTRACTORS);
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [milestones, setMilestones] = useState<Milestone[]>(INITIAL_MILESTONES);
  const [materials, setMaterials] = useState<Material[]>(INITIAL_MATERIALS);
  const [purchaseRequests, setPurchaseRequests] = useState<PurchaseRequest[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [progressReports, setProgressReports] = useState<ProgressReport[]>(INITIAL_PROGRESS_REPORTS);
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [riskAlerts, setRiskAlerts] = useState<RiskAlert[]>(INITIAL_RISK_ALERTS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const notifPollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // ─── TOAST HELPERS ───────────────────────────────────────────────────────

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastType, title: string, message?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    [],
  );

  // ─── AUTH HELPERS ────────────────────────────────────────────────────────

  const persistAuth = (nextUser: User, nextToken: string) => {
    setUser(nextUser);
    setToken(nextToken);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser));
    localStorage.setItem(STORAGE_TOKEN_KEY, nextToken);
  };

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setPurchaseRequests([]);
    setExpenses([]);
    setUsers([]);
    setNotifications([]);
    if (notifPollRef.current) clearInterval(notifPollRef.current);
    localStorage.removeItem(STORAGE_USER_KEY);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
  }, []);

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  const handleApiError = useCallback(
    async (res: Response, fallbackTitle: string) => {
      if (res.status === 401) {
        showToast('warning', 'Session Expired', 'Please sign in again to continue.');
        logout();
        return;
      }
      try {
        const body = await res.json();
        const msg = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
        showToast('error', fallbackTitle, msg || `Error (${res.status})`);
      } catch {
        showToast('error', fallbackTitle, `Server returned status ${res.status}`);
      }
    },
    [logout, showToast],
  );

  // ─── DATA FETCHING ───────────────────────────────────────────────────────

  const fetchNotifications = useCallback(async () => {
    const savedToken = localStorage.getItem(STORAGE_TOKEN_KEY);
    const savedUser = localStorage.getItem(STORAGE_USER_KEY);
    if (!savedToken || !savedUser) return;

    try {
      const res = await fetch('/api/notifications', {
        headers: { Authorization: `Bearer ${savedToken}` },
      });
      if (res.status === 401) {
        showToast('warning', 'Session Expired', 'Please sign in again.');
        logout();
        return;
      }
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setNotifications(data as AppNotification[]);
        }
      }
    } catch {
      // keep existing notifications on transient error
    }
  }, [logout, showToast]);

  const refreshAllData = useCallback(async () => {
    setDataLoading(true);
    try {
      const healthRes = await fetch('/api/health');
      if (!healthRes.ok) throw new Error('API offline');
      setApiOnline(true);

      const [p, c, e, t, m, mat, rep, doc, rsk] = await Promise.all([
        fetch('/api/projects').then((r) => r.json()),
        fetch('/api/contractors').then((r) => r.json()),
        fetch('/api/employees').then((r) => r.json()),
        fetch('/api/tasks').then((r) => r.json()),
        fetch('/api/milestones').then((r) => r.json()),
        fetch('/api/materials').then((r) => r.json()),
        fetch('/api/progress-reports').then((r) => r.json()),
        fetch('/api/documents').then((r) => r.json()),
        fetch('/api/risk-alerts').then((r) => r.json()),
      ]);
      if (Array.isArray(p)) setProjects(p);
      if (Array.isArray(c)) setContractors(c);
      if (Array.isArray(e)) setEmployees(e);
      if (Array.isArray(t)) setTasks(t);
      if (Array.isArray(m)) setMilestones(m);
      if (Array.isArray(mat)) setMaterials(mat);
      if (Array.isArray(rep)) setProgressReports(rep);
      if (Array.isArray(doc)) setDocuments(doc);
      if (Array.isArray(rsk)) setRiskAlerts(rsk);

      const activeToken = localStorage.getItem(STORAGE_TOKEN_KEY);
      const savedUserRaw = localStorage.getItem(STORAGE_USER_KEY);
      const savedUser = savedUserRaw ? JSON.parse(savedUserRaw) : null;
      if (activeToken && savedUser) {
        const [prs, exps, usrs] = await Promise.all([
          fetch('/api/purchase-requests', { headers: { Authorization: `Bearer ${activeToken}` } }).then((r) => (r.ok ? r.json() : null)),
          savedUser.role === 'ADMIN'
            ? fetch('/api/expenses', { headers: { Authorization: `Bearer ${activeToken}` } }).then((r) => (r.ok ? r.json() : null))
            : Promise.resolve(null),
          savedUser.role === 'ADMIN'
            ? fetch('/api/users', { headers: { Authorization: `Bearer ${activeToken}` } }).then((r) => (r.ok ? r.json() : null))
            : Promise.resolve(null),
        ]);
        if (Array.isArray(prs)) setPurchaseRequests(prs);
        if (Array.isArray(exps)) setExpenses(exps);
        if (Array.isArray(usrs)) setUsers(usrs);
        await fetchNotifications();
      }
    } catch {
      setApiOnline(false);
    } finally {
      setDataLoading(false);
    }
  }, [fetchNotifications]);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  const refreshRiskAlerts = useCallback(async () => {
    try {
      const res = await fetch('/api/risk-alerts');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setRiskAlerts(data);
      }
    } catch {
      // Offline fallback keeps current riskAlerts
    }
  }, []);

  useEffect(() => {
    if (user && token) {
      fetchNotifications();
      Promise.all([
        fetch('/api/purchase-requests', { headers: { Authorization: `Bearer ${token}` } }).then((r) => (r.ok ? r.json() : null)),
        user.role === 'ADMIN'
          ? fetch('/api/expenses', { headers: { Authorization: `Bearer ${token}` } }).then((r) => (r.ok ? r.json() : null))
          : Promise.resolve(null),
        user.role === 'ADMIN'
          ? fetch('/api/users', { headers: { Authorization: `Bearer ${token}` } }).then((r) => (r.ok ? r.json() : null))
          : Promise.resolve(null),
      ])
        .then(([prs, exps, usrs]) => {
          if (Array.isArray(prs)) setPurchaseRequests(prs);
          if (Array.isArray(exps)) setExpenses(exps);
          if (Array.isArray(usrs)) setUsers(usrs);
        })
        .catch(() => {});

      notifPollRef.current = setInterval(fetchNotifications, 30000);
    }
    return () => {
      if (notifPollRef.current) clearInterval(notifPollRef.current);
    };
  }, [user, token, apiOnline, fetchNotifications]);

  // ─── AUTH ACTIONS ────────────────────────────────────────────────────────

  const login = async (email: string, password: string, role?: Role) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.message || 'Invalid email or password' };
      }
      setApiOnline(true);
      setPurchaseRequests([]);
      persistAuth(data.user, data.accessToken);
      showToast('success', 'Welcome back!', `Signed in as ${data.user.name}`);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Backend API (port 3001) reachable nahi hai. Terminal mein backend start karein: node dist/main.js',
      };
    }
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    role: Role;
    phone?: string;
    city?: string;
    designation?: string;
    companyName?: string;
    pecLicense?: string;
  }) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          ...payload,
          name: payload.name.trim(),
          email: payload.email.trim(),
          companyName: payload.companyName?.trim(),
          pecLicense: payload.pecLicense?.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
        return { ok: false, error: msg || 'Registration failed' };
      }
      setApiOnline(true);
      showToast('success', 'Request Submitted', 'Awaiting Admin approval.');
      return {
        ok: true,
        message: data.message || 'Registration request submitted! Please wait for Admin approval.',
      };
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        return {
          ok: false,
          error: 'Backend server (port 3001) respond nahi kar raha (timeout). Terminal mein backend ko dubara start karein.',
        };
      }
      return { ok: false, error: 'Could not connect to backend server (port 3001)' };
    } finally {
      clearTimeout(timer);
    }
  };

  // ─── PROJECT ACTIONS ─────────────────────────────────────────────────────

  const addProject = (p: Omit<Project, 'id'>) => {
    const newProj: Project = { ...p, id: `prj-${Date.now()}` };
    if (!token) {
      showToast('error', 'Authentication Required', 'Please login to create a project.');
      return;
    }
    fetch('/api/projects', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(p),
    })
      .then(async (res) => {
        if (!res.ok) return handleApiError(res, 'Could not create project');
        const saved = await res.json();
        setProjects((prev) => [saved || newProj, ...prev]);
        showToast('success', 'Project Created', `"${newProj.name}" saved to PostgreSQL.`);
        refreshRiskAlerts();
      })
      .catch(() => showToast('error', 'Network Error', 'Failed to save project.'));
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    if (token) {
      fetch(`/api/projects/${id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify(updates),
      })
        .then((res) => {
          if (!res.ok) return handleApiError(res, 'Could not update project');
          showToast('success', 'Project Updated');
          refreshRiskAlerts();
        })
        .catch(() => showToast('error', 'Network Error', 'Failed to update project.'));
    }
  };

  // ─── CONTRACTOR, EMPLOYEE, TASK ACTIONS ──────────────────────────────────

  const addContractor = (
    c: Omit<Contractor, 'id' | 'status' | 'activeProjects' | 'rating' | 'onTimeRate'> & {
      activeProjects?: number;
      rating?: number;
      onTimeRate?: number;
    },
  ) => {
    const item: Contractor = {
      ...c,
      id: `con-${Date.now()}`,
      activeProjects: c.activeProjects ?? 1,
      rating: c.rating ?? 4.7,
      onTimeRate: c.onTimeRate ?? 92,
      status: 'ACTIVE',
    };
    if (!token) return;
    const { id: _id, ...payload } = item;
    fetch('/api/contractors', { method: 'POST', headers: authHeaders(), body: JSON.stringify(payload) })
      .then(async (res) => {
        if (!res.ok) return handleApiError(res, 'Contractor Registration Failed');
        const saved = await res.json();
        setContractors((prev) => [saved || item, ...prev]);
        showToast('success', 'Contractor Registered', item.companyName);
      })
      .catch(() => showToast('error', 'Network Error', 'Failed to save contractor.'));
  };

  const addEmployee = (e: Omit<Employee, 'id' | 'attendance'>) => {
    const item: Employee = { ...e, id: `emp-${Date.now()}`, attendance: 'PRESENT' };
    if (!token) return;
    const { id: _id, ...payload } = item;
    fetch('/api/employees', { method: 'POST', headers: authHeaders(), body: JSON.stringify(payload) })
      .then(async (res) => {
        if (!res.ok) return handleApiError(res, 'Could not add employee');
        const saved = await res.json();
        setEmployees((prev) => [saved || item, ...prev]);
        showToast('success', 'Employee Assigned', item.name);
      })
      .catch(() => showToast('error', 'Network Error', 'Failed to save employee.'));
  };

  const toggleAttendance = (id: string, attendance: Employee['attendance']) => {
    const prevList = employees;
    setEmployees((prev) => prev.map((emp) => (emp.id === id ? { ...emp, attendance } : emp)));
    if (token) {
      fetch(`/api/employees/${id}/attendance`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ attendance }),
      })
        .then((res) => {
          if (!res.ok) {
            setEmployees(prevList);
            return handleApiError(res, 'Attendance Update Failed');
          }
          showToast('info', 'Attendance Updated', `Marked ${attendance.replace('_', ' ')}`);
        })
        .catch(() => {
          setEmployees(prevList);
          showToast('error', 'Network Error', 'Failed to update attendance.');
        });
    }
  };

  const addTask = (t: Omit<Task, 'id' | 'progressPct'>) => {
    const item: Task = {
      ...t,
      id: `tsk-${Date.now()}`,
      progressPct:
        t.status === 'COMPLETED' ? 100 : t.status === 'REVIEW' ? 85 : t.status === 'IN_PROGRESS' ? 45 : 0,
    };
    if (!token) return;
    const { id: _id, ...payload } = item;
    fetch('/api/tasks', { method: 'POST', headers: authHeaders(), body: JSON.stringify(payload) })
      .then(async (res) => {
        if (!res.ok) return handleApiError(res, 'Could not assign task');
        const saved = await res.json();
        setTasks((prev) => [saved || item, ...prev]);
        showToast('success', 'Task Assigned', item.title);
        refreshRiskAlerts();
      })
      .catch(() => showToast('error', 'Network Error', 'Failed to create task.'));
  };

  const updateTaskStatus = (id: string, status: TaskStatus, projectManagerId?: string) => {
    const pct = status === 'COMPLETED' ? 100 : status === 'REVIEW' ? 85 : status === 'IN_PROGRESS' ? 50 : 10;
    const task = tasks.find((t) => t.id === id);
    const prevTasks = tasks;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status, progressPct: pct } : t)));

    if (user?.role === 'CONTRACTOR' && status === 'COMPLETED' && task) {
      pushLocalNotification({
        title: '✅ Task Marked Complete',
        message: `You marked "${task.title}" as COMPLETED. Project Manager has been notified.`,
        type: 'TASK_UPDATE',
        priority: 'LOW',
        recipientId: user.id,
        fromUserName: 'You',
        projectId: task.projectId,
        projectName: (task as any).projectName,
        actionUrl: '/app/tasks',
      });
    }

    if (token) {
      fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({
          status,
          progressPct: pct,
          updatedByName: user?.name,
          updatedById: user?.id,
          targetManagerId: projectManagerId,
        }),
      })
        .then((res) => {
          if (!res.ok) {
            setTasks(prevTasks);
            return handleApiError(res, 'Task Status Update Failed');
          }
          showToast('success', 'Task Updated', `Moved to ${status.replace('_', ' ')}`);
          refreshRiskAlerts();
        })
        .catch(() => {
          setTasks(prevTasks);
          showToast('error', 'Network Error', 'Could not update task.');
        });
    }
  };

  // ─── MATERIALS & PURCHASE REQUESTS ─────────────────────────────────────────

  const restockMaterial = (id: string, qty: number) => {
    if (!Number.isFinite(qty) || qty <= 0) {
      showToast('error', 'Invalid Quantity', 'Restock quantity must be greater than 0.');
      return;
    }
    const prevMaterials = materials;
    setMaterials((prev) =>
      prev.map((m) => (m.id === id ? { ...m, availableStock: Number(m.availableStock) + qty } : m)),
    );
    if (token) {
      fetch(`/api/materials/${id}/restock`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ qty }),
      })
        .then((res) => {
          if (!res.ok) {
            setMaterials(prevMaterials);
            return handleApiError(res, 'Restock Failed');
          }
          showToast('success', 'Inventory Restocked', `Added +${qty} units to PostgreSQL.`);
          refreshRiskAlerts();
        })
        .catch(() => {
          setMaterials(prevMaterials);
          showToast('error', 'Network Error', 'Failed to restock material.');
        });
    }
  };

  const addPurchaseRequest = (
    pr: Omit<PurchaseRequest, 'id' | 'prNumber' | 'status' | 'requestedDate'> & {
      targetManagerId?: string;
      justification?: string;
    },
  ) => {
    const { targetManagerId, justification, ...prData } = pr;
    const qty = Number((prData as any).quantityNeeded || (prData as any).quantity || 1);
    const item: PurchaseRequest = {
      ...prData,
      quantity: qty,
      quantityNeeded: qty,
      id: `pr-${Date.now()}`,
      prNumber: `PR-PK-2026-${Math.floor(100 + Math.random() * 899)}`,
      status: 'PENDING',
      requestedDate: new Date().toISOString().slice(0, 10),
      requestedById: user?.id,
      requestedByName: user?.name,
      requestedByRole: user?.role,
    } as PurchaseRequest;

    if (!token) return;
    const { id: _id, ...prPayload } = item;
    fetch('/api/purchase-requests', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        ...prPayload,
        quantityNeeded: qty,
        targetManagerId,
        justification,
      }),
    })
      .then(async (res) => {
        if (!res.ok) return handleApiError(res, 'Purchase Request Failed');
        const saved = await res.json();
        setPurchaseRequests((prev) => [saved || item, ...prev]);
        showToast('success', 'Purchase Request Submitted', `${item.prNumber} sent for review.`);
      })
      .catch(() => showToast('error', 'Network Error', 'Failed to submit purchase request.'));
  };

  const updatePurchaseStatus = (id: string, status: 'APPROVED' | 'REJECTED', comment?: string) => {
    const prevPRs = purchaseRequests;
    setPurchaseRequests((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));

    if (token) {
      fetch(`/api/purchase-requests/${id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ status, approverComment: comment }),
      })
        .then((res) => {
          if (!res.ok) {
            setPurchaseRequests(prevPRs);
            return handleApiError(res, 'PR Decision Blocked');
          }
          showToast(
            status === 'APPROVED' ? 'success' : 'warning',
            `Purchase Request ${status}`,
            'Requester notified & database updated.',
          );
        })
        .catch(() => {
          setPurchaseRequests(prevPRs);
          showToast('error', 'Network Error', 'Could not update purchase request.');
        });
    }
  };

  const addExpense = (exp: Omit<Expense, 'id'>) => {
    const item: Expense = { ...exp, id: `exp-${Date.now()}` };
    if (!token) return;
    const { id: _id, ...payload } = item;
    fetch('/api/expenses', { method: 'POST', headers: authHeaders(), body: JSON.stringify(payload) })
      .then(async (res) => {
        if (!res.ok) return handleApiError(res, 'Expense Entry Failed');
        const saved = await res.json();
        setExpenses((prev) => [saved || item, ...prev]);
        setProjects((prev) =>
          prev.map((p) =>
            p.id === exp.projectId ? { ...p, spentPKR: Number(p.spentPKR) + exp.amountPKR } : p,
          ),
        );
        showToast('success', 'Expense / IPC Recorded', 'Project spent ledger updated.');
      })
      .catch(() => showToast('error', 'Network Error', 'Failed to record expense.'));
  };

  const addProgressReport = (
    rep: Omit<ProgressReport, 'id' | 'submittedAt'> & { targetManagerId?: string },
  ) => {
    const { targetManagerId, ...repData } = rep;
    const item: ProgressReport = {
      ...repData,
      id: `rep-${Date.now()}`,
      submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' PKT',
      submittedById: user?.id,
      submittedByName: user?.name,
      submittedByRole: user?.role,
    } as ProgressReport;

    if (!token) return;
    const { id: _id, ...repPayload } = item;
    fetch('/api/progress-reports', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ ...repPayload, targetManagerId }),
    })
      .then(async (res) => {
        if (!res.ok) return handleApiError(res, 'Report Submission Failed');
        const saved = await res.json();
        setProgressReports((prev) => [saved || item, ...prev]);
        setProjects((prev) =>
          prev.map((p) =>
            p.id === rep.projectId ? { ...p, actualProgress: rep.completionPct } : p,
          ),
        );
        showToast('success', 'Progress Report Published', `Updated to ${rep.completionPct}% completion.`);
        refreshRiskAlerts();
      })
      .catch(() => showToast('error', 'Network Error', 'Failed to publish site report.'));
  };

  const uploadFile = async (file: File) => {
    if (!token) {
      showToast('error', 'Authentication Required', 'Please sign in to upload files.');
      return null;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('error', 'File Too Large', 'Maximum supported file size is 10 MB.');
      return null;
    }
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/uploads', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ fileName: file.name, mimeType: file.type, dataBase64 }),
      });
      if (!res.ok) {
        await handleApiError(res, 'File Upload Failed');
        return null;
      }
      return (await res.json()) as {
        url: string;
        fileName: string;
        fileType: string;
        fileSize: string;
      };
    } catch {
      showToast('error', 'Upload Error', 'Could not upload file to server.');
      return null;
    }
  };

  const addDocument = async (doc: Omit<DocumentItem, 'id' | 'uploadedAt'>) => {
    if (!token) return null;
    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(doc),
      });
      if (!res.ok) {
        await handleApiError(res, 'Document Save Failed');
        return null;
      }
      const saved = (await res.json()) as DocumentItem;
      setDocuments((prev) => [saved, ...prev]);
      showToast('success', 'Document Uploaded', `"${saved.title}" added to repository.`);
      return saved;
    } catch {
      showToast('error', 'Network Error', 'Could not save document.');
      return null;
    }
  };

  const updateUserAvatar = async (avatarUrl: string) => {
    if (!token || !user) return false;
    try {
      const res = await fetch('/api/users/profile/avatar', {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ avatarUrl }),
      });
      if (!res.ok) {
        await handleApiError(res, 'Avatar Update Failed');
        return false;
      }
      const updatedUser: User = { ...user, avatarUrl: avatarUrl || undefined };
      setUser(updatedUser);
      localStorage.setItem('buildtrack_user', JSON.stringify(updatedUser));
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, avatarUrl: avatarUrl || undefined } : u)),
      );
      showToast('success', avatarUrl ? 'Profile Photo Updated' : 'Profile Photo Removed');
      return true;
    } catch {
      showToast('error', 'Network Error', 'Could not update profile photo.');
      return false;
    }
  };

  const addUser = (u: Omit<User, 'id' | 'status'>) => {
    const item: User = { ...u, id: `usr-${Date.now()}`, status: 'ACTIVE' };
    if (!token) return;
    const { id: _id, ...payload } = item;
    fetch('/api/users', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        if (!res.ok) return handleApiError(res, 'Could not provision user');
        const saved = await res.json();
        setUsers((prev) => [saved || item, ...prev]);
        showToast('success', 'User Provisioned', `${item.name} added to PostgreSQL.`);
      })
      .catch(() => showToast('error', 'Network Error', 'Failed to add user.'));
  };

  const toggleUserStatus = async (id: string, status: 'ACTIVE' | 'INACTIVE') => {
    if (!token) return false;
    try {
      const res = await fetch(`/api/users/${id}/status`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        await handleApiError(res, 'Could not update user status');
        return false;
      }
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)));
      showToast('success', 'User Status Updated', `Account marked ${status}.`);
      return true;
    } catch {
      showToast('error', 'Network Error', 'Could not update user status.');
      return false;
    }
  };

  const assignContractorManager = async (id: string, managerId: string, projectId?: string) => {
    if (!token) return false;
    try {
      const res = await fetch(`/api/contractors/${id}/manager`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ managerId, projectId }),
      });
      if (!res.ok) {
        await handleApiError(res, 'Assignment Failed');
        return false;
      }
      setContractors((prev) =>
        prev.map((c) => (c.id === id ? { ...c, managerId, ...(projectId ? { projectId } : {}) } : c)),
      );
      showToast('success', 'Contractor Assignment Saved');
      return true;
    } catch {
      showToast('error', 'Network Error', 'Failed to assign contractor manager.');
      return false;
    }
  };

  // ─── PERMANENT ATTENDANCE ACTIONS ────────────────────────────────────────

  const fetchAttendanceForDate = useCallback(
    async (date: string, projectId?: string) => {
      const activeToken = token || localStorage.getItem(STORAGE_TOKEN_KEY);
      if (!activeToken) return { attendanceDate: date, records: [], roster: [] };
      const qs = new URLSearchParams({ date });
      if (projectId && projectId !== 'ALL') qs.set('projectId', projectId);
      const res = await fetch(`/api/attendance?${qs.toString()}`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.status === 401) {
        await handleApiError(res, 'Session Expired');
        return { attendanceDate: date, records: [], roster: [] };
      }
      if (!res.ok) {
        await handleApiError(res, 'Could not load attendance');
        return { attendanceDate: date, records: [], roster: [] };
      }
      return res.json();
    },
    [token, handleApiError],
  );

  const fetchAttendanceHistory = useCallback(
    async (params?: { projectId?: string; from?: string; to?: string; limit?: number }) => {
      const activeToken = token || localStorage.getItem(STORAGE_TOKEN_KEY);
      if (!activeToken) return [];
      const qs = new URLSearchParams();
      if (params?.projectId && params.projectId !== 'ALL') qs.set('projectId', params.projectId);
      if (params?.from) qs.set('from', params.from);
      if (params?.to) qs.set('to', params.to);
      if (params?.limit) qs.set('limit', String(params.limit));
      const res = await fetch(`/api/attendance/history?${qs.toString()}`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    },
    [token],
  );

  const saveAttendanceBulk = async (
    attendanceDate: string,
    records: Array<{
      subjectId: string;
      subjectType: 'EMPLOYEE' | 'CONTRACTOR';
      subjectName: string;
      projectId: string;
      projectName: string;
      status: AttendanceMarkStatus;
      remarks?: string;
    }>,
  ) => {
    if (!token) return { ok: false, message: 'Authentication required' };
    try {
      const res = await fetch('/api/attendance/bulk', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ attendanceDate, records }),
      });
      if (!res.ok) {
        await handleApiError(res, 'Failed to save attendance');
        return { ok: false, message: 'Failed to save attendance' };
      }
      const data = await res.json();
      const todayStr = new Date().toISOString().slice(0, 10);
      if (attendanceDate === todayStr) {
        setEmployees((prev) =>
          prev.map((emp) => {
            const match = records.find((r) => r.subjectType === 'EMPLOYEE' && r.subjectId === emp.id);
            if (!match) return emp;
            return { ...emp, attendance: match.status === 'LEAVE' ? 'ON_LEAVE' : match.status };
          }),
        );
      }
      showToast('success', 'Attendance Saved', data.message || `Saved for ${attendanceDate}`);
      return { ok: true, savedCount: data.savedCount, message: data.message };
    } catch {
      showToast('error', 'Network Error', 'Failed to persist attendance to PostgreSQL.');
      return { ok: false, message: 'Network error' };
    }
  };

  const downloadAttendanceCsv = async (date: string, projectId?: string) => {
    const activeToken = token || localStorage.getItem(STORAGE_TOKEN_KEY);
    if (!activeToken) return false;
    try {
      const qs = new URLSearchParams({ date });
      if (projectId && projectId !== 'ALL') qs.set('projectId', projectId);
      const res = await fetch(`/api/attendance/export?${qs.toString()}`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (!res.ok) {
        await handleApiError(res, 'Attendance Export Failed');
        return false;
      }
      const csvText = await res.text();
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BuildTrack-Attendance-${date}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('success', 'CSV Downloaded', `BuildTrack-Attendance-${date}.csv`);
      return true;
    } catch {
      showToast('error', 'Download Failed', 'Could not export attendance CSV.');
      return false;
    }
  };

  // ─── NOTIFICATION ACTIONS ────────────────────────────────────────────────

  const pushLocalNotification = (n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => {
    const notif: AppNotification = {
      ...n,
      id: `local-notif-${Date.now()}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev].slice(0, 50));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (token) {
      fetch(`/api/notifications/${id}/read`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ read: true }),
      }).catch(() => {});
    }
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (token) {
      fetch('/api/notifications/mark-all-read', {
        method: 'PATCH',
        headers: authHeaders(),
      }).catch(() => {});
    }
  };

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (token) {
      fetch(`/api/notifications/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      }).catch(() => {});
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        apiOnline,
        dataLoading,
        refreshAllData,
        showToast,
        login,
        register,
        logout,
        projects,
        addProject,
        updateProject,
        contractors,
        addContractor,
        employees,
        addEmployee,
        toggleAttendance,
        tasks,
        addTask,
        updateTaskStatus,
        milestones,
        materials,
        restockMaterial,
        purchaseRequests,
        addPurchaseRequest,
        updatePurchaseStatus,
        expenses,
        addExpense,
        progressReports,
        addProgressReport,
        documents,
        addDocument,
        uploadFile,
        updateUserAvatar,
        riskAlerts,
        refreshRiskAlerts,
        users,
        addUser,
        toggleUserStatus,
        assignContractorManager,
        fetchAttendanceForDate,
        fetchAttendanceHistory,
        saveAttendanceBulk,
        downloadAttendanceCsv,
        notifications,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
        dismissNotification,
        pushLocalNotification,
      }}
    >
      {children}

      {/* Global Dismissible Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              role="status"
              className={`bt-modal-enter pointer-events-auto rounded-2xl p-3.5 shadow-xl border flex items-start gap-3 transition-all duration-200 bg-white ${
                t.type === 'success'
                  ? 'border-emerald-200'
                  : t.type === 'error'
                  ? 'border-red-200'
                  : t.type === 'warning'
                  ? 'border-amber-200'
                  : 'border-blue-200'
              }`}
            >
              {t.type === 'success' && <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />}
              {t.type === 'error' && <XCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />}
              {t.type === 'warning' && <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />}
              {t.type === 'info' && <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />}
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-[#142B45]">{t.title}</div>
                {t.message && <div className="text-[11px] text-slate-600 mt-0.5">{t.message}</div>}
              </div>
              <button
                onClick={() => dismissToast(t.id)}
                className="text-slate-400 hover:text-slate-700 p-0.5 rounded"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
