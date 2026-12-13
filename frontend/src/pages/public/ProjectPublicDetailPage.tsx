import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { PublicLayout } from '../../components/PublicLayout';
import { useApp } from '../../context/AppContext';
import { formatPKR } from '../../data/mockData';
import { ArrowLeft, Building2, Calendar, HardHat, MapPin, UserCheck, Wallet } from 'lucide-react';

export const ProjectPublicDetailPage: React.FC = () => {
  const { id } = useParams();
  const { projects } = useApp();
  const project = projects.find((p) => p.id === id) || projects[0];

  const gallery = [
    project.imageUrl,
    '/images/hero-site.jpg',
    '/images/team-site-engineers.jpg',
  ];

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F2942] hover:text-[#2563EB] transition"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Projects Portfolio
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <img
              src={project.imageUrl}
              alt={project.name}
              className="w-full h-[380px] object-cover rounded-2xl shadow-sm border border-slate-200/80"
            />
            <div className="grid grid-cols-3 gap-4">
              {gallery.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`${project.name} view ${i + 1}`}
                  className="h-28 w-full object-cover rounded-xl border border-slate-200 bt-card-hover"
                />
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-[#0F2942] text-white">
                {project.code}
              </span>
              <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-[#2563EB]">
                {project.status.replace('_', ' ')}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-[#0F2942]">{project.name}</h1>
            <p className="text-sm text-slate-600 leading-relaxed">{project.description}</p>

            <div className="space-y-3 pt-2 border-t border-slate-100 text-sm">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-[#2563EB]" />
                <span>{project.location}, {project.city}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Building2 className="h-4 w-4 text-[#2563EB]" />
                <span>Category: {project.category}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <UserCheck className="h-4 w-4 text-[#2563EB]" />
                <span>PM: {project.managerName}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <HardHat className="h-4 w-4 text-[#2563EB]" />
                <span>Contractor: {project.contractorName}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Wallet className="h-4 w-4 text-[#2563EB]" />
                <span>Budget: {formatPKR(project.budgetPKR)}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 text-[#2563EB]" />
                <span>
                  {project.startDate} → {project.completionDate || project.deadline}
                </span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span>Completion Progress</span>
                <span className="text-[#2563EB] tabular-nums">{project.actualProgress}%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="bt-progress-fill h-full bg-[#2563EB] rounded-full"
                  style={{ width: `${project.actualProgress}%` }}
                />
              </div>
            </div>

            <Link
              to="/login"
              className="block text-center w-full py-3 rounded-xl bg-[#0F2942] text-white text-sm font-semibold hover:bg-[#1B3B5C] transition bt-btn"
            >
              Inspect Inside Management Portal
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};
