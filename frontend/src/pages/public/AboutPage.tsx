import React from 'react';
import { PublicLayout } from '../../components/PublicLayout';
import { RevealSection } from '../../components/Motion';
import { Award, Building2, Compass, ShieldCheck, Target, Users } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const leadership = [
    { name: 'Engr. Tariq Mahmood Qureshi', role: 'Chief Executive & Managing Director', exp: '22 Yrs • NUST Civil' },
    { name: 'Engr. Ayesha Siddiqui', role: 'Head of Commercial & High-Rise PMO', exp: '14 Yrs • UET Lahore' },
    { name: 'Engr. Bilal Ahmed Khan', role: 'Director of Highways & Infrastructure', exp: '16 Yrs • PEC Fellow' },
    { name: 'Hina Qureshi', role: 'Lead Quantity Surveyor & Cost Control', exp: '11 Yrs • RICS / BOQ' },
  ];

  return (
    <PublicLayout>
      <section className="relative bg-[#081221] text-white py-20 overflow-hidden">
        <img src="/images/team-site-engineers.jpg" alt="BuildTrack Team" className="absolute inset-0 w-full h-full object-cover opacity-15" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081221] via-[#0F213B]/95 to-[#081221]/85" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400">
            <span className="h-1.5 w-5 rounded-full bg-amber-400" /> About BuildTrack Pakistan
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mt-2">
            Engineering Transparency Into Every Square Foot
          </h1>
          <p className="text-slate-300 mt-4 max-w-3xl leading-relaxed">
            Founded to modernize Pakistan&apos;s construction industry, BuildTrack bridges real-world
            engineering execution with enterprise digital governance across Islamabad, Lahore,
            Karachi, Rawalpindi, and Multan.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <RevealSection className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <img
          src="/images/team-site-engineers.jpg"
          alt="BuildTrack Engineering Team"
          className="rounded-3xl shadow-lg border border-slate-200/80 w-full h-[390px] object-cover"
        />
        <div className="space-y-5">
          <div className="bt-card-hover bg-white p-6 rounded-2xl border border-slate-200/80 border-l-4 border-l-amber-500 shadow-sm">
            <div className="flex items-center gap-3 text-[#0B1526] font-bold text-lg mb-2">
              <Target className="h-5 w-5 text-amber-600" /> Our Mission
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Empower Pakistani developers, engineering consultants, and PEC-licensed contractors
              with real-time schedule visibility, transparent PKR cost controls, and proactive AI
              risk intelligence.
            </p>
          </div>
          <div className="bt-card-hover bg-white p-6 rounded-2xl border border-slate-200/80 border-l-4 border-l-[#2563EB] shadow-sm">
            <div className="flex items-center gap-3 text-[#0B1526] font-bold text-lg mb-2">
              <Compass className="h-5 w-5 text-[#2563EB]" /> Our Vision
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              To become Pakistan&apos;s standard digital construction operating system — eliminating
              cost overruns, material leakages, and unmonitored site delays nationwide.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-2 bt-stagger">
            {[
              { label: 'Value Managed', val: 'PKR 10.7B+' },
              { label: 'Cities Active', val: '12 Cities' },
              { label: 'Safety Compliance', val: '99.2%' },
            ].map((s) => (
              <div key={s.label} className="bt-card-hover bg-[#081221] text-white p-4 rounded-2xl text-center border border-amber-400/20">
                <div className="text-xl font-extrabold text-amber-400 tabular-nums">{s.val}</div>
                <div className="text-xs text-slate-300 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        </RevealSection>
      </section>

      <section className="bg-white py-16 border-t border-slate-200">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-[#0F2942] mb-8">
            Executive &amp; Engineering Leadership
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 bt-stagger">
            {leadership.map((l) => (
              <div key={l.name} className="bt-card-hover p-6 rounded-2xl bg-slate-50/70 border border-slate-200/80">
                <div className="h-12 w-12 rounded-full bg-[#0F2942] text-white flex items-center justify-center font-bold mb-4 ring-2 ring-blue-100">
                  {l.name
                    .split(' ')
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join('')}
                </div>
                <h3 className="font-bold text-[#0F2942]">{l.name}</h3>
                <p className="text-xs text-[#2563EB] font-semibold mt-1">{l.role}</p>
                <p className="text-xs text-slate-500 mt-3 flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5" /> {l.exp}
                </p>
              </div>
            ))}
          </div>
        </RevealSection>
      </section>
    </PublicLayout>
  );
};
