import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Priority, TaskStatus } from '../../types';
import { AnimatedProgress } from '../../components/Motion';
import { Calendar, Flag, Link2, Plus, X } from 'lucide-react';

const COLUMNS: { key: TaskStatus; label: string; tone: string }[] = [
  { key: 'TODO', label: 'To Do', tone: 'border-t-slate-400' },
  { key: 'IN_PROGRESS', label: 'In Progress', tone: 'border-t-[#2563EB]' },
  { key: 'REVIEW', label: 'Review', tone: 'border-t-blue-500' },
  { key: 'COMPLETED', label: 'Completed', tone: 'border-t-emerald-500' },
];

export const TasksMilestonesPage: React.FC = () => {
  const { user, tasks, milestones, projects, addTask, updateTaskStatus, showToast } = useApp();
  const [view, setView] = useState<'KANBAN' | 'MILESTONES'>('KANBAN');
  const [showAdd, setShowAdd] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const initialTaskForm = {
    title: '',
    description: '',
    projectId: projects[0]?.id || 'prj-1',
    assigneeName: 'Engr. Hamza Farooq',
    priority: 'HIGH' as Priority,
    status: 'TODO' as TaskStatus,
    deadline: '2026-12-15',
    dependency: '',
  };
  const [form, setForm] = useState(initialTaskForm);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const title = form.title.trim();
    const assigneeName = form.assigneeName.trim();
    const description = form.description.trim();

    if (title.length < 3 || !/[a-zA-Z]{2,}/.test(title)) {
      setFormError('Task title must be at least 3 characters with letters.');
      return;
    }
    if (assigneeName.length < 3 || !/[a-zA-Z]{2,}/.test(assigneeName)) {
      setFormError('Valid assignee name is required.');
      return;
    }
    if (!form.deadline) {
      setFormError('Please select a deadline.');
      return;
    }
    if (description.length < 5) {
      setFormError('Task scope description must be at least 5 characters.');
      return;
    }

    const proj = projects.find((p) => p.id === form.projectId) || projects[0];
    addTask({
      ...form,
      title,
      assigneeName,
      description,
      dependency: form.dependency.trim(),
      projectName: proj.name,
    });
    showToast('success', `Task "${title}" created.`);
    setShowAdd(false);
    setForm({ ...initialTaskForm, projectId: projects[0]?.id || 'prj-1' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Tasks &amp; Milestones</h1>
          <p className="text-xs text-slate-500">Kanban site execution board, dependencies &amp; phase timelines</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-white p-1 rounded-xl border border-slate-200 flex gap-1">
            <button
              onClick={() => setView('KANBAN')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${view === 'KANBAN' ? 'bg-[#0F2942] text-white' : 'text-slate-600'}`}
            >
              Kanban Board
            </button>
            <button
              onClick={() => setView('MILESTONES')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${view === 'MILESTONES' ? 'bg-[#0F2942] text-white' : 'text-slate-600'}`}
            >
              Milestones Timeline
            </button>
          </div>
          {user?.role !== 'CONTRACTOR' && (
            <button
              onClick={() => setShowAdd(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold"
            >
              <Plus className="h-4 w-4" /> Assign Task
            </button>
          )}
        </div>
      </div>

      {view === 'KANBAN' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 bt-stagger">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.key);
            return (
              <div key={col.key} className={`bg-[#F1F5F9] rounded-2xl p-4 border-t-4 ${col.tone} space-y-3`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-[#0F2942]">{col.label}</h3>
                  <span className="px-2 py-0.5 rounded-full bg-white text-xs font-bold text-[#0F2942]">{colTasks.length}</span>
                </div>
                <div className="space-y-3 bt-stagger">
                  {colTasks.map((t) => (
                    <div key={t.id} className="bt-card-hover bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                            t.priority === 'CRITICAL'
                              ? 'bg-red-100 text-red-700'
                              : t.priority === 'HIGH'
                              ? 'bg-blue-50 text-[#2563EB]'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          <Flag className="h-2.5 w-2.5" /> {t.priority}
                        </span>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {t.deadline}
                        </span>
                      </div>
                      <h4 className="font-bold text-xs text-[#0F2942]">{t.title}</h4>
                      <p className="text-[11px] text-slate-500">{t.projectName}</p>
                      {t.dependency && (
                        <div className="text-[10px] text-slate-500 flex items-center gap-1 bg-[#F8FAFC] px-2 py-1 rounded">
                          <Link2 className="h-3 w-3 text-[#2563EB]" /> Dep: {t.dependency}
                        </div>
                      )}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-slate-600 truncate">{t.assigneeName}</span>
                        <select
                          value={t.status}
                          onChange={(e) => updateTaskStatus(t.id, e.target.value as TaskStatus)}
                          className="text-[10px] font-semibold bg-[#F8FAFC] border border-slate-200 rounded-lg px-2 py-1"
                        >
                          {COLUMNS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-5">
          <h2 className="font-bold text-[#0F2942]">Project Phases &amp; Milestone Timeline</h2>
          <div className="space-y-4">
            {milestones.map((m) => (
              <div key={m.id} className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-[#2563EB] uppercase">{m.phase}</span>
                    <h3 className="font-bold text-sm text-[#0F2942]">{m.title}</h3>
                    <p className="text-xs text-slate-500">{m.projectName} • Target Date: {m.targetDate}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                      m.status === 'COMPLETED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : m.status === 'DELAYED'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-blue-50 text-[#2563EB]'
                    }`}
                  >
                    {m.status.replace('_', ' ')} ({m.completion}%)
                  </span>
                </div>
                <AnimatedProgress
                  percent={m.completion}
                  trackClass="h-2.5 bg-slate-200 rounded-full overflow-hidden"
                  barClass={`h-full rounded-full ${m.status === 'DELAYED' ? 'bg-red-500' : m.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-[#2563EB]'}`}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bt-modal-enter bg-white rounded-3xl max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-[#0F2942]">Assign Construction Task</h2>
              <button type="button" onClick={() => { setShowAdd(false); setFormError(null); }} aria-label="Close modal"><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            {formError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{formError}</div>
            )}
            <form onSubmit={handleAdd} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Task Title <span className="text-red-500">*</span></label>
                <input required maxLength={120} placeholder="Task Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Project Site <span className="text-red-500">*</span></label>
                <select value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                  {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Assignee (Engineer / Contractor) <span className="text-red-500">*</span></label>
                <input required maxLength={80} placeholder="Assignee (Engineer / Contractor)" value={form.assigneeName} onChange={(e) => setForm({ ...form, assigneeName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Priority</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="CRITICAL">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Deadline <span className="text-red-500">*</span></label>
                  <input required type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Dependency (optional)</label>
                <input maxLength={120} placeholder="Task Dependency (optional)" value={form.dependency} onChange={(e) => setForm({ ...form, dependency: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Task Scope <span className="text-red-500">*</span></label>
                <textarea required maxLength={400} rows={2} placeholder="Task Scope" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => { setForm({ ...initialTaskForm, projectId: projects[0]?.id || 'prj-1' }); setFormError(null); }} className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Reset</button>
                <button type="button" onClick={() => { setShowAdd(false); setFormError(null); }} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
