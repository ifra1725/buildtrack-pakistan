import React, { useEffect, useState } from 'react';
import {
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
import { formatPKR, MONTHLY_FINANCIALS } from '../../data/mockData';
import { AnimatedValue } from '../../components/Motion';
import { AlertTriangle, Cpu, Download, Info, RefreshCw, ShieldAlert, Sparkles } from 'lucide-react';

interface RiskModelInfo {
  loaded: boolean;
  modelName: string;
  algorithm: string;
  datasetFile: string | null;
  datasetRows: number;
  trainRows: number;
  testRows: number;
  numTrees: number;
  metrics: {
    classificationAccuracyPct: number;
    regressionR2: number;
    regressionMaeDays: number;
  } | null;
}

export const AiRiskPage: React.FC = () => {
  const { riskAlerts, projects, refreshRiskAlerts } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [modelInfo, setModelInfo] = useState<RiskModelInfo | null>(null);

  useEffect(() => {
    refreshRiskAlerts();
    fetch('/api/risk-alerts/model-info')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setModelInfo(data);
      })
      .catch(() => {});
  }, [refreshRiskAlerts]);

  const handleRecalculate = async () => {
    setRefreshing(true);
    await refreshRiskAlerts();
    setRefreshing(false);
  };

  const progressCompare = projects
    .filter((p) => p.status !== 'COMPLETED')
    .map((p) => ({
      name: p.code,
      Planned: p.plannedProgress,
      Actual: p.actualProgress,
    }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            <Sparkles className="h-3.5 w-3.5" /> Decision-Support Intelligence
          </span>
          <h1 className="text-2xl font-bold text-[#0F2942]">AI Delay Prediction &amp; Risk Management</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-center gap-2">
            <Info className="h-4 w-4 shrink-0" />
            Advisory Only — Powered by Trained Random Forest + Live PostgreSQL Data.
          </div>
          <button
            type="button"
            onClick={handleRecalculate}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F2942] hover:bg-[#1B3B5C] text-white text-xs font-semibold transition disabled:opacity-60 bt-btn"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Analyzing...' : 'Recalculate Live AI Risk'}
          </button>
        </div>
      </div>

      {modelInfo?.loaded && modelInfo.metrics && (
        <div className="bg-gradient-to-r from-[#0F2942] to-[#1B3B5C] text-white rounded-2xl p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center shrink-0">
              <Cpu className="h-5 w-5 text-blue-300" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-blue-300">
                Active Machine Learning Model
              </div>
              <div className="text-sm font-bold">{modelInfo.modelName}</div>
              <div className="text-xs text-slate-300 mt-0.5">
                {modelInfo.algorithm} • Trained on {modelInfo.datasetRows} construction records ({modelInfo.trainRows} train / {modelInfo.testRows} test)
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
              <span className="text-slate-300">Classification Accuracy:</span>{' '}
              <strong className="text-emerald-300">{modelInfo.metrics.classificationAccuracyPct}%</strong>
            </div>
            <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
              <span className="text-slate-300">Regression R²:</span>{' '}
              <strong className="text-blue-200">{modelInfo.metrics.regressionR2}</strong>
            </div>
            <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15">
              <span className="text-slate-300">MAE:</span>{' '}
              <strong className="text-amber-300">{modelInfo.metrics.regressionMaeDays} Days</strong>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bt-stagger">
        {(['HIGH', 'MEDIUM', 'LOW'] as const).map((lvl) => {
          const count = riskAlerts.filter((r) => r.riskLevel === lvl).length;
          return (
            <div key={lvl} className="bt-card-hover group bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-500">{lvl} Risk Projects</div>
                <div className="text-3xl font-bold text-[#0F2942] mt-1 tabular-nums">
                  <AnimatedValue value={count} />
                </div>
              </div>
              <ShieldAlert className={`h-8 w-8 transition-transform duration-300 group-hover:scale-110 ${lvl === 'HIGH' ? 'text-red-500' : lvl === 'MEDIUM' ? 'text-[#2563EB]' : 'text-emerald-500'}`} />
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
        <h2 className="font-bold text-[#0F2942] mb-4">Planned vs Actual Progress Variance (%)</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={progressCompare}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis unit="%" tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="Planned" fill="#0F2942" radius={[6, 6, 0, 0]} animationDuration={850} />
              <Bar dataKey="Actual" fill="#2563EB" radius={[6, 6, 0, 0]} animationDuration={1000} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-4">
        {riskAlerts.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-slate-400">{r.city}</span>
                <h3 className="text-lg font-bold text-[#0F2942]">{r.projectName}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-slate-600">
                  Progress: <strong className="text-[#0F2942]">{r.actualProgress}% / {r.plannedProgress}%</strong>
                </span>
                <span className="text-xs font-semibold text-slate-600">
                  Overdue Tasks: <strong className="text-red-600">{r.overdueTasks}</strong>
                </span>
                <span className="text-xs font-semibold text-slate-600">
                  Est. Delay: <strong className="text-[#2563EB]">{r.delayDaysEstimate} Days</strong>
                </span>
                {typeof r.confidencePct === 'number' && r.modelSource === 'RANDOM_FOREST' && (
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    RF Confidence: {r.confidencePct}%
                  </span>
                )}
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    r.riskLevel === 'HIGH'
                      ? 'bg-red-100 text-red-700'
                      : r.riskLevel === 'MEDIUM'
                      ? 'bg-blue-50 text-[#2563EB]'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {r.riskLevel} RISK
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-red-50/70 border border-red-100">
                <div className="font-bold text-red-900 flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="h-3.5 w-3.5" /> AI Delay Root-Cause Explanation
                </div>
                <p className="text-slate-700 leading-relaxed">{r.aiExplanation}</p>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-100">
                <div className="font-bold text-emerald-900 flex items-center gap-1.5 mb-1">
                  <Sparkles className="h-3.5 w-3.5" /> Resource Optimization Suggestion
                </div>
                <p className="text-slate-700 leading-relaxed">{r.recommendation}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AnalyticsPage: React.FC = () => {
  const { projects, contractors, employees, materials } = useApp();
  const [range, setRange] = useState('LAST_6_MONTHS');

  const attendanceMix = [
    { name: 'Present', value: employees.filter((e) => e.attendance === 'PRESENT').length, color: '#10B981' },
    { name: 'On Leave', value: employees.filter((e) => e.attendance === 'ON_LEAVE').length, color: '#2563EB' },
    { name: 'Absent', value: employees.filter((e) => e.attendance === 'ABSENT').length, color: '#EF4444' },
  ];

  const contractorPerf = contractors.map((c) => ({
    name: c.companyName.split(' ')[0],
    OnTimeRate: c.onTimeRate,
  }));

  const materialData = materials.map((m) => ({
    name: m.name.split(' ').slice(0, 2).join(' '),
    Consumed: m.consumedQty,
    Available: m.availableStock,
  }));

  const exportCSV = () => {
    const header = 'Code,Project,City,Category,Status,BudgetPKR,SpentPKR,ActualProgress\n';
    const rows = projects
      .map((p) => `${p.code},"${p.name}",${p.city},${p.category},${p.status},${p.budgetPKR},${p.spentPKR},${p.actualProgress}%`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BuildTrack-Pakistan-Analytics-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Analytics &amp; Executive Reports</h1>
          <p className="text-xs text-slate-500">Completion rates, contractor SLAs, attendance, material consumption &amp; PKR burn</p>
        </div>
        <div className="flex gap-2">
          <select value={range} onChange={(e) => setRange(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
            <option value="LAST_30_DAYS">Last 30 Days</option>
            <option value="LAST_6_MONTHS">Last 6 Months</option>
            <option value="FY_2026">FY 2025–2026</option>
          </select>
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-semibold hover:bg-[#1B3B5C]"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 bt-stagger">
        <div className="bt-card-hover bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <h2 className="font-bold text-[#0F2942] mb-4">Contractor On-Time Delivery (%)</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={contractorPerf}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="OnTimeRate" fill="#0F2942" radius={[6, 6, 0, 0]} animationDuration={900} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bt-card-hover bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <h2 className="font-bold text-[#0F2942] mb-4">Employee Attendance Distribution</h2>
          <div className="h-60 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={attendanceMix} dataKey="value" nameKey="name" outerRadius={85} label animationDuration={900}>
                  {attendanceMix.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bt-card-hover bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <h2 className="font-bold text-[#0F2942] mb-4">Material Consumption vs Stock</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={materialData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="Consumed" fill="#2563EB" radius={[6, 6, 0, 0]} animationDuration={850} />
                <Bar dataKey="Available" fill="#0F2942" radius={[6, 6, 0, 0]} animationDuration={1000} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bt-card-hover bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <h2 className="font-bold text-[#0F2942] mb-4">Monthly Financial Summary (PKR Cr)</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_FINANCIALS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis unit=" Cr" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="plannedCr" name="Planned (Cr)" fill="#0F2942" animationDuration={850} />
                <Bar dataKey="actualCr" name="Actual (Cr)" fill="#2563EB" animationDuration={1000} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
        <h2 className="font-bold text-[#0F2942] mb-3">Delayed &amp; High-Attention Contracts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {projects
            .filter((p) => p.actualProgress < p.plannedProgress)
            .map((p) => (
              <div key={p.id} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex justify-between items-center">
                <div>
                  <div className="font-bold text-[#0F2942]">{p.name}</div>
                  <div className="text-slate-500">{p.city} • Budget {formatPKR(p.budgetPKR)}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-red-600">{p.actualProgress}% vs {p.plannedProgress}%</div>
                  <div className="text-[10px] text-slate-400">Variance: {p.actualProgress - p.plannedProgress}%</div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
