import React, { useState } from 'react';
import { PublicLayout } from '../../components/PublicLayout';
import { hasMinLetters, isValidEmail, isValidPhone, sanitizePhoneInput } from '../../utils/validation';
import { AlertCircle, CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const initialForm = { name: '', email: '', phone: '', subject: '', message: '' };
  const [form, setForm] = useState(initialForm);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSent(false);

    const name = form.name.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (name.length < 3 || !hasMinLetters(name, 2)) {
      setError('Please enter a valid full name (at least 3 characters with letters).');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid Pakistani phone number (e.g. +92-300-1234567 [12 digits] or 03001234567 [11 digits]).');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.length < 3 || !hasMinLetters(subject, 2) || message.length < 10) {
      setError('Please enter a valid subject and a message of at least 10 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message || 'Unable to submit inquiry. Please verify your details.');
        setLoading(false);
        return;
      }
      setSent(true);
      setForm(initialForm);
    } catch {
      setError('Network error: could not reach BuildTrack backend server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <section className="relative bg-[#081221] text-white py-20 overflow-hidden">
        <img src="/images/hero-site.jpg" alt="BuildTrack Offices" className="absolute inset-0 w-full h-full object-cover opacity-15" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081221] via-[#0F213B]/95 to-[#081221]/85" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400">
            <span className="h-1.5 w-5 rounded-full bg-amber-400" /> Get In Touch
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mt-2">
            Connect With BuildTrack Pakistan
          </h1>
          <p className="text-slate-300 mt-3 max-w-2xl">
            Schedule an enterprise walkthrough for your construction company, real estate group, or
            infrastructure consultancy.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm border-t-2 border-t-amber-500">
          <h2 className="text-2xl font-bold text-[#0B1526] mb-6">
            Send Us a Message
          </h2>
          {sent && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              Thank you for reaching out! Your inquiry has been received, and our Islamabad team will get back to you within 1 business day.
            </div>
          )}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Full Name *</label>
                <input
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Engr. Salman Tariq"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phone (+92) *</label>
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  maxLength={16}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: sanitizePhoneInput(e.target.value) })}
                  placeholder="+92-300-1234567"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition"
                />
                <p className="text-[11px] text-slate-400 mt-1">Pakistani number required: +92-300-1234567 or 03001234567</p>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email Address *</label>
              <input
                required
                type="email"
                maxLength={150}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@company.pk"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Subject *</label>
              <input
                required
                maxLength={200}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Enterprise Onboarding / Tender Inquiry"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Message *</label>
              <textarea
                required
                rows={4}
                maxLength={1000}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us about your active sites, city, and team size..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition"
              />
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setForm(initialForm);
                  setError('');
                  setSent(false);
                }}
                className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold text-sm transition disabled:opacity-50"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#0B1526] to-[#1E3A8A] hover:from-[#132542] hover:to-[#2563EB] text-white font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60 border border-amber-400/20 bt-btn"
              >
                <Send className="h-4 w-4 text-amber-400" /> {loading ? 'Sending...' : 'Submit Inquiry'}
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-6">
          <div className="bt-card-hover bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-5">
            <h3 className="text-xl font-bold text-[#0B1526]">Headquarters &amp; Regional Offices</h3>
            <div className="space-y-4 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#0B1526]">Islamabad HQ</div>
                  <div>Suite 402, Saudi Pak Tower, Jinnah Avenue, Blue Area, Islamabad</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#0B1526]">Lahore Regional Office</div>
                  <div>Office 12-B, MM Alam Road, Gulberg III, Lahore</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-amber-600" />
                <span>+92-51-111-284-538 | +92-300-8541290</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-[#2563EB]" />
                <span>contact@buildtrack.pk</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden border border-amber-400/25 bg-[#081221] text-white p-6 space-y-3 shadow-lg">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Blue Area, Islamabad — Coordinates
              </span>
              <span className="text-xs bg-white/10 border border-white/10 px-2.5 py-1 rounded-full">33.7077° N, 73.0501° E</span>
            </div>
            <div className="relative h-60 w-full rounded-2xl overflow-hidden border border-white/10 bg-slate-900">
              <iframe
                title="BuildTrack Islamabad Office Map"
                className="absolute inset-x-0 top-0 w-full h-[296px] border-0 opacity-95"
                loading="lazy"
                src="https://www.openstreetmap.org/export/embed.html?bbox=73.040%2C33.699%2C73.068%2C33.717&layer=mapnik&marker=33.7077%2C73.0501"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#081221]/85 to-transparent" />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-300 pt-0.5">
              <span>Suite 402, Saudi Pak Tower, Blue Area</span>
              <a
                href="https://www.openstreetmap.org/?mlat=33.7077&mlon=73.0501#map=16/33.7077/73.0501"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:text-amber-300 font-semibold transition"
              >
                Open Full Map ↗
              </a>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
