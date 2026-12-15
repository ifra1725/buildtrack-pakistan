import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AttendanceMarkStatus, AttendanceRecord, AttendanceRosterItem, Employee } from '../../types';
import { hasMinLetters, isValidEmail, isValidPhone, sanitizePhoneInput } from '../../utils/validation';
import {
  ArrowUpDown,
  Building2,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Download,
  Filter,
  HardHat,
  History,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

export const EmployeesPage: React.FC = () => {
  const {
    user,
    employees,
    projects,
    addEmployee,
    refreshAllData,
    dataLoading,
    fetchAttendanceForDate,
    fetchAttendanceHistory,
    saveAttendanceBulk,
    downloadAttendanceCsv,
  } = useApp();

  const todayStr = new Date().toISOString().slice(0, 10);
  const isContractor = user?.role === 'CONTRACTOR';

  // ─── ATTENDANCE REGISTER STATE ────────────────────────────────────────────
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [projectFilter, setProjectFilter] = useState('ALL');
  const [rosterSearch, setRosterSearch] = useState('');
  const [roster, setRoster] = useState<AttendanceRosterItem[]>([]);
  const [draftStatuses, setDraftStatuses] = useState<Record<string, AttendanceMarkStatus>>({});
  const [draftRemarks, setDraftRemarks] = useState<Record<string, string>>({});
  const [attLoading, setAttLoading] = useState(false);
  const [savingAtt, setSavingAtt] = useState(false);
  const [downloadingCsv, setDownloadingCsv] = useState(false);
  const [attError, setAttError] = useState('');
  const [historyRecords, setHistoryRecords] = useState<AttendanceRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyProjectFilter, setHistoryProjectFilter] = useState('ALL');

  // ─── SITE STAFF DIRECTORY STATE (Preserved) ───────────────────────────────
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | Employee['attendance']>('ALL');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [showAdd, setShowAdd] = useState(false);
  const [formError, setFormError] = useState('');
  const pageSize = 6;

  const initialForm = {
    name: '',
    designation: 'Site Civil Engineer',
    department: 'Structural Civil',
    phone: '+92-300-',
    email: '',
    city: 'Islamabad',
    projectId: projects[0]?.id || 'prj-1',
    joinedDate: todayStr,
  };
  const [form, setForm] = useState(initialForm);

  const loadDateAttendance = useCallback(
    async (dateVal: string, projVal: string) => {
      setAttLoading(true);
      setAttError('');
      try {
        const res = await fetchAttendanceForDate(dateVal, projVal);
        if (!isContractor) {
          const items = Array.isArray(res.roster) ? res.roster : [];
          setRoster(items);
          const stMap: Record<string, AttendanceMarkStatus> = {};
          const remMap: Record<string, string> = {};
          items.forEach((item) => {
            const key = `${item.subjectId}::${item.projectId}`;
            stMap[key] = item.status || 'PRESENT';
            remMap[key] = item.remarks || '';
          });
          setDraftStatuses(stMap);
          setDraftRemarks(remMap);
        }
      } catch {
        setAttError('Unable to load attendance records from PostgreSQL.');
      } finally {
        setAttLoading(false);
      }
    },
    [fetchAttendanceForDate, isContractor],
  );

  const loadHistory = useCallback(
    async (projVal: string) => {
      setHistoryLoading(true);
      try {
        const rows = await fetchAttendanceHistory({
          projectId: projVal !== 'ALL' ? projVal : undefined,
          limit: 120,
        });
        setHistoryRecords(rows);
      } finally {
        setHistoryLoading(false);
      }
    },
    [fetchAttendanceHistory],
  );

  useEffect(() => {
    loadDateAttendance(selectedDate, projectFilter);
  }, [selectedDate, projectFilter, loadDateAttendance]);

  useEffect(() => {
    loadHistory(historyProjectFilter);
  }, [historyProjectFilter, loadHistory]);

  const filteredRoster = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    return roster.filter(
      (r) =>
        !q ||
        r.subjectName.toLowerCase().includes(q) ||
        r.subtitle.toLowerCase().includes(q) ||
        r.projectName.toLowerCase().includes(q) ||
        r.subjectType.toLowerCase().includes(q),
    );
  }, [roster, rosterSearch]);

  const hasUnsavedChanges = useMemo(() => {
    return roster.some((item) => {
      const key = `${item.subjectId}::${item.projectId}`;
      const current = draftStatuses[key] || item.status;
      return item.savedStatus !== current || (draftRemarks[key] || '') !== (item.remarks || '');
    });
  }, [roster, draftStatuses, draftRemarks]);

  const handleSaveAttendance = async () => {
    if (roster.length === 0) return;
    setSavingAtt(true);
    setAttError('');
    const payload = roster.map((item) => {
      const key = `${item.subjectId}::${item.projectId}`;
      return {
        subjectId: item.subjectId,
        subjectType: item.subjectType,
        subjectName: item.subjectName,
        projectId: item.projectId,
        projectName: item.projectName,
        status: draftStatuses[key] || item.status || 'PRESENT',
        remarks: draftRemarks[key] || '',
      };
    });
    const res = await saveAttendanceBulk(selectedDate, payload);
    setSavingAtt(false);
    if (res.ok) {
      await Promise.all([
        loadDateAttendance(selectedDate, projectFilter),
        loadHistory(historyProjectFilter),
      ]);
    } else {
      setAttError(res.message || 'Failed to save attendance.');
    }
  };

  const handleDownloadTodayCsv = async () => {
    setDownloadingCsv(true);
    await downloadAttendanceCsv(selectedDate, projectFilter);
    setDownloadingCsv(false);
  };

  // ─── SITE STAFF DIRECTORY FILTERING ───────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees
      .filter((e) => (statusFilter === 'ALL' ? true : e.attendance === statusFilter))
      .filter(
        (e) =>
          !q ||
          e.name.toLowerCase().includes(q) ||
          e.designation.toLowerCase().includes(q) ||
          e.projectName.toLowerCase().includes(q) ||
          e.city.toLowerCase().includes(q),
      )
      .sort((a, b) => (sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
  }, [employees, search, statusFilter, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const designation = form.designation.trim();
    const department = form.department.trim();
    const city = form.city.trim();
    const phone = form.phone.trim();

    if (name.length < 3 || !hasMinLetters(name, 2)) {
      setFormError('Employee name must be at least 3 characters with letters.');
      return;
    }
    if (designation.length < 2 || !hasMinLetters(designation, 2) || department.length < 2 || !hasMinLetters(department, 2) || city.length < 2) {
      setFormError('Valid designation, department, and city are required.');
      return;
    }
    if (!isValidPhone(phone)) {
      setFormError('Please enter a valid Pakistani phone number (e.g. +92-300-1234567 or 03001234567).');
      return;
    }
    if (!isValidEmail(email)) {
      setFormError('Please enter a valid employee email.');
      return;
    }
    const proj = projects.find((p) => p.id === form.projectId) || projects[0];
    addEmployee({
      ...form,
      name,
      email,
      designation,
      department,
      city,
      phone,
      projectName: proj.name,
    });
    setShowAdd(false);
    setForm(initialForm);
  };

  // ─── CONTRACTOR READ-ONLY "MY ATTENDANCE" VIEW ────────────────────────────
  if (isContractor) {
    const presentDays = historyRecords.filter((r) => r.status === 'PRESENT').length;
    const leaveDays = historyRecords.filter((r) => r.status === 'LEAVE').length;
    const absentDays = historyRecords.filter((r) => r.status === 'ABSENT').length;

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F2942]">My Site Attendance &amp; Projects</h1>
            <p className="text-xs text-slate-500">
              Verified daily attendance marked by your Project Manager in PostgreSQL
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadHistory(historyProjectFilter)}
            disabled={historyLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#0F2942] hover:bg-slate-50 transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${historyLoading ? 'animate-spin' : ''}`} /> Refresh Log
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bt-card-hover bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">Present Days</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{presentDays}</div>
          </div>
          <div className="bt-card-hover bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">Approved Leave</div>
            <div className="text-2xl font-bold text-[#2563EB] mt-1">{leaveDays}</div>
          </div>
          <div className="bt-card-hover bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">Absent Days</div>
            <div className="text-2xl font-bold text-red-600 mt-1">{absentDays}</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <h2 className="font-bold text-sm text-[#0F2942] flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-[#2563EB]" /> My Permanent Attendance Log
            </h2>
            <select
              value={historyProjectFilter}
              onChange={(e) => setHistoryProjectFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium bg-white"
            >
              <option value="ALL">All Assigned Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          {historyLoading ? (
            <div className="p-6 space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-10 rounded-xl bt-skeleton" />
              ))}
            </div>
          ) : historyRecords.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No attendance records have been logged by your Project Manager yet.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-500 uppercase">
                  <th className="p-4">Date</th>
                  <th className="p-4">Project</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Marked By</th>
                  <th className="p-4">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {historyRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#F8FAFC]/60 transition">
                    <td className="p-4 font-bold text-[#0F2942]">{rec.attendanceDate}</td>
                    <td className="p-4 text-slate-700 font-medium">{rec.projectName}</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          rec.status === 'PRESENT'
                            ? 'bg-emerald-100 text-emerald-700'
                            : rec.status === 'LEAVE'
                            ? 'bg-blue-50 text-[#2563EB]'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600">{rec.markedByName}</td>
                    <td className="p-4 text-slate-500">{rec.remarks || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  // ─── PROJECT MANAGER & ADMIN ATTENDANCE MANAGEMENT CONSOLE ────────────────
  const presentRosterCount = roster.filter(
    (r) => (draftStatuses[`${r.subjectId}::${r.projectId}`] || r.status) === 'PRESENT',
  ).length;
  const leaveRosterCount = roster.filter(
    (r) => (draftStatuses[`${r.subjectId}::${r.projectId}`] || r.status) === 'LEAVE',
  ).length;
  const absentRosterCount = roster.filter(
    (r) => (draftStatuses[`${r.subjectId}::${r.projectId}`] || r.status) === 'ABSENT',
  ).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">
            Attendance Management &amp; Site Workforce
          </h1>
          <p className="text-xs text-slate-500">
            Mark daily contractor &amp; staff attendance by date and project — saved permanently in PostgreSQL
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadTodayCsv}
            disabled={downloadingCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F2942] hover:bg-[#1B3B5C] text-white text-xs font-semibold shadow-sm transition disabled:opacity-60"
          >
            <Download className="h-4 w-4 text-[#2563EB]" />
            {downloadingCsv ? 'Exporting...' : "Download Today's Attendance"}
          </button>
          <button
            onClick={() => {
              setFormError('');
              setShowAdd(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition"
          >
            <Plus className="h-4 w-4" /> Register Employee
          </button>
        </div>
      </div>

      {/* ─── SECTION 1: DATE-WISE PERMANENT ATTENDANCE REGISTER ─────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-[#F8FAFC] to-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200">
              <Calendar className="h-4 w-4 text-[#2563EB]" />
              <label htmlFor="att-date-picker" className="text-[11px] font-bold text-slate-500">
                Date:
              </label>
              <input
                id="att-date-picker"
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="text-xs font-bold text-[#0F2942] focus:outline-none bg-transparent"
              />
            </div>

            <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                aria-label="Filter attendance by project"
                className="text-xs font-semibold text-[#0F2942] bg-transparent focus:outline-none"
              >
                <option value="ALL">All Projects</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="relative min-w-[200px]">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={rosterSearch}
                onChange={(e) => setRosterSearch(e.target.value)}
                placeholder="Filter contractors / staff..."
                className="pl-8 pr-7 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
              {rosterSearch && (
                <button
                  type="button"
                  onClick={() => setRosterSearch('')}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                  aria-label="Clear roster filter"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="text-emerald-600">Present: {presentRosterCount}</span>
              <span className="text-[#2563EB]">Leave: {leaveRosterCount}</span>
              <span className="text-red-600">Absent: {absentRosterCount}</span>
            </div>

            <button
              type="button"
              onClick={handleSaveAttendance}
              disabled={savingAtt || attLoading || roster.length === 0}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-sm transition active:scale-[0.98] disabled:opacity-50 ${
                hasUnsavedChanges
                  ? 'bg-[#2563EB] hover:bg-[#1D4ED8]'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              <Save className="h-3.5 w-3.5" />
              {savingAtt ? 'Saving...' : hasUnsavedChanges ? 'Save Attendance *' : 'Save Attendance'}
            </button>
          </div>
        </div>

        {attError && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
            {attError}
          </div>
        )}

        <div className="overflow-x-auto">
          {attLoading ? (
            <div className="p-6 space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-12 rounded-xl bt-skeleton" />
              ))}
            </div>
          ) : filteredRoster.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No active contractors or employees matched for {selectedDate}.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-500 uppercase">
                  <th className="p-4">Contractor / Employee</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Assigned Project</th>
                  <th className="p-4">Record State</th>
                  <th className="p-4">Mark Attendance ({selectedDate})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRoster.map((item) => {
                  const key = `${item.subjectId}::${item.projectId}`;
                  const currentStatus = draftStatuses[key] || item.status || 'PRESENT';
                  const isSavedMatch = item.savedStatus === currentStatus;

                  return (
                    <tr key={key} className="hover:bg-[#F8FAFC]/70 transition">
                      <td className="p-4">
                        <div className="font-bold text-[#0F2942] flex items-center gap-1.5">
                          {item.subjectType === 'CONTRACTOR' ? (
                            <HardHat className="h-3.5 w-3.5 text-[#2563EB]" />
                          ) : (
                            <Users className="h-3.5 w-3.5 text-slate-400" />
                          )}
                          {item.subjectName}
                        </div>
                        <div className="text-[11px] text-slate-400">{item.subtitle}</div>
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.subjectType === 'CONTRACTOR'
                              ? 'bg-blue-50 text-[#2563EB]'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {item.subjectType}
                        </span>
                      </td>
                      <td className="p-4 font-medium text-slate-700">
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5 text-slate-400" />
                          {item.projectName}
                        </span>
                      </td>
                      <td className="p-4">
                        {item.savedStatus ? (
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                              isSavedMatch ? 'text-emerald-600' : 'text-amber-600'
                            }`}
                          >
                            {isSavedMatch ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" /> Saved ({item.savedStatus})
                              </>
                            ) : (
                              <>
                                <Clock className="h-3.5 w-3.5" /> Unsaved edit
                              </>
                            )}
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Not marked yet</span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1">
                          {(['PRESENT', 'ABSENT', 'LEAVE'] as AttendanceMarkStatus[]).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() =>
                                setDraftStatuses((prev) => ({ ...prev, [key]: st }))
                              }
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                                currentStatus === st
                                  ? st === 'PRESENT'
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : st === 'LEAVE'
                                    ? 'bg-[#2563EB] text-white shadow-sm'
                                    : 'bg-red-500 text-white shadow-sm'
                                  : 'text-slate-500 hover:text-slate-800'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ─── SECTION 2: PERMANENT ATTENDANCE HISTORY LOG ────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC]">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#2563EB]" />
            <h2 className="font-bold text-sm text-[#0F2942]">
              Permanent Attendance History ({historyRecords.length} saved records)
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={historyProjectFilter}
              onChange={(e) => setHistoryProjectFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium"
            >
              <option value="ALL">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => loadHistory(historyProjectFilter)}
              disabled={historyLoading}
              className="p-2 rounded-xl border border-slate-200 bg-white text-[#0F2942] hover:bg-slate-50"
              title="Refresh attendance history"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${historyLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-96 overflow-y-auto">
          {historyRecords.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No saved attendance history yet. Select a date above and click &ldquo;Save Attendance&rdquo;.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-white border-b border-slate-200 text-slate-500 uppercase">
                <tr>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Personnel</th>
                  <th className="p-3.5">Type</th>
                  <th className="p-3.5">Project</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Marked By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {historyRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#F8FAFC]/60 transition">
                    <td className="p-3.5 font-bold text-[#0F2942] whitespace-nowrap">{rec.attendanceDate}</td>
                    <td className="p-3.5 font-semibold text-slate-700">{rec.subjectName}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          rec.subjectType === 'CONTRACTOR'
                            ? 'bg-blue-50 text-[#2563EB]'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {rec.subjectType}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-600">{rec.projectName}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          rec.status === 'PRESENT'
                            ? 'bg-emerald-100 text-emerald-700'
                            : rec.status === 'LEAVE'
                            ? 'bg-blue-50 text-[#2563EB]'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-500">{rec.markedByName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ─── SECTION 3: SITE STAFF DIRECTORY (Preserved) ────────────────────── */}
      <div className="space-y-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search staff by name, role, city, or project..."
                className="w-full pl-9 pr-7 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as any);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="ALL">All Attendance</option>
              <option value="PRESENT">Present</option>
              <option value="ON_LEAVE">On Leave</option>
              <option value="ABSENT">Absent</option>
            </select>
            {(statusFilter !== 'ALL' || search) && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('ALL');
                  setSearch('');
                  setPage(1);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => refreshAllData()}
              disabled={dataLoading}
              className="p-2 rounded-xl border border-slate-200 text-[#0F2942] hover:bg-slate-50"
              title="Refresh from PostgreSQL"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="text-emerald-600 flex items-center gap-1">
              <UserCheck className="h-4 w-4" /> Present: {employees.filter((e) => e.attendance === 'PRESENT').length}
            </span>
            <span className="text-amber-600">On Leave: {employees.filter((e) => e.attendance === 'ON_LEAVE').length}</span>
            <span className="text-red-600">Absent: {employees.filter((e) => e.attendance === 'ABSENT').length}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
          {paginated.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-500">No employees match your criteria.</p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('ALL');
                  setSearch('');
                }}
                className="px-4 py-1.5 rounded-lg bg-[#0F2942] text-white text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase bg-[#F8FAFC]">
                  <th className="p-4">
                    <button type="button" onClick={() => setSortAsc(!sortAsc)} className="inline-flex items-center gap-1 hover:text-[#0F2942]">
                      Employee <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="p-4">Designation</th>
                  <th className="p-4">Assigned Project</th>
                  <th className="p-4">City / Phone</th>
                  <th className="p-4">Today Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[#F8FAFC]/60 transition">
                    <td className="p-4">
                      <div className="font-bold text-[#0F2942]">{emp.name}</div>
                      <div className="text-slate-400">{emp.email}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-medium">{emp.designation}</div>
                      <div className="text-slate-400">{emp.department}</div>
                    </td>
                    <td className="p-4 font-medium text-slate-700">{emp.projectName}</td>
                    <td className="p-4 text-slate-600">
                      <div>{emp.city}</div>
                      <div>{emp.phone}</div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          emp.attendance === 'PRESENT'
                            ? 'bg-emerald-100 text-emerald-700'
                            : emp.attendance === 'ON_LEAVE'
                            ? 'bg-blue-50 text-[#2563EB]'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {emp.attendance.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {filtered.length > 0 && (
            <div className="px-4 py-3 border-t border-slate-100 bg-[#F8FAFC] flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({filtered.length} staff)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bt-modal-enter bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-[#0F2942]">Add Site Employee</h2>
              <button onClick={() => setShowAdd(false)} aria-label="Close modal">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            {formError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{formError}</div>
            )}
            <form onSubmit={handleAdd} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Full Name *</label>
                <input
                  required
                  maxLength={120}
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Designation *</label>
                  <input
                    required
                    placeholder="Designation"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Department *</label>
                  <input
                    required
                    placeholder="Department"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Assigned Project *</label>
                <select
                  value={form.projectId}
                  onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">City *</label>
                  <input
                    required
                    placeholder="City"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Phone *</label>
                  <input
                    required
                    type="tel"
                    inputMode="tel"
                    maxLength={16}
                    placeholder="+92-300-1234567"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: sanitizePhoneInput(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Email *</label>
                <input
                  required
                  type="email"
                  placeholder="name@buildtrack.pk"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setForm(initialForm)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Reset
                </button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8]">
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
