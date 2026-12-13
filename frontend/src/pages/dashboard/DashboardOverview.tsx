import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { AttendanceRecord } from '../../types';
import { formatPKR, MONTHLY_FINANCIALS } from '../../data/mockData';
import { AnimatedProgress, AnimatedValue } from '../../components/Motion';
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  FolderKanban,
  HardHat,
  ShoppingCart,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';

export const DashboardOverview: React.FC = () => {
  const {
    user,
    users,
    projects,
    contractors,
    employees,
    tasks,
    riskAlerts,
    progressReports,
    materials,
    purchaseRequests,
    dataLoading,
    fetchAttendanceHistory,
  } = useApp();

  const [myAttendance, setMyAttendance] = useState<AttendanceRecord[]>([]);
  useEffect(() => {
    if (user?.role === 'CONTRACTOR') {
      fetchAttendanceHistory({ limit: 5 }).then(setMyAttendance).catch(() => {});
    }
  }, [user?.id, user?.role, fetchAttendanceHistory]);

  if (dataLoading && projects.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-28 rounded-2xl bt-skeleton" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bt-skeleton" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 rounded-2xl bt-skeleton" />
          <div className="h-72 rounded-2xl bt-skeleton" />
        </div>
      </div>
    );
  }

  const role = user?.role || 'CONTRACTOR';
  const totalBudget = projects.reduce((s, p) => s + p.budgetPKR, 0);
  const totalSpent = projects.reduce((s, p) => s + p.spentPKR, 0);
  const activeCount = projects.filter((p) => p.status === 'IN_PROGRESS').length;
  const completedCount = projects.filter((p) => p.status === 'COMPLETED').length;
  const delayedCount = projects.filter((p) => p.status === 'DELAYED').length;
  const lowStock = materials.filter((m) => m.availableStock < m.minThreshold);
  const pendingPRs = purchaseRequests.filter((p) => p.status === 'PENDING');
  const activePmCount = users.filter((u) => u.role === 'PROJECT_MANAGER' && u.status === 'ACTIVE').length;

  // ─── ADMIN EXECUTIVE WORKSPACE ───────────────────────────────────────────────
  if (role === 'ADMIN') {
    const statusData = [
      { name: 'Active', value: activeCount, color: '#2563EB' },
      { name: 'Completed', value: completedCount, color: '#10B981' },
      { name: 'Delayed', value: delayedCount, color: '#E11D48' },
    ];

    const adminKpis = [
      { label: 'Total Projects', value: projects.length, sub: 'Portfolio-wide', icon: Building2, tone: 'text-[#0B1526] bg-slate-100', border: 'border-t-[#0B1526]' },
      { label: 'Active Projects', value: activeCount, sub: `${activePmCount || 1} Active PM managing`, icon: Clock, tone: 'text-[#2563EB] bg-blue-50', border: 'border-t-[#2563EB]' },
      { label: 'Completed', value: completedCount, sub: 'Handed over', icon: CheckCircle2, tone: 'text-emerald-600 bg-emerald-50', border: 'border-t-emerald-500' },
      { label: 'Delayed Alerts', value: delayedCount, sub: 'Needs executive review', icon: AlertTriangle, tone: 'text-rose-600 bg-rose-50', border: 'border-t-rose-500' },
      { label: 'PEC Contractors', value: contractors.length, sub: 'Verified partners', icon: HardHat, tone: 'text-amber-700 bg-amber-50', border: 'border-t-amber-500' },
      { label: 'Site Employees', value: employees.length, sub: `${employees.filter((e) => e.attendance === 'PRESENT').length} Present today`, icon: Users, tone: 'text-[#2563EB] bg-blue-50', border: 'border-t-[#2563EB]' },
      { label: 'Portfolio Budget', value: formatPKR(totalBudget), sub: 'Admin-approved BOQ', icon: Wallet, tone: 'text-amber-700 bg-amber-50', border: 'border-t-amber-500' },
      { label: 'Certified Expenses', value: formatPKR(totalSpent), sub: `${totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}% utilized`, icon: ArrowUpRight, tone: 'text-[#0B1526] bg-slate-100', border: 'border-t-[#0B1526]' },
    ];

    return (
      <div className="space-y-6">
        {/* Architectural Luxury Navy + Gold Executive Command Header */}
        <div className="relative overflow-hidden bt-luxury-panel text-white rounded-3xl p-6 sm:p-7 border border-amber-400/20 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="bt-glow-orb pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-amber-500/15 blur-3xl" />
          <div className="space-y-1.5 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px] font-semibold">
              Administrator • Executive Command Center
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Assalam-o-Alaikum, {user?.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Company-wide PKR budget governance, PEC contractor oversight, user approvals &amp; AI delay analytics.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0 relative z-10">
            <Link
              to="/app/users"
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-[#081221] text-xs font-bold transition inline-flex items-center gap-1.5 shadow-md shadow-amber-500/20 bt-btn"
            >
              <UserCheck className="h-4 w-4" /> User Approvals
            </Link>
            <Link
              to="/app/budget"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold backdrop-blur-sm transition bt-btn"
            >
              PKR Financial Ledger
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bt-stagger">
          {adminKpis.map((k) => (
            <div key={k.label} className={`bt-card-hover group bg-white rounded-2xl p-5 border border-slate-200/80 border-t-2 ${k.border} shadow-sm`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{k.label}</span>
                <div className={`h-9 w-9 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${k.tone}`}>
                  <k.icon className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-[#0B1526] mt-2 tabular-nums">
                <AnimatedValue value={k.value} />
              </div>
              <div className="text-[11px] text-slate-400 mt-1">{k.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-bold text-[#0B1526]">
                  Executive Monthly Financial Burn (PKR Crore)
                </h2>
                <p className="text-xs text-slate-500">Planned vs Actual expenditure across all certified contracts</p>
              </div>
              <Link to="/app/budget" className="text-xs font-semibold text-amber-600 hover:text-amber-700 hover:underline">
                Full Ledger →
              </Link>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MONTHLY_FINANCIALS}>
                  <defs>
                    <linearGradient id="btPlannedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0B1526" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#0B1526" stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="btActualGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D97706" stopOpacity={0.34} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.04} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748B' }} unit=" Cr" />
                  <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }} />
                  <Area type="monotone" dataKey="plannedCr" name="Planned (Cr)" stroke="#0B1526" fill="url(#btPlannedGrad)" strokeWidth={2.2} animationDuration={900} />
                  <Area type="monotone" dataKey="actualCr" name="Actual (Cr)" stroke="#D97706" fill="url(#btActualGrad)" strokeWidth={2.5} animationDuration={1050} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col">
            <h2 className="font-bold text-[#0F2942]">Portfolio Status Mix</h2>
            <p className="text-xs text-slate-500 mb-2">Distribution across all active &amp; delivered sites</p>
            <div className="h-52 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={4} animationDuration={900}>
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-around text-xs pt-2 border-t border-slate-100">
              {statusData.map((s) => (
                <div key={s.name} className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  <span className="font-medium text-slate-600">{s.name}: {s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#0F2942]">Executive Risk &amp; Stock Alerts</h2>
              <Link to="/app/ai-risk" className="text-xs font-semibold text-[#2563EB] hover:underline">AI Risk →</Link>
            </div>
            <div className="space-y-3">
              {riskAlerts.filter((r) => r.riskLevel === 'HIGH').map((r) => (
                <div key={r.id} className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/70 text-xs space-y-1">
                  <div className="flex justify-between font-semibold text-rose-900">
                    <span>{r.projectName}</span>
                    <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px]">HIGH</span>
                  </div>
                  <p className="text-slate-600 line-clamp-2">{r.aiExplanation}</p>
                </div>
              ))}
              {lowStock.map((m) => (
                <div key={m.id} className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-[#0F2942]">{m.name}</div>
                    <div className="text-slate-500">Stock: {m.availableStock} / Min: {m.minThreshold} {m.unit}</div>
                  </div>
                  <Link to="/app/materials" className="px-2.5 py-1 rounded-lg bg-[#0F2942] text-white text-[10px] font-semibold">
                    Restock
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#0F2942]">Pending PR Sign-offs</h2>
              <Link to="/app/purchase-requests" className="text-xs font-semibold text-[#2563EB] hover:underline">Review All →</Link>
            </div>
            <div className="space-y-3">
              {pendingPRs.slice(0, 4).map((pr) => (
                <div key={pr.id} className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0F2942] truncate">{pr.materialName}</div>
                    <div className="text-slate-500 truncate">{pr.prNumber} • By {pr.requestedBy}</div>
                  </div>
                  <span className="shrink-0 font-bold text-[#2563EB] tabular-nums">{formatPKR(pr.estimatedCostPKR)}</span>
                </div>
              ))}
              {pendingPRs.length === 0 && (
                <p className="text-xs text-slate-400 py-4 text-center">All purchase requests processed.</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#0F2942]">Recent Site Activity</h2>
              <Link to="/app/progress-reports" className="text-xs font-semibold text-[#2563EB] hover:underline">Reports →</Link>
            </div>
            <div className="space-y-3">
              {progressReports.slice(0, 3).map((r) => (
                <div key={r.id} className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-0">
                  <img src={r.imageUrl} alt={r.projectName} className="h-11 w-14 rounded-lg object-cover shrink-0 border border-slate-200" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#0F2942] truncate">{r.projectName}</div>
                    <div className="text-[11px] text-slate-600 line-clamp-2">{r.description}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{r.submittedBy} • {r.completionPct}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-[#0F2942]">Portfolio Financial &amp; Progress Ledger</h2>
            <Link to="/app/projects" className="text-xs font-semibold text-[#2563EB] hover:underline">Manage Portfolio →</Link>
          </div>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-3 pr-4">Project</th>
                <th className="py-3 pr-4">City</th>
                <th className="py-3 pr-4">Contractor</th>
                <th className="py-3 pr-4">Budget (PKR)</th>
                <th className="py-3 pr-4">Progress</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 pr-4 font-semibold text-[#0F2942]">
                    <Link to={`/app/projects/${p.id}`} className="hover:text-[#2563EB] transition">{p.name}</Link>
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{p.city}</td>
                  <td className="py-3 pr-4 text-slate-600">{p.contractorName}</td>
                  <td className="py-3 pr-4 font-medium tabular-nums">{formatPKR(p.budgetPKR)}</td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20">
                        <AnimatedProgress percent={p.actualProgress} />
                      </div>
                      <span className="font-semibold tabular-nums">{p.actualProgress}%</span>
                    </div>
                  </td>
                  <td className="py-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${p.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700' : p.status === 'DELAYED' ? 'bg-rose-50 text-rose-700' : 'bg-blue-50 text-[#2563EB]'}`}>
                      {p.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ─── PROJECT MANAGER OPERATIONAL PORTAL ─────────────────────────────────────
  if (role === 'PROJECT_MANAGER') {
    const openTasks = tasks.filter((t) => t.status !== 'COMPLETED');
    const presentCount = employees.filter((e) => e.attendance === 'PRESENT').length;
    const contractorPendingPRs = pendingPRs.filter((pr) => pr.requestedByRole !== 'PROJECT_MANAGER');
    const scheduleData = projects
      .filter((p) => p.status !== 'COMPLETED')
      .map((p) => ({
        name: p.code,
        Planned: p.plannedProgress,
        Actual: p.actualProgress,
      }));

    const taskBreakdown = [
      { label: 'To Do', count: tasks.filter((t) => t.status === 'TODO').length, color: 'bg-slate-400' },
      { label: 'In Progress', count: tasks.filter((t) => t.status === 'IN_PROGRESS').length, color: 'bg-[#2563EB]' },
      { label: 'Under Review', count: tasks.filter((t) => t.status === 'REVIEW').length, color: 'bg-sky-400' },
      { label: 'Completed', count: tasks.filter((t) => t.status === 'COMPLETED').length, color: 'bg-emerald-500' },
    ];

    const pmKpis = [
      { label: 'Active Site Packages', value: activeCount + delayedCount, sub: `${delayedCount} behind baseline`, icon: Building2, tone: 'text-[#0B1526] bg-slate-100', border: 'border-t-[#0B1526]' },
      { label: 'Open Kanban Tasks', value: openTasks.length, sub: `${tasks.filter((t) => t.status === 'REVIEW').length} waiting review`, icon: FolderKanban, tone: 'text-[#2563EB] bg-blue-50', border: 'border-t-[#2563EB]' },
      { label: 'Site Staff Present', value: `${presentCount}/${employees.length}`, sub: 'Daily attendance roll', icon: Users, tone: 'text-emerald-600 bg-emerald-50', border: 'border-t-emerald-500' },
      { label: 'Contractor PR Queue', value: contractorPendingPRs.length, sub: `${lowStock.length} low-stock alerts`, icon: ShoppingCart, tone: 'text-amber-700 bg-amber-50', border: 'border-t-amber-500' },
    ];

    return (
      <div className="space-y-6">
        <div className="relative overflow-hidden bt-luxury-panel text-white rounded-3xl p-6 sm:p-7 border border-amber-400/20 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="bt-glow-orb pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-amber-500/15 blur-3xl" />
          <div className="space-y-1.5 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px] font-semibold">
              Project Manager • Site Operations Portal
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Assalam-o-Alaikum, {user?.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Coordinate active sites, mark contractor &amp; staff attendance, manage Kanban schedules, and process purchase requests.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0 relative z-10">
            <Link
              to="/app/employees"
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-[#081221] text-xs font-bold transition shadow-md shadow-amber-500/20 bt-btn"
            >
              Mark Attendance
            </Link>
            <Link
              to="/app/tasks"
              className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition shadow-sm bt-btn"
            >
              + Assign Kanban Task
            </Link>
            <Link
              to="/app/purchase-requests"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold backdrop-blur-sm transition bt-btn"
            >
              Review Contractor PRs
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bt-stagger">
          {pmKpis.map((k) => (
            <div key={k.label} className={`bt-card-hover group bg-white rounded-2xl p-5 border border-slate-200/80 border-t-2 ${k.border} shadow-sm`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{k.label}</span>
                <div className={`h-9 w-9 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${k.tone}`}>
                  <k.icon className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-[#0B1526] mt-2 tabular-nums">
                <AnimatedValue value={k.value} />
              </div>
              <div className="text-[11px] text-slate-400 mt-1">{k.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-bold text-[#0B1526]">
                  Site Schedule Progress: Planned vs Actual (%)
                </h2>
                <p className="text-xs text-slate-500">Operational milestone adherence across active sites</p>
              </div>
              <Link to="/app/ai-risk" className="text-xs font-semibold text-amber-600 hover:underline">
                AI Risk Check →
              </Link>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scheduleData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis unit="%" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }} />
                  <Bar dataKey="Planned" fill="#0B1526" radius={[6, 6, 0, 0]} animationDuration={850} />
                  <Bar dataKey="Actual" fill="#D97706" radius={[6, 6, 0, 0]} animationDuration={1000} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#0F2942]">Kanban Task Pipeline</h2>
              <Link to="/app/tasks" className="text-xs font-semibold text-[#2563EB] hover:underline">Board →</Link>
            </div>
            <div className="space-y-3.5">
              {taskBreakdown.map((tb) => {
                const pct = tasks.length > 0 ? Math.round((tb.count / tasks.length) * 100) : 0;
                return (
                  <div key={tb.label} className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="font-semibold text-slate-700">{tb.label}</span>
                      <span className="text-slate-500 tabular-nums">{tb.count} tasks ({pct}%)</span>
                    </div>
                    <AnimatedProgress percent={pct} barClass={`h-full ${tb.color} rounded-full`} />
                  </div>
                );
              })}
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">Attendance Management</span>
              <Link to="/app/employees" className="font-semibold text-[#2563EB] hover:underline">Open Register →</Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#0F2942]">Contractor Material PRs</h2>
              <Link to="/app/purchase-requests" className="text-xs font-semibold text-[#2563EB] hover:underline">Approve/Reject →</Link>
            </div>
            <div className="space-y-3">
              {contractorPendingPRs.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">No pending contractor PRs.</p>
              ) : (
                contractorPendingPRs.slice(0, 4).map((pr) => (
                  <div key={pr.id} className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-semibold text-[#0F2942] truncate">{pr.materialName}</div>
                      <div className="text-slate-500 truncate">{pr.prNumber} • By {pr.requestedBy}</div>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-[10px] font-semibold">
                      {pr.quantity} {pr.unit}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#0F2942]">Upcoming Task Deadlines</h2>
              <Link to="/app/tasks" className="text-xs font-semibold text-[#2563EB] hover:underline">All Tasks →</Link>
            </div>
            <div className="space-y-3">
              {openTasks.slice(0, 4).map((t) => (
                <div key={t.id} className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#0F2942] truncate">{t.title}</div>
                    <div className="text-[11px] text-slate-500 truncate">{t.assigneeName} • {t.projectName}</div>
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold text-[#2563EB] flex items-center gap-1 tabular-nums">
                    <CalendarClock className="h-3.5 w-3.5" /> {t.deadline}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#0F2942]">Site Progress Submissions</h2>
              <Link to="/app/progress-reports" className="text-xs font-semibold text-[#2563EB] hover:underline">Reports →</Link>
            </div>
            <div className="space-y-3">
              {progressReports.slice(0, 3).map((r) => (
                <div key={r.id} className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-0">
                  <img src={r.imageUrl} alt={r.projectName} className="h-11 w-14 rounded-lg object-cover shrink-0 border border-slate-200" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#0F2942] truncate">{r.projectName}</div>
                    <div className="text-[11px] text-slate-600 line-clamp-2">{r.description}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{r.submittedBy} • {r.completionPct}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-[#0F2942]">Active Site Execution Overview</h2>
            <Link to="/app/projects" className="text-xs font-semibold text-[#2563EB] hover:underline">Open Sites →</Link>
          </div>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-3 pr-4">Project</th>
                <th className="py-3 pr-4">City</th>
                <th className="py-3 pr-4">Contractor</th>
                <th className="py-3 pr-4">Planned vs Actual</th>
                <th className="py-3 pr-4">Deadline</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 pr-4 font-semibold text-[#0F2942]">
                    <Link to={`/app/projects/${p.id}`} className="hover:text-[#2563EB] transition">{p.name}</Link>
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{p.city}</td>
                  <td className="py-3 pr-4 text-slate-600">{p.contractorName}</td>
                  <td className="py-3 pr-4 font-semibold text-[#0F2942] tabular-nums">
                    {p.actualProgress}% <span className="text-slate-400 font-normal">/ {p.plannedProgress}%</span>
                  </td>
                  <td className="py-3 pr-4 text-slate-600 tabular-nums">{p.deadline}</td>
                  <td className="py-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${p.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700' : p.status === 'DELAYED' ? 'bg-rose-50 text-rose-700' : 'bg-blue-50 text-[#2563EB]'}`}>
                      {p.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ─── CONTRACTOR FIELD EXECUTION PORTAL (Fieldwire-inspired Cleanliness) ───────
  const activeSites = projects.filter((p) => p.status !== 'COMPLETED');
  const nameToken = (user?.name || '').split(' ').slice(-1)[0].toLowerCase();
  const matchedTasks = tasks.filter((t) => nameToken && t.assigneeName.toLowerCase().includes(nameToken));
  const myTasks = matchedTasks.length > 0 ? matchedTasks : tasks.filter((t) => t.status !== 'COMPLETED');
  const myOpenTasks = myTasks.filter((t) => t.status !== 'COMPLETED');
  const myPRs = purchaseRequests.filter(
    (pr) =>
      pr.requestedById === user?.id ||
      (!pr.requestedById && user?.name && pr.requestedBy?.toLowerCase() === user.name.toLowerCase()),
  );

  const contractorKpis = [
    { label: 'Active Site Packages', value: activeSites.length, sub: 'Assigned / ongoing works', icon: Building2, tone: 'text-[#0B1526] bg-slate-100', border: 'border-t-[#0B1526]' },
    { label: 'My Open Tasks', value: myOpenTasks.length, sub: 'Update on Kanban board', icon: FolderKanban, tone: 'text-[#2563EB] bg-blue-50', border: 'border-t-[#2563EB]' },
    { label: 'Site Reports Logged', value: progressReports.length, sub: 'Daily photo submissions', icon: ClipboardList, tone: 'text-emerald-600 bg-emerald-50', border: 'border-t-emerald-500' },
    { label: 'My Purchase Requests', value: myPRs.length, sub: `${myPRs.filter((p) => p.status === 'PENDING').length} awaiting PM review`, icon: ShoppingCart, tone: 'text-amber-700 bg-amber-50', border: 'border-t-amber-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden bt-luxury-panel text-white rounded-3xl p-6 sm:p-7 border border-amber-400/20 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="bt-glow-orb pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="space-y-1.5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px] font-semibold">
            PEC Contractor • Field Execution Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Assalam-o-Alaikum, {user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            View assigned construction packages, update your Kanban tasks, submit private purchase requests &amp; inspect your attendance.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0 relative z-10">
          <Link
            to="/app/progress-reports"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-[#081221] text-xs font-bold transition shadow-md shadow-amber-500/20 bt-btn"
          >
            + Submit Site Progress
          </Link>
          <Link
            to="/app/purchase-requests"
            className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition bt-btn"
          >
            + Request Materials
          </Link>
          <Link
            to="/app/attendance"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold backdrop-blur-sm transition inline-flex items-center gap-1.5 bt-btn"
          >
            <CalendarCheck className="h-3.5 w-3.5 text-amber-400" /> My Attendance
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bt-stagger">
        {contractorKpis.map((k) => (
          <div key={k.label} className={`bt-card-hover group bg-white rounded-2xl p-5 border border-slate-200/80 border-t-2 ${k.border} shadow-sm`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{k.label}</span>
              <div className={`h-9 w-9 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${k.tone}`}>
                <k.icon className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-[#0B1526] mt-2 tabular-nums">
              <AnimatedValue value={k.value} />
            </div>
            <div className="text-[11px] text-slate-400 mt-1">{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[#0F2942]">My Field Tasks &amp; Deadlines</h2>
            <Link to="/app/tasks" className="text-xs font-semibold text-[#2563EB] hover:underline">Update on Kanban →</Link>
          </div>
          <div className="space-y-3">
            {myOpenTasks.slice(0, 4).map((t) => (
              <div key={t.id} className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#0F2942] truncate">{t.title}</div>
                  <div className="text-[11px] text-slate-500 truncate">{t.projectName} • {t.status.replace('_', ' ')}</div>
                </div>
                <span className="shrink-0 text-[11px] font-semibold text-[#2563EB] flex items-center gap-1 tabular-nums">
                  <CalendarClock className="h-3.5 w-3.5" /> {t.deadline}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[#0F2942]">My Purchase Request History</h2>
            <Link to="/app/purchase-requests" className="text-xs font-semibold text-[#2563EB] hover:underline">New Request →</Link>
          </div>
          <div className="space-y-3">
            {myPRs.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-50/80 border border-slate-200/70 text-center space-y-2">
                <p className="text-xs font-semibold text-slate-500">You have not submitted any purchase requests yet.</p>
                <Link to="/app/purchase-requests" className="inline-block text-xs font-semibold text-[#2563EB] hover:underline">
                  Submit First Material Request →
                </Link>
              </div>
            ) : (
              myPRs.slice(0, 4).map((pr) => (
                <div key={pr.id} className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#0F2942] truncate">{pr.materialName}</div>
                    <div className="text-[11px] text-slate-500 truncate">{pr.prNumber} • {pr.quantity.toLocaleString()} {pr.unit}</div>
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                      pr.status === 'APPROVED'
                        ? 'bg-emerald-50 text-emerald-700'
                        : pr.status === 'REJECTED'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {pr.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {myAttendance.length > 0 && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[#0F2942]">My Recent Site Attendance</h2>
            <Link to="/app/attendance" className="text-xs font-semibold text-[#2563EB] hover:underline">Full Attendance Log →</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {myAttendance.slice(0, 3).map((rec) => (
              <div key={rec.id} className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#0F2942] truncate">{rec.projectName}</div>
                  <div className="text-[11px] text-slate-500">{rec.attendanceDate} • By {rec.markedByName}</div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                    rec.status === 'PRESENT'
                      ? 'bg-emerald-50 text-emerald-700'
                      : rec.status === 'LEAVE'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {rec.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-[#0F2942]">Assigned Construction Sites</h2>
          <Link to="/app/projects" className="text-xs font-semibold text-[#2563EB] hover:underline">View Details →</Link>
        </div>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
              <th className="py-3 pr-4">Project</th>
              <th className="py-3 pr-4">City</th>
              <th className="py-3 pr-4">Project Manager</th>
              <th className="py-3 pr-4">Target Deadline</th>
              <th className="py-3 pr-4">Site Progress</th>
              <th className="py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {activeSites.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3 pr-4 font-semibold text-[#0F2942]">
                  <Link to={`/app/projects/${p.id}`} className="hover:text-[#2563EB] transition">{p.name}</Link>
                </td>
                <td className="py-3 pr-4 text-slate-600">{p.city}</td>
                <td className="py-3 pr-4 text-slate-600">{p.managerName}</td>
                <td className="py-3 pr-4 text-slate-600 tabular-nums">{p.deadline}</td>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2">
                    <div className="w-20">
                      <AnimatedProgress percent={p.actualProgress} />
                    </div>
                    <span className="font-semibold tabular-nums">{p.actualProgress}%</span>
                  </div>
                </td>
                <td className="py-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${p.status === 'DELAYED' ? 'bg-rose-50 text-rose-700' : 'bg-blue-50 text-[#2563EB]'}`}>
                    {p.status.replace('_', ' ')}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
