import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../../context/AppContext';
import { formatPKR, MONTHLY_FINANCIALS } from '../../data/mockData';
import { AnimatedProgress, AnimatedValue } from '../../components/Motion';
import { ArrowUpDown, Plus, RefreshCw, RotateCcw, Search, Wallet, X } from 'lucide-react';

export const BudgetExpensesPage: React.FC = () => {
  const { projects, expenses, addExpense, refreshAllData, dataLoading } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [sortAsc, setSortAsc] = useState(false);
  const [formError, setFormError] = useState('');

  const initialForm = {
    projectId: projects[0]?.id || 'prj-1',
    category: 'Concrete & Structural Steel',
    vendor: '',
    description: '',
    amountPKR: '2500000',
    ipcRef: '',
  };
  const [form, setForm] = useState(initialForm);

  const totalBudget = projects.reduce((s, p) => s + Number(p.budgetPKR || 0), 0);
  const totalSpent = projects.reduce((s, p) => s + Number(p.spentPKR || 0), 0);
  const remaining = totalBudget - totalSpent;
  const utilization = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  const projectComparison = projects.map((p) => ({
    name: p.code,
    BudgetCr: Number((p.budgetPKR / 10000000).toFixed(1)),
    SpentCr: Number((p.spentPKR / 10000000).toFixed(1)),
  }));

  const categories = ['ALL', ...Array.from(new Set(expenses.map((e) => e.category)))];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses
      .filter((e) => (catFilter === 'ALL' ? true : e.category === catFilter))
      .filter(
        (e) =>
          !q ||
          e.projectName.toLowerCase().includes(q) ||
          e.vendor.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          (e.ipcRef || '').toLowerCase().includes(q),
      )
      .sort((a, b) => (sortAsc ? a.amountPKR - b.amountPKR : b.amountPKR - a.amountPKR));
  }, [expenses, catFilter, search, sortAsc]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const amt = Number(form.amountPKR);
    if (!Number.isFinite(amt) || amt <= 0) {
      setFormError('Expense amount must be greater than 0 PKR.');
      return;
    }
    if (form.vendor.trim().length < 2 || !/[a-zA-Z]{2,}/.test(form.vendor.trim()) || form.description.trim().length < 5) {
      setFormError('Valid vendor name and description (min 5 chars) are required.');
      return;
    }
    const proj = projects.find((p) => p.id === form.projectId) || projects[0];
    addExpense({
      projectId: proj.id,
      projectName: proj.name,
      category: form.category,
      vendor: form.vendor.trim(),
      description: form.description.trim(),
      amountPKR: amt,
      date: new Date().toISOString().slice(0, 10),
      ipcRef: form.ipcRef.trim() || 'IPC-BT-2026',
    });
    setShowAdd(false);
    setForm(initialForm);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Budget &amp; Expenses (PKR Ledger)</h1>
          <p className="text-xs text-slate-500">
            Admin Financial Control • {filtered.length} of {expenses.length} IPC disbursements shown
          </p>
        </div>
        <button
          onClick={() => {
            setFormError('');
            setShowAdd(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition"
        >
          <Plus className="h-4 w-4" /> Record Expense / IPC
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bt-stagger">
        <div className="bt-card-hover bg-white rounded-2xl p-5 border border-slate-200/80 border-t-2 border-t-[#0B1526] shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Allocated Portfolio Budget</div>
          <div className="text-2xl font-extrabold text-[#0B1526] mt-1 tabular-nums">
            <AnimatedValue value={formatPKR(totalBudget)} />
          </div>
        </div>
        <div className="bt-card-hover bg-white rounded-2xl p-5 border border-slate-200/80 border-t-2 border-t-amber-500 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Total Expenses Certified</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1 tabular-nums">
            <AnimatedValue value={formatPKR(totalSpent)} />
          </div>
        </div>
        <div className="bt-card-hover bg-white rounded-2xl p-5 border border-slate-200/80 border-t-2 border-t-emerald-500 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Remaining Balance</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">
            <AnimatedValue value={formatPKR(remaining)} />
          </div>
        </div>
        <div className="bt-card-hover bg-white rounded-2xl p-5 border border-slate-200/80 border-t-2 border-t-[#2563EB] shadow-sm">
          <div className="text-xs font-semibold text-slate-500 flex justify-between">
            <span>Budget Utilization</span>
            <Wallet className="h-4 w-4 text-[#0B1526]" />
          </div>
          <div className="text-2xl font-extrabold text-[#0B1526] mt-1 tabular-nums">
            <AnimatedValue value={`${utilization}%`} />
          </div>
          <div className="mt-2">
            <AnimatedProgress percent={utilization} barClass="bg-gradient-to-r from-[#0B1526] to-amber-500" trackClass="h-2 bg-slate-100 rounded-full overflow-hidden" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <h2 className="font-bold text-[#0B1526] mb-4">Project-Wise Budget vs Spent (PKR Cr)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit=" Cr" />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }} />
                <Bar dataKey="BudgetCr" name="Allocated (Cr)" fill="#0B1526" radius={[6, 6, 0, 0]} animationDuration={850} />
                <Bar dataKey="SpentCr" name="Spent (Cr)" fill="#D97706" radius={[6, 6, 0, 0]} animationDuration={1000} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <h2 className="font-bold text-[#0B1526] mb-4">Monthly Material vs Labor Spend (PKR Cr)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_FINANCIALS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit=" Cr" />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }} />
                <Bar dataKey="materialCr" name="Materials (Cr)" stackId="a" fill="#0B1526" animationDuration={850} />
                <Bar dataKey="laborCr" name="Labor & Subcontractors (Cr)" stackId="a" fill="#2563EB" radius={[6, 6, 0, 0]} animationDuration={1000} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Expenses Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search IPC ref, vendor, project..."
            className="w-full pl-8 pr-7 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs"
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
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All Categories' : c}
              </option>
            ))}
          </select>
          {(catFilter !== 'ALL' || search) && (
            <button
              type="button"
              onClick={() => {
                setCatFilter('ALL');
                setSearch('');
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
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-500">No expense records match your search.</p>
            <button
              type="button"
              onClick={() => {
                setCatFilter('ALL');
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
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-500 uppercase">
                <th className="p-4">IPC Ref</th>
                <th className="p-4">Project</th>
                <th className="p-4">Category</th>
                <th className="p-4">Vendor &amp; Description</th>
                <th className="p-4">Date</th>
                <th className="p-4">
                  <button type="button" onClick={() => setSortAsc(!sortAsc)} className="inline-flex items-center gap-1 hover:text-[#0F2942]">
                    Amount (PKR) <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((ex) => (
                <tr key={ex.id} className="hover:bg-[#F8FAFC]/60 transition">
                  <td className="p-4 font-bold text-[#0F2942]">{ex.ipcRef || 'EXP-PK'}</td>
                  <td className="p-4 font-medium">{ex.projectName}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold">
                      {ex.category}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-[#0F2942]">{ex.vendor}</div>
                    <div className="text-slate-500">{ex.description}</div>
                  </td>
                  <td className="p-4 text-slate-500">{ex.date}</td>
                  <td className="p-4 font-bold text-[#2563EB]">{formatPKR(ex.amountPKR)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-[#0F2942]">Record Expense / IPC</h2>
              <button onClick={() => setShowAdd(false)} aria-label="Close modal">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            {formError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{formError}</div>
            )}
            <form onSubmit={handleAdd} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Project *</label>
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
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Expense Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  <option>Concrete &amp; Structural Steel</option>
                  <option>Labor &amp; Subcontractors</option>
                  <option>Heavy Machinery &amp; Cranes</option>
                  <option>MEP &amp; Elevators</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Vendor / Supplier Name *</label>
                <input
                  required
                  maxLength={150}
                  placeholder="Vendor / Supplier Name"
                  value={form.vendor}
                  onChange={(e) => setForm({ ...form, vendor: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Amount (PKR) *</label>
                  <input
                    required
                    min={1}
                    type="number"
                    placeholder="Amount in PKR"
                    value={form.amountPKR}
                    onChange={(e) => setForm({ ...form, amountPKR: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">IPC Reference</label>
                  <input
                    maxLength={40}
                    placeholder="e.g. IPC-BT-2026-12"
                    value={form.ipcRef}
                    onChange={(e) => setForm({ ...form, ipcRef: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Expense Description *</label>
                <textarea
                  required
                  rows={2}
                  maxLength={500}
                  placeholder="Expense Description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                  Add Expense Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
