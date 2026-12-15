import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';
import { hasMinLetters, isValidEmail, isValidPhone, sanitizePhoneInput } from '../../utils/validation';
import {
  AlertCircle,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  HardHat,
  MessageSquare,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';

interface RegistrationRequest {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  city?: string;
  designation?: string;
  companyName?: string;
  pecLicense?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminComment?: string;
  reviewedAt?: string;
  createdAt: string;
}

export const UserManagementPage: React.FC = () => {
  const { users, addUser, toggleUserStatus, token, apiOnline, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'users' | 'requests'>('requests');
  const [requestFilter, setRequestFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');
  const [statusLoadingId, setStatusLoadingId] = useState<string | null>(null);
  
  const [requests, setRequests] = useState<RegistrationRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Modal for Approve/Reject comment
  const [modalRequest, setModalRequest] = useState<{ id: string; name: string; type: 'APPROVE' | 'REJECT' } | null>(null);
  const [adminComment, setAdminComment] = useState('');

  // Add User manual provision
  const [showAdd, setShowAdd] = useState(false);
  const [provisionError, setProvisionError] = useState<string | null>(null);
  const initialUserForm = {
    name: '',
    email: '',
    role: 'PROJECT_MANAGER' as Role,
    city: 'Islamabad',
    phone: '+92-300-',
    designation: 'Project Engineer',
  };
  const [form, setForm] = useState(initialUserForm);

  const fetchRequests = async () => {
    if (!token) return;
    setLoadingRequests(true);
    try {
      const res = await fetch('/api/auth/registration-requests', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setRequests(data);
        }
      }
    } catch {
      // offline
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [token, apiOnline]);

  const handleAction = async (requestId: string, action: 'APPROVE' | 'REJECT', comment?: string) => {
    if (!token) return;
    setActionLoading(requestId);
    setActionError(null);
    setActionSuccess(null);

    const endpoint = action === 'APPROVE'
      ? `/api/auth/registration-requests/${requestId}/approve`
      : `/api/auth/registration-requests/${requestId}/reject`;

    try {
      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ comment: comment || (action === 'APPROVE' ? 'Approved by Admin' : 'Rejected by Admin') }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.message || `Failed to ${action.toLowerCase()} request`);
      } else {
        setActionSuccess(data.message || `Request ${action.toLowerCase()}d successfully!`);
        // Refresh requests list
        await fetchRequests();
      }
    } catch {
      setActionError(`Network error while trying to ${action.toLowerCase()} request`);
    } finally {
      setActionLoading(null);
      setModalRequest(null);
      setAdminComment('');
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setProvisionError(null);
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const designation = form.designation.trim();
    const city = form.city.trim();
    const phone = form.phone.trim();

    if (name.length < 3 || !hasMinLetters(name, 2)) {
      setProvisionError('Full name must be at least 3 characters with letters.');
      return;
    }
    if (!isValidEmail(email)) {
      setProvisionError('Please enter a valid email address.');
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === email)) {
      setProvisionError('A user with this email already exists.');
      return;
    }
    if (designation.length < 2 || !hasMinLetters(designation, 2) || city.length < 2 || !hasMinLetters(city, 2)) {
      setProvisionError('Valid designation and city are required.');
      return;
    }
    if (!isValidPhone(phone)) {
      setProvisionError('Please enter a valid Pakistani phone number (e.g. +92-300-1234567 or 03001234567).');
      return;
    }

    addUser({ ...form, name, email, designation, city, phone });
    setShowAdd(false);
    setForm(initialUserForm);
  };

  const pendingRequests = requests.filter((r) => r.status === 'PENDING');
  const filteredRequests = requests.filter((r) => requestFilter === 'ALL' || r.status === requestFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">User Management &amp; Approvals</h1>
          <p className="text-xs text-slate-500">
            Review registration requests, approve Contractors / Project Managers, and manage active accounts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeTab === 'requests' && (
            <button
              onClick={fetchRequests}
              disabled={loadingRequests}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F2942] text-xs font-semibold transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingRequests ? 'animate-spin' : ''}`} /> Refresh
            </button>
          )}
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold shadow-sm hover:bg-[#1D4ED8] transition"
          >
            <Plus className="h-4 w-4" /> Provision User
          </button>
        </div>
      </div>

      {/* Alerts */}
      {actionSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess(null)}><X className="h-4 w-4" /></button>
        </div>
      )}
      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button onClick={() => setActionError(null)}><X className="h-4 w-4" /></button>
        </div>
      )}

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-slate-200 gap-4 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('requests')}
          className={`pb-3 relative flex items-center gap-2 transition ${
            activeTab === 'requests'
              ? 'text-[#2563EB] border-b-2 border-[#2563EB]'
              : 'text-slate-500 hover:text-[#0F2942]'
          }`}
        >
          <FileCheck2 className="h-4 w-4" />
          <span>Registration Requests</span>
          {pendingRequests.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold">
              {pendingRequests.length} PENDING
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 relative flex items-center gap-2 transition ${
            activeTab === 'users'
              ? 'text-[#2563EB] border-b-2 border-[#2563EB]'
              : 'text-slate-500 hover:text-[#0F2942]'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Active Database Users</span>
          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px]">
            {users.length}
          </span>
        </button>
      </div>

      {/* ─── TAB 1: REGISTRATION REQUESTS ──────────────────────────────────── */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          {/* Sub-filters */}
          <div className="flex items-center gap-2">
            {(['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setRequestFilter(filter)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  requestFilter === filter
                    ? 'bg-[#0F2942] text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {filter === 'PENDING' && `⏳ Pending Review (${pendingRequests.length})`}
                {filter === 'APPROVED' && '✅ Approved History'}
                {filter === 'REJECTED' && '❌ Rejected History'}
                {filter === 'ALL' && `All Records (${requests.length})`}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            {filteredRequests.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <Clock className="h-10 w-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-semibold">No {requestFilter.toLowerCase()} registration requests found.</p>
                <p className="text-xs text-slate-400 mt-1">
                  When new Contractors or Project Managers register on the website, their requests will appear here for Admin review.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-500 uppercase tracking-wider">
                      <th className="p-4">Applicant &amp; Company</th>
                      <th className="p-4">Contact</th>
                      <th className="p-4">Requested Role</th>
                      <th className="p-4">Location / PEC</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Requested Date</th>
                      <th className="p-4 text-right">Admin Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRequests.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/60 transition">
                        <td className="p-4">
                          <div className="font-bold text-[#0F2942] flex items-center gap-1.5">
                            {r.role === 'CONTRACTOR' ? <HardHat className="h-3.5 w-3.5 text-[#2563EB]" /> : <UserCheck className="h-3.5 w-3.5 text-blue-600" />}
                            {r.name}
                          </div>
                          {r.companyName && (
                            <div className="text-slate-500 text-[11px] flex items-center gap-1 mt-0.5">
                              <Building2 className="h-3 w-3 text-slate-400" /> {r.companyName}
                            </div>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="text-slate-700 font-medium">{r.email}</div>
                          <div className="text-slate-400 text-[11px]">{r.phone || 'N/A'}</div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            r.role === 'CONTRACTOR'
                              ? 'bg-blue-50 text-[#2563EB]'
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {r.role.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="text-slate-700">{r.city || 'Islamabad'}</div>
                          {r.pecLicense && (
                            <div className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded mt-0.5 inline-block">
                              PEC: {r.pecLicense}
                            </div>
                          )}
                        </td>
                        <td className="p-4">
                          {r.status === 'PENDING' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-[10px] font-bold">
                              <Clock className="h-3 w-3" /> PENDING
                            </span>
                          )}
                          {r.status === 'APPROVED' && (
                            <div>
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                <CheckCircle2 className="h-3 w-3" /> APPROVED
                              </span>
                              {r.adminComment && (
                                <div className="text-[10px] text-slate-400 mt-1 italic">"{r.adminComment}"</div>
                              )}
                            </div>
                          )}
                          {r.status === 'REJECTED' && (
                            <div>
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-100 text-red-800 text-[10px] font-bold">
                                <XCircle className="h-3 w-3" /> REJECTED
                              </span>
                              {r.adminComment && (
                                <div className="text-[10px] text-slate-400 mt-1 italic">"{r.adminComment}"</div>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="p-4 text-slate-500 text-[11px]">
                          {new Date(r.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="p-4 text-right">
                          {r.status === 'PENDING' ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setModalRequest({ id: r.id, name: r.name, type: 'APPROVE' })}
                                disabled={actionLoading === r.id}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] transition disabled:opacity-50"
                              >
                                <Check className="h-3.5 w-3.5" /> Approve
                              </button>
                              <button
                                onClick={() => setModalRequest({ id: r.id, name: r.name, type: 'REJECT' })}
                                disabled={actionLoading === r.id}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-[11px] transition disabled:opacity-50"
                              >
                                <X className="h-3.5 w-3.5" /> Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[11px] italic">Archived in DB</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── TAB 2: ACTIVE USERS ───────────────────────────────────────────── */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* Company Structure Banner (1 Admin -> 1 Active PM -> Multiple Contractors, Multi-PM Ready) */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-bold text-[#0F2942]">Company Hierarchy:</span>
              <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 font-semibold">
                {users.filter((u) => u.role === 'ADMIN' && u.status === 'ACTIVE').length} Admin
              </span>
              <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 font-semibold">
                {users.filter((u) => u.role === 'PROJECT_MANAGER' && u.status === 'ACTIVE').length} Active PM(s)
              </span>
              <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] font-semibold">
                {users.filter((u) => u.role === 'CONTRACTOR' && u.status === 'ACTIVE').length} Active Contractors
              </span>
            </div>
            <span className="text-[11px] text-slate-500">
              {users.filter((u) => u.role === 'PROJECT_MANAGER' && u.status === 'ACTIVE').length > 1
                ? 'Multi-PM mode active: each PM only sees projects, contractors & PRs assigned to them.'
                : 'Single-PM mode active: your active Project Manager manages all projects, contractors, PRs & attendance.'}
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-500 uppercase tracking-wider">
                  <th className="p-4">Name &amp; Designation</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">City / Phone</th>
                  <th className="p-4">Account Status</th>
                  <th className="p-4 text-right">Access Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isActive = u.status === 'ACTIVE';
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/60 transition">
                      <td className="p-4">
                        <div className="font-bold text-[#0F2942]">{u.name}</div>
                        <div className="text-slate-400 text-[11px]">{u.designation}</div>
                      </td>
                      <td className="p-4 text-slate-600 font-medium">{u.email}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          u.role === 'ADMIN'
                            ? 'bg-purple-100 text-purple-800'
                            : u.role === 'PROJECT_MANAGER'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-blue-50 text-[#2563EB]'
                        }`}>
                          {u.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600">{u.city} • {u.phone}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                          isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {isActive ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />} {u.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {u.role !== 'ADMIN' ? (
                          <button
                            type="button"
                            disabled={statusLoadingId === u.id}
                            onClick={async () => {
                              setStatusLoadingId(u.id);
                              await toggleUserStatus(u.id, isActive ? 'INACTIVE' : 'ACTIVE');
                              setStatusLoadingId(null);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition disabled:opacity-50 ${
                              isActive
                                ? 'bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            }`}
                          >
                            {statusLoadingId === u.id ? 'Updating...' : isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Primary Admin</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── MODAL: APPROVE / REJECT CONFIRMATION ──────────────────────────── */}
      {modalRequest && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-[#0F2942] text-base flex items-center gap-2">
                {modalRequest.type === 'APPROVE' ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    Approve Registration Request
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-5 w-5 text-red-600" />
                    Reject Registration Request
                  </>
                )}
              </h2>
              <button onClick={() => setModalRequest(null)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {modalRequest.type === 'APPROVE' ? (
                <>
                  Approving <strong>{modalRequest.name}</strong> will create their active account in the database.
                  They will immediately be able to log in to BuildTrack Pakistan.
                </>
              ) : (
                <>
                  Rejecting <strong>{modalRequest.name}</strong> will prevent them from logging in.
                  The request record will remain stored in the database with <strong>REJECTED</strong> status.
                </>
              )}
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Admin Note / Comment (Optional)
              </label>
              <textarea
                rows={3}
                value={adminComment}
                onChange={(e) => setAdminComment(e.target.value)}
                placeholder={modalRequest.type === 'APPROVE' ? 'e.g., PEC verified C-2 contractor' : 'e.g., Incomplete PEC license documents'}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setModalRequest(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading === modalRequest.id}
                onClick={() => handleAction(modalRequest.id, modalRequest.type, adminComment)}
                className={`px-4 py-2 rounded-xl text-white text-xs font-semibold transition ${
                  modalRequest.type === 'APPROVE'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {actionLoading === modalRequest.id ? 'Processing...' : modalRequest.type === 'APPROVE' ? 'Confirm Approval' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL: PROVISION NEW USER MANUALLY ────────────────────────────── */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-[#0F2942]">Provision New User (Admin Direct)</h2>
              <button type="button" onClick={() => { setShowAdd(false); setProvisionError(null); }} aria-label="Close modal"><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            {provisionError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{provisionError}</div>
            )}
            <form onSubmit={handleAdd} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Full Name <span className="text-red-500">*</span></label>
                <input required maxLength={100} placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Email Address <span className="text-red-500">*</span></label>
                <input required maxLength={120} type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Role <span className="text-red-500">*</span></label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                  <option value="PROJECT_MANAGER">Project Manager</option>
                  <option value="CONTRACTOR">Contractor</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Designation <span className="text-red-500">*</span></label>
                <input required maxLength={80} placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">City <span className="text-red-500">*</span></label>
                  <input required maxLength={60} placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Phone <span className="text-red-500">*</span></label>
                  <input required type="tel" inputMode="tel" maxLength={16} placeholder="+92-300-1234567" value={form.phone} onChange={(e) => setForm({ ...form, phone: sanitizePhoneInput(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div className="flex gap-2 mt-2">
                <button type="button" onClick={() => { setForm(initialUserForm); setProvisionError(null); }} className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Reset</button>
                <button type="button" onClick={() => { setShowAdd(false); setProvisionError(null); }} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8] transition">
                  Create &amp; Provision User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const { user, showToast, uploadFile, updateUserAvatar } = useApp();
  const [saved, setSaved] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const isAdmin = user?.role === 'ADMIN';

  const handleAvatarUpload = async (file?: File) => {
    if (!file) return;
    setUploadingAvatar(true);
    const uploaded = await uploadFile(file);
    if (uploaded?.url) {
      await updateUserAvatar(uploaded.url);
    }
    setUploadingAvatar(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2942]">
          {isAdmin ? 'Platform & Governance Settings' : 'My Account Profile'}
        </h1>
        <p className="text-xs text-slate-500">
          {isAdmin
            ? 'Configure BuildTrack Pakistan preferences, profile photo & PEC compliance defaults (Admin Only)'
            : 'Update your profile picture and inspect your verified BuildTrack account permissions'}
        </p>
      </div>

      {saved && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> Settings updated successfully.
        </div>
      )}

      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-4">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-16 w-16 rounded-full object-cover ring-2 ring-amber-400/50 shadow-sm"
              />
            ) : (
              <div className="h-16 w-16 rounded-full bg-[#0F2942] text-white flex items-center justify-center text-lg font-bold ring-2 ring-blue-100">
                {user?.name.split(' ').slice(0, 2).map((n) => n[0]).join('')}
              </div>
            )}
            <div>
              <div className="font-bold text-[#0F2942] text-base">{user?.name}</div>
              <div className="text-xs text-slate-500">{user?.email} • {user?.role.replace('_', ' ')}</div>
              <p className="text-[11px] text-slate-400 mt-0.5">Saved permanently in PostgreSQL profile</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1526] hover:bg-[#172A4A] text-white text-xs font-semibold cursor-pointer transition bt-btn">
              <Camera className="h-3.5 w-3.5 text-amber-400" />
              {uploadingAvatar ? 'Uploading...' : user?.avatarUrl ? 'Change Photo' : 'Upload Photo'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
              />
            </label>
            {user?.avatarUrl && (
              <button
                type="button"
                onClick={() => updateUserAvatar('')}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
                title="Remove Profile Photo"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            )}
          </div>
        </div>

        {isAdmin ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Organization Name</label>
                <input defaultValue="BuildTrack Pakistan (Pvt) Ltd" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Default Currency &amp; Format</label>
                <input defaultValue="PKR (Crore / Lac)" readOnly className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC]" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">PEC Verification Mode</label>
                <input defaultValue="Strict C-A / C-1 / C-2 Registry" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">AI Delay Alert Threshold</label>
                <input defaultValue="> 5% Planned vs Actual Variance" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
            </div>

            <button
              onClick={() => { setSaved(true); showToast('success', 'Platform configuration saved.'); }}
              className="px-5 py-2.5 rounded-xl bg-[#0F2942] text-white text-xs font-semibold hover:bg-[#1B3B5C] inline-flex items-center gap-2"
            >
              <ShieldCheck className="h-4 w-4 text-[#2563EB]" /> Save Configuration
            </button>
          </>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-600 block mb-1">Full Name</label>
              <input value={user?.name || ''} readOnly className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC]" />
            </div>
            <div>
              <label className="font-semibold text-slate-600 block mb-1">Assigned Role</label>
              <input value={user?.role.replace('_', ' ') || ''} readOnly className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC]" />
            </div>
            <div>
              <label className="font-semibold text-slate-600 block mb-1">City</label>
              <input value={user?.city || 'Islamabad'} readOnly className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC]" />
            </div>
            <div>
              <label className="font-semibold text-slate-600 block mb-1">Contact Phone</label>
              <input value={user?.phone || '+92-300-0000000'} readOnly className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC]" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
