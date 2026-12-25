export type Role = 'ADMIN' | 'PROJECT_MANAGER' | 'CONTRACTOR';
export type ProjectCategory = 'RESIDENTIAL' | 'COMMERCIAL' | 'INFRASTRUCTURE';
export type ProjectStatus = 'PLANNING' | 'IN_PROGRESS' | 'DELAYED' | 'COMPLETED';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type PurchaseStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  designation?: string;
  city?: string;
  status: string;
  avatarUrl?: string;
}

export interface Project {
  id: string;
  code: string;
  name: string;
  description: string;
  location: string;
  city: string;
  category: ProjectCategory;
  status: ProjectStatus;
  managerName: string;
  managerId?: string;
  contractorId?: string;
  contractorName: string;
  startDate: string;
  deadline: string;
  completionDate?: string | null;
  budgetPKR: number;
  spentPKR: number;
  plannedProgress: number;
  actualProgress: number;
  imageUrl: string;
}

export interface Contractor {
  id: string;
  companyName: string;
  contactPerson: string;
  pecLicense: string;
  ntn: string;
  specialization: string;
  city: string;
  phone: string;
  email: string;
  subcontractors: string[];
  activeProjects: number;
  rating: number;
  onTimeRate: number;
  status: string;
  managerId?: string;
  userId?: string;
  projectId?: string;
}

export type AttendanceMarkStatus = 'PRESENT' | 'ABSENT' | 'LEAVE';

export interface AttendanceRecord {
  id: string;
  subjectId: string;
  subjectType: 'EMPLOYEE' | 'CONTRACTOR';
  subjectName: string;
  projectId: string;
  projectName: string;
  attendanceDate: string;
  status: AttendanceMarkStatus;
  markedById: string;
  markedByName: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceRosterItem {
  subjectId: string;
  subjectType: 'EMPLOYEE' | 'CONTRACTOR';
  subjectName: string;
  subtitle: string;
  projectId: string;
  projectName: string;
  savedStatus: AttendanceMarkStatus | null;
  status: AttendanceMarkStatus;
  markedByName: string | null;
  updatedAt: string | null;
  remarks: string;
}

export interface Employee {
  id: string;
  name: string;
  designation: string;
  department: string;
  phone: string;
  email: string;
  city: string;
  projectId: string;
  projectName: string;
  attendance: 'PRESENT' | 'ABSENT' | 'ON_LEAVE';
  joinedDate: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  projectName: string;
  assigneeName: string;
  status: TaskStatus;
  priority: Priority;
  deadline: string;
  dependency?: string;
  progressPct: number;
}

export interface Milestone {
  id: string;
  projectId: string;
  projectName: string;
  phase: string;
  title: string;
  targetDate: string;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'DELAYED' | 'UPCOMING';
  completion: number;
}

export interface Material {
  id: string;
  name: string;
  category: string;
  unit: string;
  availableStock: number;
  minThreshold: number;
  consumedQty: number;
  unitCostPKR: number;
  supplier: string;
  city: string;
}

export interface PurchaseRequest {
  id: string;
  prNumber: string;
  materialId?: string;
  materialName: string;
  projectId: string;
  projectName: string;
  requestedBy: string;
  requestedById?: string;
  requestedByName?: string;
  requestedByRole?: string;
  quantity: number;
  quantityNeeded?: number;
  unit: string;
  estimatedCostPKR: number;
  status: PurchaseStatus;
  requestedDate: string;
  justification?: string;
  approverComment?: string;
  targetManagerId?: string;
}

export interface Expense {
  id: string;
  projectId: string;
  projectName: string;
  category: string;
  vendor: string;
  description: string;
  amountPKR: number;
  date: string;
  ipcRef?: string;
}

export interface ProgressReport {
  id: string;
  projectId: string;
  projectName: string;
  submittedBy: string;
  submittedById?: string;
  submittedByName?: string;
  submittedByRole?: string;
  role: string;
  completionPct: number;
  description: string;
  imageUrl: string;
  attachment?: string;
  submittedAt: string;
  targetManagerId?: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  category: string;
  fileType: string;
  fileSize: string;
  projectId: string;
  projectName: string;
  uploadedBy: string;
  uploadedAt: string;
  previewUrl: string;
}

export interface RiskAlert {
  id: string;
  projectId: string;
  projectName: string;
  city: string;
  riskLevel: RiskLevel;
  delayDaysEstimate: number;
  plannedProgress: number;
  actualProgress: number;
  overdueTasks: number;
  confidencePct?: number;
  modelSource?: 'RANDOM_FOREST' | 'RULE_BASED';
  aiExplanation: string;
  recommendation: string;
}
