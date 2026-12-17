import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatPKR } from '../../data/mockData';
import { ProjectCategory, ProjectStatus } from '../../types';
import { AnimatedProgress, AnimatedValue } from '../../components/Motion';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Camera,
  MapPin,
  Pencil,
  Plus,
  Save,
  Search,
  Upload,
  X,
} from 'lucide-react';

export const ProjectsListPage: React.FC = () => {
  const { projects, contractors, users, addProject, uploadFile, user, showToast } = useApp();
  const activePms = users.filter((u) => u.role === 'PROJECT_MANAGER' && u.status === 'ACTIVE');
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [catFilter, setCatFilter] = useState<'ALL' | ProjectCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProjectStatus>('ALL');
  const [showAdd, setShowAdd] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const initialProjectForm = {
    name: '',
    description: '',
    location: '',
    city: 'Islamabad',
    category: 'COMMERCIAL' as ProjectCategory,
    status: 'IN_PROGRESS' as ProjectStatus,
    actualProgress: '25',
    plannedProgress: '30',
    imageUrl: '/images/hero-site.jpg',
    managerId: activePms[0]?.id || '',
    managerName: activePms[0]?.name || 'Engr. Ayesha Siddiqui',
    contractorName: contractors[0]?.companyName || 'Habib Construction Services (Pvt) Ltd',
    startDate: '2026-12-01',
    deadline: '2028-06-30',
    budgetPKR: '850000000',
  };
  const [form, setForm] = useState(initialProjectForm);

  const filtered = projects.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q) ||
      p.contractorName.toLowerCase().includes(q);
    const matchesCat = catFilter === 'ALL' || p.category === catFilter;
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchesQ && matchesCat && matchesStatus;
  });

  const handleResetFilters = () => {
    setSearch('');
    setCatFilter('ALL');
    setStatusFilter('ALL');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const name = form.name.trim();
    const location = form.location.trim();
    const managerName = form.managerName.trim();
    const description = form.description.trim();
    const budget = Number(form.budgetPKR);

    if (name.length < 5 || !/[a-zA-Z]{2,}/.test(name)) {
      setFormError('Project name must be at least 5 characters with letters.');
      return;
    }
    if (location.length < 3 || !/[a-zA-Z]{2,}/.test(location)) {
      setFormError('Site location must be at least 3 characters with letters.');
      return;
    }
    if (managerName.length < 3 || !/[a-zA-Z]{2,}/.test(managerName)) {
      setFormError('Valid Project Manager name is required.');
      return;
    }
    if (!Number.isFinite(budget) || budget <= 0) {
      setFormError('Budget (PKR) must be a positive number.');
      return;
    }
    if (form.deadline < form.startDate) {
      setFormError('Project deadline cannot be earlier than the start date.');
      return;
    }
    if (description.length < 10) {
      setFormError('Description must be at least 10 characters.');
      return;
    }

    const actualProgress = Number(form.actualProgress);
    const plannedProgress = Number(form.plannedProgress);
    if (!Number.isFinite(actualProgress) || actualProgress < 0 || actualProgress > 100) {
      setFormError('Actual completion percentage must be between 0 and 100.');
      return;
    }
    if (!Number.isFinite(plannedProgress) || plannedProgress < 0 || plannedProgress > 100) {
      setFormError('Planned completion percentage must be between 0 and 100.');
      return;
    }

    const finalActual = form.status === 'COMPLETED' ? 100 : Math.round(actualProgress);

    addProject({
      code: `BT-${form.city.slice(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`,
      name,
      description,
      location,
      city: form.city,
      category: form.category,
      status: form.status,
      managerId: form.managerId || undefined,
      managerName,
      contractorName: form.contractorName,
      startDate: form.startDate,
      deadline: form.deadline,
      completionDate: form.status === 'COMPLETED' ? new Date().toISOString().slice(0, 10) : null,
      budgetPKR: budget,
      spentPKR: 0,
      plannedProgress: Math.round(plannedProgress),
      actualProgress: finalActual,
      imageUrl:
        form.imageUrl ||
        (form.category === 'RESIDENTIAL'
          ? '/images/project-lahore-villas.jpg'
          : form.category === 'INFRASTRUCTURE'
          ? '/images/project-infra-flyover.jpg'
          : '/images/hero-site.jpg'),
    });
    showToast('success', `Project "${name}" created.`);
    setShowAdd(false);
    setForm(initialProjectForm);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Projects Portfolio</h1>
          <p className="text-xs text-slate-500">Manage Pakistani commercial, residential &amp; infrastructure sites</p>
        </div>
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-sm transition"
          >
            <Plus className="h-4 w-4" /> Add Project
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by project name, city, or contractor..."
            aria-label="Search projects"
            className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear project search"
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-[#0F2942]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as any)}
            aria-label="Filter by category"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white"
          >
            <option value="ALL">All Categories</option>
            <option value="COMMERCIAL">Commercial</option>
            <option value="RESIDENTIAL">Residential</option>
            <option value="INFRASTRUCTURE">Infrastructure</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            aria-label="Filter by status"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DELAYED">Delayed</option>
            <option value="COMPLETED">Completed</option>
          </select>
          {(search || catFilter !== 'ALL' || statusFilter !== 'ALL') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F2942] text-xs font-semibold"
            >
              Reset Filters
            </button>
          )}
          <span className="text-[11px] font-medium text-slate-500 px-1">
            {filtered.length} of {projects.length} shown
          </span>
        </div>
      </div>

      {/* Project Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-[#0F2942]">No matching construction projects</p>
          <p className="text-xs text-slate-500">Adjust your search keywords or reset category/status filters.</p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-semibold hover:bg-[#1B3B5C]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 bt-stagger">
        {filtered.map((p) => (
          <Link
            key={p.id}
            to={`/app/projects/${p.id}`}
            className="bt-card-hover group bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm flex flex-col"
          >
            <div className="relative h-44 overflow-hidden">
              <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#0F2942]/90 text-white">
                {p.code} • {p.category}
              </span>
              <span
                className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                  p.status === 'COMPLETED'
                    ? 'bg-emerald-500 text-white'
                    : p.status === 'DELAYED'
                    ? 'bg-red-500 text-white'
                    : 'bg-[#2563EB] text-white'
                }`}
              >
                {p.status.replace('_', ' ')}
              </span>
            </div>
            <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1 mb-1">
                  <MapPin className="h-3.5 w-3.5 text-[#2563EB]" /> {p.location}, {p.city}
                </div>
                <h3 className="font-bold text-[#0F2942] group-hover:text-[#2563EB] transition">
                  {p.name}
                </h3>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{p.description}</p>
              </div>
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Budget: <strong className="text-[#0F2942]">{formatPKR(p.budgetPKR)}</strong></span>
                  <span className="font-bold text-[#2563EB]"><AnimatedValue value={`${p.actualProgress}%`} duration={750} /></span>
                </div>
                <AnimatedProgress percent={p.actualProgress} />
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>PM: {p.managerName}</span>
                  <span>Due: {p.deadline}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
      )}

      {/* Add Project Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bt-modal-enter bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0F2942]">Create New Project</h2>
              <button type="button" onClick={() => { setShowAdd(false); setFormError(null); }} aria-label="Close modal" className="p-1 text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            {formError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{formError}</div>
            )}
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Project Name <span className="text-red-500">*</span></label>
                <input required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Gulberg Corporate Heights" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">City <span className="text-red-500">*</span></label>
                  <select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    <option>Islamabad</option><option>Lahore</option><option>Karachi</option><option>Rawalpindi</option><option>Multan</option><option>Peshawar</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Category <span className="text-red-500">*</span></label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ProjectCategory })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    <option value="COMMERCIAL">Commercial</option>
                    <option value="RESIDENTIAL">Residential</option>
                    <option value="INFRASTRUCTURE">Infrastructure</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Site Location <span className="text-red-500">*</span></label>
                <input required maxLength={150} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. MM Alam Road, Gulberg III" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Project Manager <span className="text-red-500">*</span></label>
                  {activePms.length > 0 ? (
                    <select
                      value={form.managerId || activePms[0].id}
                      onChange={(e) => {
                        const chosen = activePms.find((pm) => pm.id === e.target.value);
                        setForm({ ...form, managerId: e.target.value, managerName: chosen?.name || form.managerName });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    >
                      {activePms.map((pm) => (
                        <option key={pm.id} value={pm.id}>
                          {pm.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input required maxLength={80} value={form.managerName} onChange={(e) => setForm({ ...form, managerName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  )}
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Budget (PKR) <span className="text-red-500">*</span></label>
                  <input required min={1000} type="number" value={form.budgetPKR} onChange={(e) => setForm({ ...form, budgetPKR: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Assigned PEC Contractor</label>
                <select value={form.contractorName} onChange={(e) => setForm({ ...form, contractorName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                  {contractors.map((c) => <option key={c.id}>{c.companyName}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Project Status <span className="text-red-500">*</span></label>
                  <select
                    value={form.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as ProjectStatus;
                      setForm({
                        ...form,
                        status: nextStatus,
                        actualProgress: nextStatus === 'COMPLETED' ? '100' : form.actualProgress,
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="PLANNING">Planning</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="DELAYED">Delayed</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Completion (%) <span className="text-red-500">*</span></label>
                  <input
                    required
                    type="number"
                    min={0}
                    max={100}
                    value={form.actualProgress}
                    onChange={(e) => setForm({ ...form, actualProgress: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Planned (%)</label>
                  <input
                    required
                    type="number"
                    min={0}
                    max={100}
                    value={form.plannedProgress}
                    onChange={(e) => setForm({ ...form, plannedProgress: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Project Cover Photograph</label>
                <div className="flex items-center gap-3 p-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70">
                  <img
                    src={form.imageUrl}
                    alt="Project preview"
                    className="h-14 w-20 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1526] text-white text-[11px] font-semibold cursor-pointer hover:bg-[#172A4A] transition">
                      <Upload className="h-3.5 w-3.5 text-amber-400" />
                      {uploadingImage ? 'Uploading...' : 'Upload Project Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingImage(true);
                          const uploaded = await uploadFile(file);
                          setUploadingImage(false);
                          if (uploaded?.url) {
                            setForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
                            showToast('success', 'Photo Uploaded', file.name);
                          }
                        }}
                      />
                    </label>
                    <div className="flex flex-wrap gap-1">
                      {[
                        { label: 'Tower', url: '/images/hero-site.jpg' },
                        { label: 'Villas', url: '/images/project-lahore-villas.jpg' },
                        { label: 'Flyover', url: '/images/project-infra-flyover.jpg' },
                      ].map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, imageUrl: preset.url }))}
                          className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                            form.imageUrl === preset.url
                              ? 'bg-blue-50 border-blue-400 text-[#2563EB]'
                              : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100'
                          }`}
                        >
                          <Camera className="h-2.5 w-2.5 inline mr-0.5" /> {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Start Date <span className="text-red-500">*</span></label>
                  <input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Deadline <span className="text-red-500">*</span></label>
                  <input required type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Description <span className="text-red-500">*</span></label>
                <textarea required maxLength={600} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Project scope, structural phases & deliverables..." className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => { setForm(initialProjectForm); setFormError(null); }}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => { setShowAdd(false); setFormError(null); }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold">
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const ProjectDetailDashboard: React.FC = () => {
  const { id } = useParams();
  const { user, users, projects, tasks, milestones, employees, expenses, documents, progressReports, updateProject } = useApp();
  const project = projects.find((p) => p.id === id) || projects[0];
  const [tab, setTab] = useState<'Overview' | 'Tasks' | 'Milestones' | 'Team' | 'Budget' | 'Documents' | 'Reports'>('Overview');

  const isAdmin = user?.role === 'ADMIN';
  const canEditProject = user?.role === 'ADMIN' || user?.role === 'PROJECT_MANAGER';
  const [editingHeader, setEditingHeader] = useState(false);
  const [editStatus, setEditStatus] = useState<ProjectStatus>(project.status);
  const [editDeadline, setEditDeadline] = useState(project.deadline);
  const [editPlanned, setEditPlanned] = useState(String(project.plannedProgress));
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    setEditStatus(project.status);
    setEditDeadline(project.deadline);
    setEditPlanned(String(project.plannedProgress));
    setEditError(null);
  }, [project.id, project.status, project.deadline, project.plannedProgress]);

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    setEditError(null);
    const plannedNum = Number(editPlanned);
    if (!editDeadline) {
      setEditError('Please choose a valid deadline date.');
      return;
    }
    if (project.startDate && editDeadline < project.startDate) {
      setEditError(`Deadline cannot be earlier than start date (${project.startDate}).`);
      return;
    }
    if (!Number.isFinite(plannedNum) || plannedNum < 0 || plannedNum > 100) {
      setEditError('Planned progress (%) must be between 0 and 100.');
      return;
    }
    updateProject(project.id, {
      status: editStatus,
      deadline: editDeadline,
      plannedProgress: Math.round(plannedNum),
    });
    setEditingHeader(false);
  };

  const tabs = isAdmin
    ? (['Overview', 'Tasks', 'Milestones', 'Team', 'Budget', 'Documents', 'Reports'] as const)
    : (['Overview', 'Tasks', 'Milestones', 'Team', 'Documents', 'Reports'] as const);
  const pTasks = tasks.filter((t) => t.projectId === project.id);
  const pMilestones = milestones.filter((m) => m.projectId === project.id);
  const pTeam = employees.filter((e) => e.projectId === project.id);
  const pExpenses = expenses.filter((e) => e.projectId === project.id);
  const pDocs = documents.filter((d) => d.projectId === project.id);
  const pReports = progressReports.filter((r) => r.projectId === project.id);

  return (
    <div className="space-y-6">
      <Link to="/app/projects" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2942] hover:text-[#2563EB]">
        <ArrowLeft className="h-4 w-4" /> Back to Projects
      </Link>

      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row gap-6 items-start">
        <img src={project.imageUrl} alt={project.name} className="w-full lg:w-72 h-44 object-cover rounded-2xl" />
        <div className="flex-1 w-full space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-[#0F2942] text-white text-[10px] font-bold">{project.code}</span>
              <span className="px-2.5 py-1 rounded-full bg-[#2563EB]/15 text-[#2563EB] text-[10px] font-bold">{project.category}</span>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                project.status === 'COMPLETED'
                  ? 'bg-emerald-100 text-emerald-700'
                  : project.status === 'DELAYED'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-slate-100 text-slate-700'
              }`}>
                {project.status.replace('_', ' ')}
              </span>
            </div>
            {canEditProject && (
              <button
                type="button"
                onClick={() => {
                  setEditStatus(project.status);
                  setEditDeadline(project.deadline);
                  setEditPlanned(String(project.plannedProgress));
                  setEditError(null);
                  setEditingHeader((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-blue-50 hover:border-blue-300 text-[#0F2942] text-xs font-semibold transition"
              >
                <Pencil className="h-3.5 w-3.5 text-[#2563EB]" />
                {editingHeader ? 'Close Editor' : 'Edit Status / Schedule'}
              </button>
            )}
          </div>
          <h1 className="text-2xl font-bold text-[#0F2942]">{project.name}</h1>
          <p className="text-xs text-slate-600">{project.description}</p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-2 text-xs">
            <div><span className="text-slate-400 block">Location</span><strong>{project.city}</strong></div>
            <div><span className="text-slate-400 block">Manager</span><strong>{project.managerName}</strong></div>
            <div><span className="text-slate-400 block">Deadline</span><strong>{project.deadline}</strong></div>
            {isAdmin && (
              <div><span className="text-slate-400 block">Budget</span><strong>{formatPKR(project.budgetPKR)}</strong></div>
            )}
            <div><span className="text-slate-400 block">Actual vs Planned</span><strong className="text-[#2563EB]">{project.actualProgress}% / {project.plannedProgress}%</strong></div>
          </div>

          {canEditProject && editingHeader && (
            <form onSubmit={handleSaveSchedule} className="mt-3 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3 text-xs">
              {editError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">{editError}</div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Project Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as ProjectStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-[#0F2942]"
                  >
                    <option value="PLANNING">Planning</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="ON_HOLD">On Hold</option>
                    <option value="DELAYED">Delayed</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Deadline</label>
                  <input
                    type="date"
                    required
                    min={project.startDate}
                    value={editDeadline}
                    onChange={(e) => setEditDeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-[#0F2942]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Planned Progress (%)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={100}
                    value={editPlanned}
                    onChange={(e) => setEditPlanned(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-[#0F2942]"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold transition"
                  >
                    <Save className="h-3.5 w-3.5" /> Save
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEditingHeader(false); setEditError(null); }}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* 7 Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              tab === t ? 'bg-[#0F2942] text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
        {tab === 'Overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="space-y-3">
              <h3 className="font-bold text-[#0F2942]">Execution Summary</h3>
              <p className="text-xs text-slate-600">Contractor: <strong>{project.contractorName}</strong></p>
              <p className="text-xs text-slate-600">Site Address: <strong>{project.location}, {project.city}</strong></p>
              <p className="text-xs text-slate-600">Schedule Window: <strong>{project.startDate} to {project.deadline}</strong></p>
              {isAdmin && users.some((u) => u.role === 'PROJECT_MANAGER') && (
                <div className="pt-2">
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">
                    Assigned Project Manager (Multi-PM Ready)
                  </label>
                  <select
                    value={project.managerId || users.find((u) => u.role === 'PROJECT_MANAGER' && u.status === 'ACTIVE')?.id || ''}
                    onChange={(e) => {
                      const pm = users.find((u) => u.id === e.target.value);
                      if (pm) updateProject(project.id, { managerId: pm.id, managerName: pm.name });
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-[#0F2942]"
                  >
                    {users
                      .filter((u) => u.role === 'PROJECT_MANAGER')
                      .map((pm) => (
                        <option key={pm.id} value={pm.id}>
                          {pm.name} ({pm.status})
                        </option>
                      ))}
                  </select>
                </div>
              )}
            </div>
            {isAdmin ? (
              <div className="space-y-3">
                <h3 className="font-bold text-[#0F2942]">Financial Utilization</h3>
                <p className="text-xs text-slate-600">Allocated: <strong>{formatPKR(project.budgetPKR)}</strong></p>
                <p className="text-xs text-slate-600">Spent to Date: <strong>{formatPKR(project.spentPKR)}</strong></p>
                <p className="text-xs text-slate-600">Remaining: <strong className="text-emerald-600">{formatPKR(project.budgetPKR - project.spentPKR)}</strong></p>
              </div>
            ) : (
              <div className="space-y-3">
                <h3 className="font-bold text-[#0F2942]">Schedule &amp; Progress</h3>
                <p className="text-xs text-slate-600">Planned Baseline: <strong>{project.plannedProgress}%</strong></p>
                <p className="text-xs text-slate-600">Actual Site Progress: <strong className="text-[#2563EB]">{project.actualProgress}%</strong></p>
                <p className="text-xs text-slate-600">Current Status: <strong>{project.status.replace('_', ' ')}</strong></p>
              </div>
            )}
          </div>
        )}

        {tab === 'Tasks' && (
          <div className="space-y-3">
            {pTasks.length === 0 ? <p className="text-xs text-slate-500">No tasks logged for this project yet.</p> : pTasks.map((t) => (
              <div key={t.id} className="p-3 rounded-xl bg-[#F8FAFC] flex justify-between items-center text-xs">
                <div><strong>{t.title}</strong><div className="text-slate-500">{t.assigneeName} • Due {t.deadline}</div></div>
                <span className="px-2.5 py-1 rounded-full bg-[#0F2942] text-white text-[10px] font-bold">{t.status}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'Milestones' && (
          <div className="space-y-3">
            {pMilestones.length === 0 ? <p className="text-xs text-slate-500">No milestones defined yet.</p> : pMilestones.map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-[#F8FAFC] text-xs space-y-1.5">
                <div className="flex justify-between font-bold text-[#0F2942]"><span>{m.phase} — {m.title}</span><span>{m.completion}%</span></div>
                <div className="h-2 bg-slate-200 rounded-full"><div className="h-full bg-[#2563EB] rounded-full" style={{ width: `${m.completion}%` }} /></div>
              </div>
            ))}
          </div>
        )}

        {tab === 'Team' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {pTeam.length === 0 ? <p className="text-xs text-slate-500">No site engineers assigned yet.</p> : pTeam.map((e) => (
              <div key={e.id} className="p-3 rounded-xl border border-slate-200 text-xs">
                <div className="font-bold text-[#0F2942]">{e.name}</div>
                <div className="text-[#2563EB]">{e.designation}</div>
                <div className="text-slate-500 mt-1">{e.phone}</div>
              </div>
            ))}
          </div>
        )}

        {tab === 'Budget' && (
          <div className="space-y-3">
            {pExpenses.length === 0 ? <p className="text-xs text-slate-500">No IPC expenses recorded yet.</p> : pExpenses.map((ex) => (
              <div key={ex.id} className="p-3 rounded-xl bg-[#F8FAFC] flex justify-between text-xs">
                <div><strong>{ex.description}</strong><div className="text-slate-500">{ex.vendor} • {ex.date}</div></div>
                <strong className="text-[#0F2942]">{formatPKR(ex.amountPKR)}</strong>
              </div>
            ))}
          </div>
        )}

        {tab === 'Documents' && (
          <div className="space-y-3">
            {pDocs.length === 0 ? <p className="text-xs text-slate-500">No project documents uploaded yet.</p> : pDocs.map((d) => (
              <div key={d.id} className="p-3 rounded-xl bg-[#F8FAFC] flex justify-between items-center text-xs">
                <div><strong>{d.title}</strong><div className="text-slate-500">{d.fileType} • {d.fileSize}</div></div>
                <span className="text-[#2563EB] font-semibold">{d.uploadedAt}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'Reports' && (
          <div className="space-y-3">
            {pReports.length === 0 ? <p className="text-xs text-slate-500">No site reports submitted yet.</p> : pReports.map((r) => (
              <div key={r.id} className="p-4 rounded-xl bg-[#F8FAFC] flex gap-4 text-xs">
                <img src={r.imageUrl} alt={r.projectName} className="h-16 w-24 rounded-lg object-cover" />
                <div>
                  <div className="font-bold text-[#0F2942]">{r.submittedBy} ({r.completionPct}%)</div>
                  <p className="text-slate-600 mt-1">{r.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
