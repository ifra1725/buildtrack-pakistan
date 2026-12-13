import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../../components/PublicLayout';
import { AnimatedProgress, AnimatedValue, RevealSection } from '../../components/Motion';
import { useApp } from '../../context/AppContext';
import { formatPKR } from '../../data/mockData';
import {
  Activity,
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  HardHat,
  Layers,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wallet,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { projects } = useApp();
  const featured = projects.slice(0, 3);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [previewRole, setPreviewRole] = useState<'ADMIN' | 'PM' | 'CONTRACTOR'>('ADMIN');

  const faqs = [
    {
      q: 'How do Contractors and Project Managers get onboarded onto BuildTrack Pakistan?',
      a: 'New partners apply via the Request Account form with their city and PEC license number. All applications enter a PENDING queue in PostgreSQL and require explicit Administrator approval before login is enabled.',
    },
    {
      q: 'How are PKR budgets and Interim Payment Certificates (IPCs) monitored?',
      a: 'Administrators manage Crore/Lac BOQ allocations and record IPC expenses. Whenever project spending exceeds 80% of its budget, BuildTrack automatically generates an executive Budget Alert notification.',
    },
    {
      q: 'Does the AI Delay Risk module change approved project baselines automatically?',
      a: 'No. BuildTrack AI operates strictly as an advisory decision-support layer—highlighting schedule variance, overdue tasks, and low cement/steel safety buffers alongside actionable resource suggestions.',
    },
    {
      q: 'Can public website visitors see updates made inside the dashboard?',
      a: 'Yes. Both the public portfolio pages and internal role dashboards synchronize against the same PostgreSQL database via REST APIs.',
    },
  ];

  const stats = [
    { label: 'Completed Projects', value: '140+', icon: CheckCircle2, accent: 'border-t-emerald-500 text-emerald-600 bg-emerald-50' },
    { label: 'Ongoing Developments', value: '28', icon: Building2, accent: 'border-t-amber-500 text-amber-600 bg-amber-50' },
    { label: 'PEC Contractors', value: '85+', icon: HardHat, accent: 'border-t-[#2563EB] text-[#2563EB] bg-blue-50' },
    { label: 'Years in Pakistan', value: '18+', icon: Clock, accent: 'border-t-[#0B1526] text-[#0B1526] bg-slate-100' },
  ];

  const services = [
    {
      title: 'End-to-End Project Lifecycle',
      desc: 'Plan high-rise towers, residential enclaves, and motorway interchanges from BOQ feasibility through final handover.',
      icon: Layers,
      tag: 'Portfolio Core',
    },
    {
      title: 'PEC Contractor Governance',
      desc: 'Verify PEC Category C-A/C-1 licenses, NTN compliance, subcontractor assignments, and strict SLA scorecards.',
      icon: Users,
      tag: 'Compliance',
    },
    {
      title: 'PKR Budget & IPC Control',
      desc: 'Track Crore/Lac allocations, Interim Payment Certificates (IPCs), and material burn rates in real time.',
      icon: Wallet,
      tag: 'Financials',
    },
    {
      title: 'AI Delay & Risk Intelligence',
      desc: 'Forecast critical-path slippage from cement/steel stock dips and site variance weeks before delays hit.',
      icon: Sparkles,
      tag: 'Predictive AI',
    },
  ];

  const steps = [
    { num: '01', title: 'Scope & BOQ Setup', desc: 'Define PKR budgets, CDA/LDA milestones, and assign PEC contractors.' },
    { num: '02', title: 'Site Execution & PRs', desc: 'Approve Maple Leaf cement & Amreli rebar requests and manage Kanban tasks.' },
    { num: '03', title: 'Live Photo & IPC Audits', desc: 'Site engineers log daily attendance, cube test reports, and certified bills.' },
    { num: '04', title: 'AI Risk & Handover', desc: 'Mitigate bottlenecks early and deliver landmark projects on schedule.' },
  ];

  const testimonials = [
    {
      quote:
        'BuildTrack reduced our IPC billing cycle in Islamabad from 18 days to 48 hours and eliminated unapproved steel wastage across our DHA sites.',
      author: 'Mian Waqas Habib',
      role: 'Director, Habib Construction Services (Pvt) Ltd',
    },
    {
      quote:
        'Having planned vs actual progress alongside AI cement-stock alerts gave our Lahore engineering team complete visibility before monsoon delays hit.',
      author: 'Engr. Ayesha Siddiqui',
      role: 'Senior Project Manager, Blue Area & DHA Developments',
    },
    {
      quote:
        'Our subcontractors in Rawalpindi and Multan submit daily site photos directly from mobile, keeping leadership and clients aligned in real time.',
      author: 'Engr. Kamran Zahir',
      role: 'CEO, ZKB Infrastructure Partners',
    },
  ];

  const roleSummaries = {
    ADMIN: { label: 'Executive Budget & Approvals', metric: 'PKR 1,072 Cr', badge: 'Company Governance' },
    PM: { label: 'Daily Attendance & PR Sign-offs', metric: '10 Rostered', badge: 'Site Operations' },
    CONTRACTOR: { label: 'Private PRs & Kanban Updates', metric: '100% Isolated', badge: 'Field Portal' },
  };

  return (
    <PublicLayout>
      {/* Hero Section — Architectural Luxury Photography + Obsidian Gradient + Live Showcase Card */}
      <section className="relative bg-[#081221] text-white overflow-hidden">
        <img
          src="/images/hero-site.jpg"
          alt="BuildTrack Pakistan Construction Skyline"
          className="absolute inset-0 w-full h-full object-cover opacity-20 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081221] via-[#0B182E]/95 to-[#0D1E38]/80" />
        <div
          className="bt-grid-drift absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94A3B8 1px, transparent 1px), linear-gradient(to bottom, #94A3B8 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="bt-glow-orb pointer-events-none absolute -top-24 -right-20 h-96 w-96 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="bt-glow-orb pointer-events-none absolute -bottom-28 left-1/4 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-28 lg:pt-20 lg:pb-32 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6 bt-stagger">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/35 text-amber-300 text-xs font-semibold tracking-wide">
              <Award className="h-3.5 w-3.5 text-amber-400" />
              Pakistan&apos;s Premier Construction Lifecycle Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.08] tracking-tight text-white">
              Building the Future with{' '}
              <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-blue-400 bg-clip-text text-transparent">
                Smarter Project Management
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Unify landmark project portfolios, PEC-verified contractor governance, PKR Crore/Lac
              IPC monitoring, permanent site attendance, and AI delay prediction in one luxury
              command workspace.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/login"
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-[#081221] text-sm font-bold shadow-lg shadow-amber-500/25 bt-btn"
              >
                Get Started <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/20 text-white text-sm font-semibold backdrop-blur-md bt-btn"
              >
                Explore Projects
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300 border-t border-white/10">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-amber-400" /> PEC Category C-A Verified
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Live PostgreSQL Architecture
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-blue-400" /> Islamabad • Lahore • Karachi
              </span>
            </div>
          </div>

          {/* Interactive Architectural Showcase + Telemetry Card */}
          <div className="lg:col-span-6">
            <div className="bt-float rounded-3xl bg-[#0F203A]/90 border border-amber-400/25 p-5 shadow-2xl space-y-4 backdrop-blur-xl">
              {/* Visual Architectural Preview Header */}
              <div className="relative h-36 rounded-2xl overflow-hidden border border-white/10">
                <img
                  src="/images/project-karachi-tower.jpg"
                  alt="Flagship Tower Site"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081221]/95 via-[#081221]/40 to-transparent" />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#081221]/80 border border-white/15 text-[11px] font-semibold text-white backdrop-blur-md">
                    <Activity className="h-3.5 w-3.5 text-amber-400" /> Live Portfolio Telemetry
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-300 bg-emerald-950/80 border border-emerald-500/30 px-2.5 py-1 rounded-full backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 bt-live-dot" />
                    PostgreSQL Synced
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-amber-300 font-semibold">
                      National Portfolio
                    </div>
                    <div className="text-sm font-bold text-white">Enterprise Infrastructure &amp; Towers</div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-extrabold text-amber-400 tabular-nums">PKR 1,068+ Cr</div>
                  </div>
                </div>
              </div>

              {/* Interactive Role Preview Tabs */}
              <div className="grid grid-cols-3 gap-1.5 bg-[#081221]/80 p-1 rounded-xl border border-white/10">
                {(['ADMIN', 'PM', 'CONTRACTOR'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setPreviewRole(r)}
                    className={`py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                      previewRole === r
                        ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-[#081221] shadow-sm font-bold'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {r === 'PM' ? 'Project Mgr' : r.charAt(0) + r.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>

              <div
                key={previewRole}
                className="bt-page-enter rounded-xl bg-gradient-to-r from-amber-500/10 to-blue-500/10 border border-amber-400/25 px-3.5 py-2.5 flex items-center justify-between"
              >
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
                    {roleSummaries[previewRole].badge}
                  </div>
                  <div className="text-xs text-white font-medium mt-0.5">
                    {roleSummaries[previewRole].label}
                  </div>
                </div>
                <span className="text-xs font-bold text-amber-300 tabular-nums">
                  {roleSummaries[previewRole].metric}
                </span>
              </div>

              <div className="space-y-2">
                {featured.map((p) => (
                  <Link
                    key={p.id}
                    to={`/projects/${p.id}`}
                    className="group block rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-amber-400/35 p-3 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-white truncate group-hover:text-amber-300 transition">
                        {p.name}
                      </span>
                      <span className="text-[11px] font-bold text-amber-300 tabular-nums shrink-0">
                        <AnimatedValue value={`${p.actualProgress}%`} />
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-0.5 mb-1.5">
                      <span>{p.city} • {p.code}</span>
                      <span className="tabular-nums text-slate-300">{formatPKR(p.budgetPKR)}</span>
                    </div>
                    <AnimatedProgress
                      percent={p.actualProgress}
                      barClass="bg-gradient-to-r from-amber-400 to-blue-500"
                      trackClass="h-1.5 bg-white/10"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Executive Metrics Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bt-stagger">
          {stats.map((s) => (
            <div
              key={s.label}
              className={`group bt-card-hover bg-white rounded-2xl p-5 shadow-md border border-slate-200/80 border-t-2 ${s.accent.split(' ')[0]} flex items-center gap-4`}
            >
              <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 ${s.accent.split(' ').slice(1).join(' ')}`}>
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1526]">
                  <AnimatedValue value={s.value} duration={900} />
                </div>
                <div className="text-xs text-slate-500 font-medium">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Capabilities Bento Showcase with Real Engineering Photography */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-600">
              <span className="h-1.5 w-6 rounded-full bg-amber-500" /> Enterprise Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B1526] mt-2">
              Built for Every Stage of Construction
            </h2>
          </div>
          <Link
            to="/services"
            className="group text-sm font-semibold text-[#0B1526] hover:text-amber-600 inline-flex items-center gap-1.5 transition"
          >
            View All Services <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Featured Engineering Visual Bento Card */}
          <div className="lg:col-span-5 relative rounded-3xl overflow-hidden min-h-[340px] shadow-lg group border border-slate-200/80">
            <img
              src="/images/team-site-engineers.jpg"
              alt="BuildTrack Engineering Field Command"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081221] via-[#081221]/60 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-7 text-white space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[11px] font-semibold">
                Field-to-Boardroom Sync
              </span>
              <h3 className="text-2xl font-bold leading-snug">
                Single Source of Truth Across Sites &amp; Head Office
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                From Islamabad Blue Area towers to Rawalpindi interchanges, every daily attendance
                log, site photo, and purchase approval flows straight into executive ledgers.
              </p>
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 transition pt-1"
              >
                Explore Company Architecture <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* 4 Capability Cards in Clean 2x2 Bento */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5 bt-stagger">
            {services.map((srv) => (
              <div
                key={srv.title}
                className="group bt-card-hover bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="h-11 w-11 rounded-xl bg-[#0B1526] text-amber-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-amber-500 group-hover:to-amber-600 group-hover:text-[#081221] transition-all duration-200 shadow-sm">
                      <srv.icon className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 group-hover:bg-amber-50 group-hover:text-amber-700 transition-colors">
                      {srv.tag}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0B1526] mb-2">
                    {srv.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{srv.desc}</p>
                </div>
                <div className="bt-gold-divider w-0 group-hover:w-full transition-all duration-500 mt-5 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* Featured Landmark Projects — Gallery Grade */}
      <RevealSection className="bg-white py-20 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-600">
                <span className="h-1.5 w-6 rounded-full bg-amber-500" /> Signature Portfolio
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B1526] mt-2">
                Featured Projects Across Pakistan
              </h2>
            </div>
            <Link
              to="/projects"
              className="px-5 py-2.5 rounded-xl bg-[#0B1526] text-white text-sm font-semibold hover:bg-[#172A4A] border border-amber-400/20 bt-btn"
            >
              Explore Full Portfolio
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bt-stagger">
            {featured.map((p) => (
              <Link
                key={p.id}
                to={`/projects/${p.id}`}
                className="bt-card-hover group rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-sm flex flex-col"
              >
                <div className="relative h-60 overflow-hidden">
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081221]/90 via-transparent to-transparent" />
                  <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#081221]/85 text-amber-300 border border-amber-400/30 backdrop-blur-md">
                    {p.category}
                  </span>
                  <span
                    className={`absolute top-3.5 right-3.5 px-3 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md ${
                      p.status === 'COMPLETED'
                        ? 'bg-emerald-600/90 text-white'
                        : p.status === 'DELAYED'
                        ? 'bg-rose-600/90 text-white'
                        : 'bg-[#2563EB]/90 text-white'
                    }`}
                  >
                    {p.status.replace('_', ' ')}
                  </span>
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
                      <MapPin className="h-3.5 w-3.5 text-amber-400" /> {p.city}
                    </span>
                    <span className="text-[11px] font-bold text-amber-300 tracking-wider">{p.code}</span>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#0B1526] group-hover:text-[#2563EB] transition">
                      {p.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{p.location}</p>
                    <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">{p.description}</p>
                  </div>
                  <div className="space-y-2 pt-3.5 border-t border-slate-100">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-[#0B1526] tabular-nums">{formatPKR(p.budgetPKR)}</span>
                      <span className="font-bold text-amber-600 tabular-nums">{p.actualProgress}% Complete</span>
                    </div>
                    <AnimatedProgress
                      percent={p.actualProgress}
                      barClass="bg-gradient-to-r from-[#0B1526] via-[#2563EB] to-amber-500"
                      trackClass="h-2 bg-slate-100"
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* Lifecycle Workflow Steps — Connected Architectural Timeline */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
            Structured Governance
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B1526] mt-2">
            How BuildTrack Delivers Projects
          </h2>
        </div>
        <div className="relative">
          <div className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-amber-300 via-blue-300 to-amber-300" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 bt-stagger relative">
            {steps.map((st) => (
              <div key={st.num} className="group bt-card-hover bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-3">
                <span className="inline-flex h-9 px-3 items-center justify-center rounded-xl bg-[#0B1526] text-amber-400 text-xs font-extrabold tabular-nums group-hover:bg-gradient-to-r group-hover:from-amber-500 group-hover:to-amber-600 group-hover:text-[#081221] transition-all shadow-sm">
                  STEP {st.num}
                </span>
                <h3 className="text-base font-bold text-[#0B1526]">{st.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* Testimonials */}
      <RevealSection className="bg-white py-20 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Trusted Leadership
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B1526] mt-2">
              Engineering Teams Across Pakistan
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bt-stagger">
            {testimonials.map((t) => (
              <div key={t.author} className="bt-card-hover bg-[#FAFBFD] rounded-2xl p-6 border border-slate-200/80 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex gap-1 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="pt-4 mt-5 border-t border-slate-200/70">
                  <div className="font-bold text-sm text-[#0B1526]">{t.author}</div>
                  <div className="text-xs text-slate-500">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* Expandable FAQs */}
      <RevealSection className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
            Frequently Asked Questions
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1526] mt-2">
            Platform Governance &amp; Workflow Answers
          </h2>
        </div>
        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden transition-all hover:border-amber-400/50">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 transition"
                >
                  <span className="font-semibold text-sm text-[#0B1526]">{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-amber-600 shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="bt-page-enter px-6 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </RevealSection>

      {/* CTA Banner — Architectural Luxury Dark Edition */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative overflow-hidden bg-[#081221] rounded-3xl p-10 sm:p-14 text-white flex flex-col lg:flex-row items-center justify-between gap-8 shadow-2xl border border-amber-400/25">
          <img
            src="/images/project-infra-flyover.jpg"
            alt="Infrastructure Construction"
            className="absolute inset-0 w-full h-full object-cover opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#081221]/95 via-[#0F213B]/90 to-[#081221]/85" />
          <div className="bt-glow-orb pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-500/20 blur-3xl" />
          <div className="space-y-3 max-w-xl relative z-10">
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
              Enterprise Deployment
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Ready to Digitize Your Construction Portfolio?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Launch our interactive Admin, Project Manager, or Contractor workspace — or schedule a
              briefing with our Islamabad engineering team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 relative z-10">
            <Link
              to="/login"
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-[#081221] text-sm font-bold shadow-lg shadow-amber-500/20 bt-btn"
            >
              Launch Live Portal
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-semibold backdrop-blur-md bt-btn"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </RevealSection>
    </PublicLayout>
  );
};
