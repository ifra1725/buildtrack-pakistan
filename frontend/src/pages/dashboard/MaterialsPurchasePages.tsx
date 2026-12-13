import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatExactPKR, formatPKR } from '../../data/mockData';
import {
  AlertTriangle,
  ArrowUpDown,
  Check,
  CheckCircle2,
  PackagePlus,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';

export const MaterialsPage: React.FC = () => {
  const { materials, restockMaterial, refreshAllData, dataLoading } = useApp();
  const [cat, setCat] = useState('ALL');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'availableStock' | 'unitCostPKR'>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [restockId, setRestockId] = useState<string | null>(null);
  const [qty, setQty] = useState('500');
  const [formError, setFormError] = useState('');

  const categories = ['ALL', ...Array.from(new Set(materials.map((m) => m.category)))];
  const lowStock = materials.filter((m) => m.availableStock < m.minThreshold);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials
      .filter((m) => (cat === 'ALL' ? true : m.category === cat))
      .filter(
        (m) =>
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.supplier.toLowerCase().includes(q) ||
          m.city.toLowerCase().includes(q),
      )
      .sort((a, b) => {
        const valA = a[sortBy];
        const valB = b[sortBy];
        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortAsc ? valA - valB : valB - valA;
        }
        return sortAsc
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
  }, [materials, cat, search, sortBy, sortAsc]);

  const toggleSort = (col: 'name' | 'availableStock' | 'unitCostPKR') => {
    if (sortBy === col) setSortAsc(!sortAsc);
    else {
      setSortBy(col);
      setSortAsc(true);
    }
  };

  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const num = Number(qty);
    if (!Number.isFinite(num) || num <= 0) {
      setFormError('Quantity received must be greater than 0.');
      return;
    }
    if (restockId) {
      restockMaterial(restockId, num);
      setRestockId(null);
      setQty('500');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Materials Inventory</h1>
          <p className="text-xs text-slate-500">
            Showing {filtered.length} of {materials.length} stocked materials across Pakistani sites
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search material or supplier..."
              className="pl-8 pr-7 py-2 rounded-xl border border-slate-200 text-xs bg-white w-48"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All Categories' : c}
              </option>
            ))}
          </select>
          {(cat !== 'ALL' || search) && (
            <button
              type="button"
              onClick={() => {
                setCat('ALL');
                setSearch('');
              }}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          )}
          <button
            type="button"
            onClick={() => refreshAllData()}
            disabled={dataLoading}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
            title="Refresh from PostgreSQL"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" />
          <div className="text-xs">
            <div className="font-bold text-[#0F2942]">Low-Stock Site Alerts ({lowStock.length})</div>
            <p className="text-slate-600 mt-0.5">
              {lowStock.map((m) => `${m.name} (${m.availableStock} ${m.unit})`).join(' • ')} — initiate purchase requests or restock deliveries to prevent delays.
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-500">No materials match your filter.</p>
            <button
              type="button"
              onClick={() => {
                setCat('ALL');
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
                <th className="p-4">
                  <button type="button" onClick={() => toggleSort('name')} className="inline-flex items-center gap-1 hover:text-[#0F2942]">
                    Material <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="p-4">Category</th>
                <th className="p-4">
                  <button type="button" onClick={() => toggleSort('availableStock')} className="inline-flex items-center gap-1 hover:text-[#0F2942]">
                    Available Stock <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="p-4">Consumed</th>
                <th className="p-4">
                  <button type="button" onClick={() => toggleSort('unitCostPKR')} className="inline-flex items-center gap-1 hover:text-[#0F2942]">
                    Unit Rate <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="p-4">Supplier</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => {
                const isLow = m.availableStock < m.minThreshold;
                return (
                  <tr key={m.id} className="hover:bg-[#F8FAFC]/60 transition">
                    <td className="p-4 font-bold text-[#0F2942]">{m.name}</td>
                    <td className="p-4 text-slate-600">{m.category}</td>
                    <td className="p-4">
                      <span className={`font-bold ${isLow ? 'text-red-600' : 'text-emerald-700'}`}>
                        {m.availableStock.toLocaleString()} {m.unit}
                      </span>
                      <div className="text-[10px] text-slate-400">Min buffer: {m.minThreshold.toLocaleString()}</div>
                    </td>
                    <td className="p-4 text-slate-600">
                      {m.consumedQty.toLocaleString()} {m.unit}
                    </td>
                    <td className="p-4 font-medium">{formatExactPKR(m.unitCostPKR)}</td>
                    <td className="p-4 text-slate-600">{m.supplier}</td>
                    <td className="p-4">
                      <button
                        onClick={() => {
                          setFormError('');
                          setQty('500');
                          setRestockId(m.id);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F2942] text-white text-[11px] font-semibold hover:bg-[#1B3B5C] transition"
                      >
                        <PackagePlus className="h-3.5 w-3.5" /> Restock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {restockId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-[#0F2942]">Log Stock Delivery</h2>
              <button onClick={() => setRestockId(null)} aria-label="Close modal">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            {formError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{formError}</div>
            )}
            <form onSubmit={handleRestockSubmit} className="space-y-3 text-xs">
              <label className="block font-semibold text-slate-600">Quantity Received *</label>
              <input
                type="number"
                min={1}
                max={1000000}
                required
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder="Enter positive quantity"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRestockId(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8]">
                  Add to Site Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const PurchaseRequestsPage: React.FC = () => {
  const { purchaseRequests, materials, projects, user, addPurchaseRequest, updatePurchaseStatus, refreshAllData, dataLoading } =
    useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [formError, setFormError] = useState('');

  const [confirmPR, setConfirmPR] = useState<{ id: string; prNumber: string; action: 'APPROVED' | 'REJECTED' } | null>(
    null,
  );
  const [comment, setComment] = useState('');

  const [form, setForm] = useState({
    materialId: materials[0]?.id || 'mat-1',
    projectId: projects[0]?.id || 'prj-1',
    quantity: '1000',
    justification: '',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return purchaseRequests
      .filter((pr) => (statusFilter === 'ALL' ? true : pr.status === statusFilter))
      .filter(
        (pr) =>
          !q ||
          pr.prNumber.toLowerCase().includes(q) ||
          pr.materialName.toLowerCase().includes(q) ||
          pr.projectName.toLowerCase().includes(q) ||
          (pr.requestedBy || '').toLowerCase().includes(q),
      )
      .sort((a, b) =>
        sortAsc
          ? a.requestedDate.localeCompare(b.requestedDate)
          : b.requestedDate.localeCompare(a.requestedDate),
      );
  }, [purchaseRequests, statusFilter, search, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const mat = materials.find((m) => m.id === form.materialId) || materials[0];
    const proj = projects.find((p) => p.id === form.projectId) || projects[0];
    const q = Number(form.quantity);
    if (!Number.isFinite(q) || q <= 0) {
      setFormError('Quantity needed must be greater than 0.');
      return;
    }
    addPurchaseRequest({
      materialId: mat.id,
      materialName: mat.name,
      projectId: proj.id,
      projectName: proj.name,
      requestedBy: user?.name || 'Site Engineer',
      quantity: q,
      unit: mat.unit,
      estimatedCostPKR: q * mat.unitCostPKR,
      justification: form.justification.trim(),
    });
    setShowAdd(false);
    setForm({ ...form, quantity: '1000', justification: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Purchase Requests (Procurement)</h1>
          <p className="text-xs text-slate-500">
            Showing {filtered.length} of {purchaseRequests.length} requisitions • PKR estimates &amp; role approvals
          </p>
        </div>
        <button
          onClick={() => {
            setFormError('');
            setShowAdd(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition"
        >
          <Plus className="h-4 w-4" /> New Purchase Request
        </button>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search PR #, material, project, requester..."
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
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as any);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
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
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
            title="Refresh from PostgreSQL"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
        {paginated.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-500">No purchase requests match your filter.</p>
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
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-500 uppercase">
                <th className="p-4">PR #</th>
                <th className="p-4">Material</th>
                <th className="p-4">Project</th>
                <th className="p-4">Quantity</th>
                <th className="p-4">Estimated Cost</th>
                <th className="p-4">
                  <button type="button" onClick={() => setSortAsc(!sortAsc)} className="inline-flex items-center gap-1 hover:text-[#0F2942]">
                    Status / Date <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="p-4">Approval</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.map((pr) => (
                <tr key={pr.id} className="hover:bg-[#F8FAFC]/60 transition">
                  <td className="p-4 font-bold text-[#0F2942]">{pr.prNumber}</td>
                  <td className="p-4">
                    <div className="font-semibold text-[#0F2942]">{pr.materialName}</div>
                    <div className="text-slate-400">
                      By {pr.requestedBy} • {pr.requestedDate}
                    </div>
                  </td>
                  <td className="p-4 text-slate-600">{pr.projectName}</td>
                  <td className="p-4 font-medium">
                    {pr.quantity.toLocaleString()} {pr.unit}
                  </td>
                  <td className="p-4 font-bold text-[#0F2942]">{formatPKR(pr.estimatedCostPKR)}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        pr.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : pr.status === 'REJECTED'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-blue-50 text-[#2563EB]'
                      }`}
                    >
                      {pr.status}
                    </span>
                    {pr.approverComment && (
                      <div className="text-[10px] text-slate-500 mt-1 italic max-w-[180px] truncate" title={pr.approverComment}>
                        &ldquo;{pr.approverComment}&rdquo;
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    {pr.status === 'PENDING' ? (
                      (() => {
                        const isPmRequest =
                          pr.requestedByRole === 'PROJECT_MANAGER' || pr.targetManagerId === 'usr-admin-1';
                        const canApprove =
                          user?.role === 'ADMIN' || (user?.role === 'PROJECT_MANAGER' && !isPmRequest);

                        if (!canApprove) {
                          return (
                            <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                              {isPmRequest ? 'Awaiting Admin' : 'Awaiting PM'}
                            </span>
                          );
                        }

                        return (
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => {
                                setComment('');
                                setConfirmPR({ id: pr.id, prNumber: pr.prNumber, action: 'APPROVED' });
                              }}
                              className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-600 hover:text-white transition"
                              title="Approve PR"
                              aria-label={`Approve ${pr.prNumber}`}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setComment('');
                                setConfirmPR({ id: pr.id, prNumber: pr.prNumber, action: 'REJECTED' });
                              }}
                              className="p-1.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-600 hover:text-white transition"
                              title="Reject PR"
                              aria-label={`Reject ${pr.prNumber}`}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })()
                    ) : (
                      <span className="text-[11px] text-slate-400">Processed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination Footer */}
        {filtered.length > 0 && (
          <div className="px-4 py-3 border-t border-slate-100 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="text-slate-500">
              Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({filtered.length} records)
            </div>
            <div className="flex items-center gap-2">
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs"
              >
                <option value={6}>6 / page</option>
                <option value={12}>12 / page</option>
              </select>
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

      {/* Confirmation Dialog for PR Approval/Rejection */}
      {confirmPR && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-[#0F2942] flex items-center gap-2 text-sm">
                {confirmPR.action === 'APPROVED' ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : (
                  <ShieldAlert className="h-5 w-5 text-red-600" />
                )}
                Confirm {confirmPR.action === 'APPROVED' ? 'Approval' : 'Rejection'} ({confirmPR.prNumber})
              </h2>
              <button onClick={() => setConfirmPR(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              The requester will receive an immediate notification and PostgreSQL will update permanently.
            </p>
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Optional approval/rejection note..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setConfirmPR(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updatePurchaseStatus(confirmPR.id, confirmPR.action, comment.trim() || undefined);
                  setConfirmPR(null);
                }}
                className={`px-4 py-2 rounded-xl text-white text-xs font-semibold ${
                  confirmPR.action === 'APPROVED' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                Confirm {confirmPR.action === 'APPROVED' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-[#0F2942]">Submit Purchase Request</h2>
              <button onClick={() => setShowAdd(false)} aria-label="Close modal">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            {formError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{formError}</div>
            )}
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Select Material *</label>
                <select
                  value={form.materialId}
                  onChange={(e) => setForm({ ...form, materialId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({formatExactPKR(m.unitCostPKR)}/{m.unit})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Project Site *</label>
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
                <label className="block font-semibold text-slate-600 mb-1">Quantity Needed *</label>
                <input
                  type="number"
                  min={1}
                  max={1000000}
                  required
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Site Justification (Optional)</label>
                <input
                  maxLength={250}
                  placeholder="e.g. Level 14 slab pour scheduled next week"
                  value={form.justification}
                  onChange={(e) => setForm({ ...form, justification: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8]">
                  Submit for Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
