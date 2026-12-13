import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';
import { ArrowUp, Mail, MapPin, Menu, Phone, ShieldCheck, X } from 'lucide-react';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About Us' },
    { to: '/services', label: 'Services' },
    { to: '/projects', label: 'Projects' },
    { to: '/contact', label: 'Contact' },
  ];

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 320);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-[#0B1526] overflow-x-hidden">
      {/* Top Bar */}
      <div className="bg-[#081221] text-slate-300 text-xs py-2.5 px-4 hidden md:block border-b border-amber-500/20">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              Jinnah Avenue, Blue Area, Islamabad | Gulberg III, Lahore
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-amber-400" />
              +92-51-111-284-538
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/25 text-amber-300 font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
              PEC Category C-A Compliant Platform
            </span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_12px_rgba(11,21,38,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="focus:outline-none">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-2xl border border-slate-200/60">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-4 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-[#0B1526] text-white shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-[#0B1526] hover:bg-white/70'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {user ? (
              <Link
                to="/app/dashboard"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0B1526] to-[#1E3A8A] text-white text-sm font-semibold hover:from-[#12223C] hover:to-[#2563EB] transition shadow-sm border border-amber-400/25 bt-btn"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-[#0B1526] hover:bg-slate-100 transition bt-btn"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-[#081221] text-sm font-bold transition shadow-sm shadow-amber-500/20 bt-btn"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-xl text-[#0F2942] hover:bg-slate-100 transition"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="bt-modal-enter md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-1.5 shadow-lg">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-blue-50 text-[#2563EB] font-semibold' : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2.5 border-t border-slate-100 flex gap-2">
              {user ? (
                <Link
                  to="/app/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-[#0F2942] text-white text-sm font-semibold"
                >
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl border border-slate-200 text-[#0F2942] text-sm font-semibold"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 bt-page-enter">{children}</main>

      {/* Back to Top floating button */}
      {showTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="bt-modal-enter fixed bottom-6 left-6 z-40 p-3 rounded-full bg-[#0F2942] hover:bg-[#2563EB] text-white shadow-lg border border-white/15 transition-all duration-200 active:scale-95"
          title="Back to top"
          aria-label="Back to top"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {/* Footer */}
      <footer className="bg-gradient-to-b from-[#081221] to-[#050C17] text-slate-300 pt-16 pb-8 border-t-2 border-amber-500/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div className="space-y-4">
            <BrandLogo light />
            <p className="text-sm text-slate-400 leading-relaxed">
              Building Projects. Managing Progress. Delivering Success. Pakistan&apos;s enterprise
              construction lifecycle &amp; PEC contractor management platform.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm tracking-wide">Navigation</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {[
                { to: '/', label: 'Home' },
                { to: '/about', label: 'About BuildTrack' },
                { to: '/services', label: 'Services' },
                { to: '/projects', label: 'Projects Portfolio' },
                { to: '/contact', label: 'Contact Us' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })}
                    className="hover:text-amber-400 transition"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm tracking-wide">Core Capabilities</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>BOQ &amp; IPC Financial Tracking</li>
              <li>PEC Contractor Governance</li>
              <li>Site Material &amp; PR Approvals</li>
              <li>AI Delay &amp; Risk Prediction</li>
              <li>Role-Based Site Portals</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm tracking-wide">Pakistan Offices</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Suite 402, Saudi Pak Tower, Blue Area, Islamabad</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-amber-400 shrink-0" />
                <span>+92-51-111-284-538</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-amber-400 shrink-0" />
                <span>contact@buildtrack.pk</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-2">
          <span>© 2026 BuildTrack Pakistan (Pvt) Ltd. All rights reserved.</span>
          <span className="text-amber-200/60">Engineered for Commercial, Residential &amp; Infrastructure Excellence</span>
        </div>
      </footer>
    </div>
  );
};
