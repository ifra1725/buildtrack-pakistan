import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../../components/BrandLogo';
import { Role } from '../../types';
import { hasMinLetters, isValidEmail, isValidPhone, sanitizePhoneInput } from '../../utils/validation';
import { ArrowLeft, Briefcase, CheckCircle2, Clock, Eye, EyeOff, HardHat, Shield } from 'lucide-react';

const ROLE_OPTIONS: { value: Role; label: string; desc: string; icon: React.FC<any> }[] = [
  { value: 'ADMIN', label: 'Admin', desc: 'Full governance & approvals', icon: Shield },
  { value: 'PROJECT_MANAGER', label: 'Project Manager', desc: 'Sites, schedule & PRs', icon: Briefcase },
  { value: 'CONTRACTOR', label: 'Contractor', desc: 'Assigned jobs & progress', icon: HardHat },
];

export const LoginPage: React.FC = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>('ADMIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await login(email, password, role);
    setLoading(false);
    if (res.ok) navigate('/app/dashboard');
    else setError(res.error || 'Login failed');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      <div className="hidden lg:flex lg:w-5/12 bg-[#081221] text-white p-12 flex-col justify-between relative overflow-hidden">
        <img
          src="/images/hero-site.jpg"
          alt="BuildTrack Architecture"
          className="absolute inset-0 w-full h-full object-cover opacity-20 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#081221]/90 via-[#0C192F]/90 to-[#081221]/95" />
        <div
          className="absolute inset-0 opacity-[0.1] bt-grid-drift"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94A3B8 1px, transparent 1px), linear-gradient(to bottom, #94A3B8 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />
        <div className="bt-glow-orb absolute -top-24 -left-20 h-72 w-72 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />
        <div
          className="bt-glow-orb absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-[#2563EB]/25 blur-3xl pointer-events-none"
          style={{ animationDelay: '2.5s' }}
        />

        <div className="relative z-10 bt-word-reveal" style={{ animationDelay: '40ms' }}>
          <Link to="/"><BrandLogo light size="lg" /></Link>
        </div>

        <div className="relative z-10 space-y-5">
          <span
            className="bt-word-reveal inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/35 text-amber-300 text-xs font-semibold"
            style={{ animationDelay: '100ms' }}
          >
            <span className="h-2 w-2 rounded-full bg-amber-400 bt-live-dot" />
            Enterprise Workspace
          </span>

          <h2 className="text-3xl xl:text-[36px] font-extrabold leading-snug">
            {[
              { text: 'Command', accent: false },
              { text: 'Center', accent: false },
              { text: 'for', accent: false },
              { text: 'Construction', accent: true },
              { text: 'Lifecycle', accent: true },
              { text: 'Governance', accent: true },
            ].map((w, idx) => (
              <span
                key={w.text}
                className={`bt-word-reveal inline-block mr-2 ${w.accent ? 'text-amber-400' : 'text-white'}`}
                style={{ animationDelay: `${160 + idx * 90}ms` }}
              >
                {w.text}
              </span>
            ))}
          </h2>

          <p className="text-slate-300 text-sm leading-relaxed">
            {[
              'Access', 'live', 'PKR', 'budget', 'ledgers,', 'PEC', 'contractor', 'scorecards,',
              'Kanban', 'tasks,', 'date-wise', 'attendance', 'logs,', 'and', 'AI', 'schedule',
              'risk', 'insights', 'tailored', 'to', 'your', 'role.',
            ].map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="bt-word-reveal inline-block mr-1.5"
                style={{ animationDelay: `${620 + idx * 35}ms` }}
              >
                {word}
              </span>
            ))}
          </p>

          {/* Moving capability ticker inside left panel */}
          <div className="pt-2 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            <div className="bt-marquee flex items-center gap-2.5 w-max">
              {[
                'PKR Budget Ledgers',
                'PEC Contractor Governance',
                'Kanban Milestones',
                'Permanent Attendance',
                'Private PR Workflow',
                'AI Delay Risk Engine',
                'PKR Budget Ledgers',
                'PEC Contractor Governance',
                'Kanban Milestones',
                'Permanent Attendance',
                'Private PR Workflow',
                'AI Delay Risk Engine',
              ].map((pill, i) => (
                <span
                  key={`${pill}-${i}`}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.07] border border-amber-400/20 text-[11px] font-medium text-amber-200 whitespace-nowrap"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400 bt-text-drift border-t border-white/10 pt-4">
          {[
            'Building Projects.',
            'Managing Progress.',
            'Delivering Success.',
          ].map((phrase, idx) => (
            <span
              key={phrase}
              className="bt-word-reveal inline-block mr-2"
              style={{ animationDelay: `${1250 + idx * 140}ms` }}
            >
              {phrase}
            </span>
          ))}
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bt-page-enter">
        <div className="w-full max-w-md space-y-6 bg-white p-8 rounded-3xl shadow-md border border-slate-200/80 border-t-2 border-t-amber-500">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-xs font-semibold text-slate-500 hover:text-[#0B1526] inline-flex items-center gap-1 transition">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
            </Link>
            <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 rounded-full">JWT Secured</span>
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-[#0B1526]">Sign In to BuildTrack</h1>
            <p className="text-sm text-slate-500 mt-1">Select your role and enter credentials.</p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {ROLE_OPTIONS.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRole(r.value)}
                className={`p-3 rounded-xl border text-center transition bt-btn ${
                  role === r.value
                    ? 'border-amber-500 bg-amber-50/70 text-[#0B1526] shadow-sm'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <r.icon className={`h-4 w-4 mx-auto mb-1 ${role === r.value ? 'text-amber-600' : ''}`} />
                <div className="text-[11px] font-semibold">{r.label}</div>
              </button>
            ))}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium bt-modal-enter">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email Address</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@buildtrack.pk"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-600">Password</label>
                <Link to="/forgot-password" className="text-xs font-semibold text-[#2563EB] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#0F2942] hover:bg-[#1B3B5C] text-white font-semibold text-sm transition disabled:opacity-60 shadow-sm bt-btn"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-xs text-slate-500">
            New contractor or project manager?{' '}
            <Link to="/register" className="text-[#2563EB] font-semibold hover:underline">
              Request Account Registration
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register } = useApp();
  const initialForm = {
    name: '',
    email: '',
    phone: '+92-300-',
    city: 'Islamabad',
    role: 'CONTRACTOR' as Role,
    password: '',
    confirmPassword: '',
    companyName: '',
    pecLicense: '',
    designation: '',
  };
  const [form, setForm] = useState(initialForm);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = form.name.trim();
    const cleanEmail = form.email.trim();
    const cleanPhone = form.phone.trim();
    if (cleanName.length < 3 || !hasMinLetters(cleanName, 2)) {
      setError('Full name must be at least 3 characters and include letters.');
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(cleanPhone)) {
      setError('Please enter a valid Pakistani phone number (e.g. +92-300-1234567 [12 digits] or 03001234567 [11 digits]).');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setLoading(true);
    const { confirmPassword: _cp, ...payload } = form;
    const res = await register({ ...payload, name: cleanName, email: cleanEmail, phone: cleanPhone });
    setLoading(false);
    if (res.ok) {
      setSubmitted(true);
    } else {
      setError(res.error || 'Registration failed');
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="bt-modal-enter w-full max-w-lg bg-white rounded-2xl p-8 border border-slate-200/80 shadow-sm space-y-5 text-center">
          <div className="mx-auto h-14 w-14 rounded-full bg-blue-50 flex items-center justify-center">
            <Clock className="h-7 w-7 text-[#2563EB]" />
          </div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Request Submitted!</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your registration request has been sent to the <strong>BuildTrack Admin</strong> for review.
            Once your account is <strong className="text-emerald-600">approved</strong>, you will be able to login with your email and password.
          </p>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 text-left space-y-1">
            <div><strong>Name:</strong> {form.name}</div>
            <div><strong>Email:</strong> {form.email}</div>
            <div><strong>Role:</strong> {form.role.replace('_', ' ')}</div>
            <div><strong>City:</strong> {form.city}</div>
            <div><strong>Status:</strong> <span className="text-[#2563EB] font-bold">⏳ PENDING</span></div>
          </div>
          <Link
            to="/login"
            className="inline-block px-6 py-3 rounded-xl bg-[#0F2942] text-white font-semibold text-sm hover:bg-[#1B3B5C] transition bt-btn"
          >
            Go to Login Page
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 bt-page-enter">
      <div className="w-full max-w-lg bg-white rounded-2xl p-8 border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <Link to="/"><BrandLogo size="sm" /></Link>
          <Link to="/login" className="text-xs font-semibold text-[#2563EB] hover:underline">Already have an account?</Link>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Request BuildTrack Account</h1>
          <p className="text-sm text-slate-500 mt-1">
            Admin reviews every request. Only Project Managers and Contractors can register.
          </p>
        </div>
        {error && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Engr. Hamza Tariq"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                <option>Islamabad</option>
                <option>Lahore</option>
                <option>Karachi</option>
                <option>Rawalpindi</option>
                <option>Multan</option>
                <option>Peshawar</option>
                <option>Faisalabad</option>
                <option>Quetta</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="partner@company.pk"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Phone (+92) *</label>
              <input
                required
                type="tel"
                inputMode="tel"
                maxLength={16}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: sanitizePhoneInput(e.target.value) })}
                placeholder="+92-300-1234567"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Account Role *</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            >
              <option value="PROJECT_MANAGER">Project Manager</option>
              <option value="CONTRACTOR">Contractor</option>
            </select>
          </div>
          {form.role === 'CONTRACTOR' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Company Name</label>
                <input
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  placeholder="XYZ Construction (Pvt) Ltd"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">PEC License No.</label>
                <input
                  value={form.pecLicense}
                  onChange={(e) => setForm({ ...form, pecLicense: e.target.value })}
                  placeholder="PEC-C1/XXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Password *</label>
              <div className="relative">
                <input
                  required
                  type={showPass ? 'text' : 'password'}
                  minLength={8}
                  maxLength={72}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-[#0F2942]"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Confirm Password *</label>
              <div className="relative">
                <input
                  required
                  type={showConfirm ? 'text' : 'password'}
                  minLength={8}
                  maxLength={72}
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Re-enter password"
                  className={`w-full px-3.5 pr-10 py-2.5 rounded-xl border text-sm ${
                    form.confirmPassword && form.confirmPassword !== form.password
                      ? 'border-rose-400 bg-rose-50/40'
                      : 'border-slate-200'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-[#0F2942]"
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {form.confirmPassword && form.confirmPassword !== form.password && (
                <p className="text-[11px] text-rose-600 mt-1">Passwords do not match.</p>
              )}
            </div>
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setForm(initialForm);
                setError('');
              }}
              className="px-4 py-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold text-sm transition disabled:opacity-50"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm transition disabled:opacity-60 bt-btn"
            >
              {loading ? 'Submitting...' : 'Submit Registration Request'}
            </button>
          </div>
          <p className="text-[11px] text-slate-400 text-center">
            Note: Only the Administrator can approve or reject registration requests.
          </p>
        </form>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setError('Please enter a valid registered email address.');
      return;
    }
    try {
      await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
    } catch {
      // Offline confirmation
    }
    setEmail(cleanEmail);
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 bt-page-enter">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 border border-slate-200/80 shadow-sm space-y-5">
        <Link to="/login" className="text-xs font-semibold text-slate-500 hover:text-[#0F2942] inline-flex items-center gap-1">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
        </Link>
        <h1 className="text-2xl font-bold text-[#0F2942]">Reset Password</h1>
        <p className="text-sm text-slate-500">
          Enter your registered BuildTrack Pakistan email to receive recovery instructions.
        </p>
        {error && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{error}</div>}
        {sent ? (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            Password reset link sent to <strong>{email}</strong>.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@buildtrack.pk"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#0F2942] hover:bg-[#1B3B5C] text-white font-semibold text-sm bt-btn"
            >
              Send Reset Instructions
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
