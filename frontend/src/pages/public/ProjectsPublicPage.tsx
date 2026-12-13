import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../../components/PublicLayout';
import { RevealSection } from '../../components/Motion';
import { useApp } from '../../context/AppContext';
import { formatPKR } from '../../data/mockData';
import { ProjectCategory } from '../../types';
import { Calendar, CheckCircle2, Clock, MapPin } from 'lucide-react';

export const ProjectsPublicPage: React.FC = () => {
  const { projects } = useApp();
  const [filter, setFilter] = useState<'ALL' | ProjectCategory>('ALL');

  const filtered =
    filter === 'ALL' ? projects : projects.filter((p) => p.category === filter);
  const completed = filtered.filter((p) => p.status === 'COMPLETED');
  const ongoing = filtered.filter((p) => p.status !== 'COMPLETED');

  const renderCard = (p: (typeof projects)[0]) => (
    <Link
      key={p.id}
      to={`/projects/${p.id}`}
      className="bt-card-hover group bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm flex flex-col"
    >
      <div className="relative h-52 overflow-hidden">
        <img
          src={p.imageUrl}
          alt={p.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#0F1D32]/90 text-white">
          {p.category}
        </span>
        <span
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
            p.status === 'COMPLETED'
              ? 'bg-emerald-600 text-white'
              : p.status === 'DELAYED'
              ? 'bg-rose-600 text-white'
              : 'bg-[#2563EB] text-white'
          }`}
        >
          {p.status.replace('_', ' ')}
        </span>
      </div>
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
            {p.location}, {p.city}
          </div>
          <h3 className="text-lg font-bold text-[#0F2942] group-hover:text-[#2563EB] transition">
            {p.name}
          </h3>
          <p className="text-sm text-slate-600 mt-2 line-clamp-2">{p.description}</p>
        </div>
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="font-semibold text-[#0F2942] tabular-nums">{formatPKR(p.budgetPKR)}</span>
          <span className="flex items-center gap-1 text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            {p.completionDate ? `Completed ${p.completionDate}` : `Target ${p.deadline}`}
          </span>
        </div>
      </div>
    </Link>
  );

  return (
    <PublicLayout>
      <section className="relative bg-[#081221] text-white py-20 overflow-hidden">
        <img src="/images/project-karachi-tower.jpg" alt="Portfolio Projects" className="absolute inset-0 w-full h-full object-cover opacity-15" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081221] via-[#0F213B]/95 to-[#081221]/85" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400">
              <span className="h-1.5 w-5 rounded-full bg-amber-400" /> Project Portfolio
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold mt-2">
              Landmark Developments Across Pakistan
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'COMMERCIAL', 'RESIDENTIAL', 'INFRASTRUCTURE'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition bt-btn ${
                  filter === cat
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-[#081221] font-bold shadow-sm'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20 border border-white/15'
                }`}
              >
                {cat === 'ALL' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
        <RevealSection>
          <div className="flex items-center gap-2.5 mb-6">
            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            <h2 className="text-2xl font-bold text-[#0F2942]">
              Completed Projects ({completed.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bt-stagger">{completed.map(renderCard)}</div>
        </RevealSection>

        <RevealSection delayMs={100}>
          <div className="flex items-center gap-2.5 mb-6">
            <Clock className="h-6 w-6 text-[#2563EB]" />
            <h2 className="text-2xl font-bold text-[#0F2942]">
              Ongoing Projects ({ongoing.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bt-stagger">{ongoing.map(renderCard)}</div>
        </RevealSection>
      </div>
    </PublicLayout>
  );
};
