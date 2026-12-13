import React from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../../components/PublicLayout';
import { RevealSection } from '../../components/Motion';
import {
  Activity,
  BarChart3,
  ClipboardCheck,
  HardHat,
  Layers,
  PackageSearch,
  ShieldAlert,
  Wallet,
} from 'lucide-react';

export const ServicesPage: React.FC = () => {
  const items = [
    {
      title: 'Project Management',
      desc: 'Centralized oversight of commercial towers, residential enclaves, and highway packages with multi-tab project workspaces.',
      icon: Layers,
    },
    {
      title: 'Contractor Management',
      desc: 'PEC license verification, NTN tracking, subcontractor rosters, and automated SLA & on-time performance scoring.',
      icon: HardHat,
    },
    {
      title: 'Construction Planning',
      desc: 'Phase-wise milestones, Kanban execution boards, task dependencies, and critical-path visibility.',
      icon: ClipboardCheck,
    },
    {
      title: 'Resource Management',
      desc: 'Track site engineers, HSE officers, daily attendance, cement/steel inventories, and purchase approvals.',
      icon: PackageSearch,
    },
    {
      title: 'Budget Monitoring (PKR)',
      desc: 'Real-time Crore/Lac budget tracking, IPC billing logs, category expense breakdowns, and variance charts.',
      icon: Wallet,
    },
    {
      title: 'Progress Tracking',
      desc: 'Site photo reports, concrete cube lab attachments, completion percentage logs, and client-ready exports.',
      icon: Activity,
    },
    {
      title: 'AI Risk Management',
      desc: 'Decision-support delay predictions comparing planned vs actual progress with actionable mitigation suggestions.',
      icon: ShieldAlert,
    },
    {
      title: 'Executive Analytics',
      desc: 'Boardroom charts covering contractor performance, material burn rates, attendance, and financial utilization.',
      icon: BarChart3,
    },
  ];

  return (
    <PublicLayout>
      <section className="relative bg-[#081221] text-white py-20 overflow-hidden">
        <img src="/images/project-infra-flyover.jpg" alt="Infrastructure Engineering" className="absolute inset-0 w-full h-full object-cover opacity-15" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081221] via-[#0F213B]/95 to-[#081221]/85" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400">
            <span className="h-1.5 w-5 rounded-full bg-amber-400" /> Platform Services
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mt-2">
            Complete Construction Lifecycle Solutions
          </h1>
          <p className="text-slate-300 mt-3 max-w-2xl">
            Every module inside BuildTrack is tailored for real-world Pakistani engineering
            workflows, PEC compliance, and multi-site contractor governance.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <RevealSection className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 bt-stagger">
          {items.map((item) => (
            <div
              key={item.title}
              className="bt-card-hover group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="h-11 w-11 rounded-xl bg-[#0B1526] text-amber-400 flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-amber-500 group-hover:to-amber-600 group-hover:text-[#081221]">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-[#0B1526] mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
              <div className="bt-gold-divider w-0 group-hover:w-full transition-all duration-500 mt-5 rounded-full" />
            </div>
          ))}
        </RevealSection>
        <div className="mt-12 text-center">
          <Link
            to="/login"
            className="inline-flex px-7 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-[#081221] text-sm font-bold hover:from-amber-400 hover:to-amber-500 transition shadow-md shadow-amber-500/20 bt-btn"
          >
            Experience All Modules in Live Portal
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
};
