import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Contractor } from '../../types';
import { hasMinLetters, isValidEmail, isValidNtn, isValidPhone, sanitizeNtnInput, sanitizePhoneInput } from '../../utils/validation';
import { Building, Mail, MapPin, Phone, Plus, Search, ShieldCheck, Star, X } from 'lucide-react';

export const ContractorsPage: React.FC = () => {
  const { user, users, projects, contractors, addContractor, assignContractorManager, showToast } = useApp();
  const [selected, setSelected] = useState<Contractor | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('ALL');
  const [formError, setFormError] = useState<string | null>(null);

  const initialContractorForm = {
    companyName: '',
    contactPerson: '',
    pecLicense: 'PEC-C1/',
    ntn: '',
    specialization: '',
    city: 'Lahore',
    phone: '+92-300-',
    email: '',
    subcontractorsText: '',
    onTimeRate: '92',
    rating: '4.7',
    activeProjects: '1',
  };
  const [form, setForm] = useState(initialContractorForm);

  const cities = Array.from(new Set(contractors.map((c) => c.city)));
  const filtered = contractors.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      c.companyName.toLowerCase().includes(q) ||
      c.contactPerson.toLowerCase().includes(q) ||
      c.pecLicense.toLowerCase().includes(q) ||
      c.specialization.toLowerCase().includes(q);
    const matchesCity = cityFilter === 'ALL' || c.city === cityFilter;
    return matchesQ && matchesCity;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const companyName = form.companyName.trim();
    const contactPerson = form.contactPerson.trim();
    const pecLicense = form.pecLicense.trim();
    const ntn = form.ntn.trim();
    const specialization = form.specialization.trim();
    const city = form.city.trim();
    const phone = form.phone.trim();
    const email = form.email.trim().toLowerCase();

    if (companyName.length < 3 || !hasMinLetters(companyName, 2)) {
      setFormError('Company name must be at least 3 characters with letters.');
      return;
    }
    if (contactPerson.length < 3 || !hasMinLetters(contactPerson, 2)) {
      setFormError('Valid contact person name is required (min 3 characters with letters).');
      return;
    }
    if (pecLicense.length < 7 || pecLicense.endsWith('/')) {
      setFormError('Valid PEC license number is required (e.g. PEC-C1/2048).');
      return;
    }
    if (!isValidNtn(ntn)) {
      setFormError('FBR NTN must be 7 to 15 digits (e.g. 2847102-9). Letters are not allowed.');
      return;
    }
    if (specialization.length < 3 || !hasMinLetters(specialization, 2) || city.length < 2 || !hasMinLetters(city, 2)) {
      setFormError('Valid specialization and city are required.');
      return;
    }
    if (!isValidPhone(phone)) {
      setFormError('Please enter a valid Pakistani phone number (e.g. +92-300-1234567 or 03001234567).');
      return;
    }
    if (!isValidEmail(email)) {
      setFormError('Please enter a valid official email address.');
      return;
    }

    const onTimeRate = Number(form.onTimeRate);
    const rating = Number(form.rating);
    const activeProjects = Number(form.activeProjects);
    if (!Number.isFinite(onTimeRate) || onTimeRate < 0 || onTimeRate > 100) {
      setFormError('On-time delivery rate must be between 0% and 100%.');
      return;
    }
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      setFormError('Rating must be between 1.0 and 5.0.');
      return;
    }
    if (!Number.isFinite(activeProjects) || activeProjects < 0) {
      setFormError('Active jobs must be 0 or higher.');
      return;
    }

    addContractor({
      companyName,
      contactPerson,
      pecLicense,
      ntn,
      specialization,
      city,
      phone,
      email,
      onTimeRate: Math.round(onTimeRate),
      rating: Number(rating.toFixed(1)),
      activeProjects: Math.round(activeProjects),
      subcontractors: form.subcontractorsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    showToast('success', `Contractor "${companyName}" registered.`);
    setShowAdd(false);
    setForm(initialContractorForm);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Contractors &amp; PEC Registry</h1>
          <p className="text-xs text-slate-500">Manage registered Pakistani engineering contractors, subcontractors &amp; SLA scores</p>
        </div>
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8]"
          >
            <Plus className="h-4 w-4" /> Register Contractor
          </button>
        )}
      </div>

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, PEC license, or specialization..."
            aria-label="Search contractors"
            className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear contractor search"
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-[#0F2942]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            aria-label="Filter by city"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white"
          >
            <option value="ALL">All Cities</option>
            {cities.map((ct) => <option key={ct} value={ct}>{ct}</option>)}
          </select>
          {(search || cityFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => { setSearch(''); setCityFilter('ALL'); }}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F2942] text-xs font-semibold"
            >
              Reset
            </button>
          )}
          <span className="text-[11px] font-medium text-slate-500 px-1">
            {filtered.length} of {contractors.length} contractors
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-[#0F2942]">No contractors match your filter</p>
          <button
            type="button"
            onClick={() => { setSearch(''); setCityFilter('ALL'); }}
            className="px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((c) => (
          <div key={c.id} className="bt-card-hover bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" /> {c.pecLicense}
                  </span>
                  <span className="text-[11px] text-slate-400">NTN: {c.ntn}</span>
                </div>
                <h3 className="text-lg font-bold text-[#0F2942] mt-2">{c.companyName}</h3>
                <p className="text-xs text-[#2563EB] font-medium">{c.specialization}</p>
              </div>
              <div className="flex items-center gap-1 bg-blue-50 px-2.5 py-1 rounded-xl text-xs font-semibold text-[#2563EB]">
                <Star className="h-3.5 w-3.5 fill-current text-[#2563EB]" /> {c.rating}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-1.5"><Building className="h-3.5 w-3.5 text-slate-400" /> {c.contactPerson}</div>
              <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /> {c.city}</div>
              <div className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-slate-400" /> {c.phone}</div>
              <div className="flex items-center gap-1.5 truncate"><Mail className="h-3.5 w-3.5 text-slate-400" /> {c.email}</div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-500">On-Time Delivery Rate</span>
                <span className="font-bold text-[#0F2942]">{c.onTimeRate}%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="bt-progress-fill h-full bg-[#0F2942]" style={{ width: `${c.onTimeRate}%` }} />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-500">{c.subcontractors.length} Subcontractors • {c.activeProjects} Active Jobs</span>
              <button onClick={() => setSelected(c)} className="text-xs font-semibold text-[#2563EB] hover:underline">
                View Profile →
              </button>
            </div>
          </div>
        ))}
      </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bt-modal-enter bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-[#0F2942]">{selected.companyName}</h2>
              <button onClick={() => setSelected(null)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <div className="text-xs space-y-2 text-slate-600">
              <p><strong>Director:</strong> {selected.contactPerson}</p>
              <p><strong>PEC License:</strong> {selected.pecLicense} | <strong>NTN:</strong> {selected.ntn}</p>
              <p><strong>Subcontractors:</strong></p>
              <div className="flex flex-wrap gap-1.5">
                {selected.subcontractors.map((s) => (
                  <span key={s} className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-slate-200 font-medium">{s}</span>
                ))}
              </div>
              {user?.role === 'ADMIN' && (
                <div className="pt-3 mt-2 border-t border-slate-100 space-y-2">
                  <div className="font-bold text-[#0F2942]">Supervising Project Manager &amp; Site</div>
                  <div className="grid grid-cols-1 gap-2">
                    <select
                      value={selected.managerId || users.find((u) => u.role === 'PROJECT_MANAGER' && u.status === 'ACTIVE')?.id || ''}
                      onChange={async (e) => {
                        const nextPm = e.target.value;
                        const ok = await assignContractorManager(selected.id, nextPm, selected.projectId);
                        if (ok) setSelected({ ...selected, managerId: nextPm });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                    >
                      {users
                        .filter((u) => u.role === 'PROJECT_MANAGER')
                        .map((pm) => (
                          <option key={pm.id} value={pm.id}>
                            {pm.name} ({pm.status})
                          </option>
                        ))}
                    </select>
                    <select
                      value={selected.projectId || projects[0]?.id || 'prj-1'}
                      onChange={async (e) => {
                        const nextProj = e.target.value;
                        const fallbackPm = users.find((u) => u.role === 'PROJECT_MANAGER' && u.status === 'ACTIVE')?.id || '';
                        const ok = await assignContractorManager(selected.id, selected.managerId || fallbackPm, nextProj);
                        if (ok) setSelected({ ...selected, projectId: nextProj });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-[#0F2942]">Register PEC Contractor</h2>
              <button type="button" onClick={() => { setShowAdd(false); setFormError(null); }} aria-label="Close modal"><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            {formError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{formError}</div>
            )}
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Company Name <span className="text-red-500">*</span></label>
                <input required maxLength={120} placeholder="Company Name (Pvt) Ltd" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Contact Person <span className="text-red-500">*</span></label>
                <input required maxLength={80} placeholder="Contact Person" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">PEC License <span className="text-red-500">*</span></label>
                  <input required maxLength={40} placeholder="PEC License" value={form.pecLicense} onChange={(e) => setForm({ ...form, pecLicense: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">FBR NTN <span className="text-red-500">*</span></label>
                  <input required maxLength={20} placeholder="2847102-9" value={form.ntn} onChange={(e) => setForm({ ...form, ntn: sanitizeNtnInput(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Specialization <span className="text-red-500">*</span></label>
                <input required maxLength={120} placeholder="Specialization" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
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
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Official Email <span className="text-red-500">*</span></label>
                <input required type="email" maxLength={120} placeholder="Official Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">On-Time Rate (%) <span className="text-red-500">*</span></label>
                  <input required type="number" min={0} max={100} value={form.onTimeRate} onChange={(e) => setForm({ ...form, onTimeRate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">SLA Rating (1-5)</label>
                  <input required type="number" min={1} max={5} step="0.1" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Active Jobs</label>
                  <input required type="number" min={0} max={50} value={form.activeProjects} onChange={(e) => setForm({ ...form, activeProjects: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Subcontractors (optional)</label>
                <input maxLength={250} placeholder="Subcontractors (comma separated)" value={form.subcontractorsText} onChange={(e) => setForm({ ...form, subcontractorsText: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => { setForm(initialContractorForm); setFormError(null); }} className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Reset</button>
                <button type="button" onClick={() => { setShowAdd(false); setFormError(null); }} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold">Save Contractor</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
