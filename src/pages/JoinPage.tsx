import React, { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { submitMembershipApplication } from '../lib/cms';
import { AREAS_OF_INTEREST } from '../lib/defaults';
import { EMAIL_REGEX } from '../lib/validation';

export const JoinPage: React.FC = () => {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    areaOfInterest: AREAS_OF_INTEREST[0] as string,
    skills: '',
    motivation: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.location.trim().length < 2) {
      setError('Please enter your city or country.');
      return;
    }
    if (form.skills.trim().length < 2) {
      setError('Please share your skills or experience.');
      return;
    }
    if (form.motivation.trim().length < 10) {
      setError('Please write at least a brief sentence on why you want to join.');
      return;
    }

    setSubmitting(true);
    try {
      await submitMembershipApplication(form);
      setSubmitted(true);
      setForm({
        fullName: '',
        email: '',
        phone: '',
        location: '',
        areaOfInterest: AREAS_OF_INTEREST[0],
        skills: '',
        motivation: '',
      });
    } catch {
      setError('We could not submit your application right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
      <div className="mb-10">
        <p className="text-xs font-medium text-cyan-400 mb-3">Join Us</p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4">
          Become Part of Elite Team
        </h1>
        <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
          Apply to volunteer, collaborate on research, support rural computer literacy outreach, or
          contribute your skills to our community. Your information is kept private and reviewed
          only by authorized founders.
        </p>
      </div>

      {submitted ? (
        <div className="glass-panel rounded-xl p-10 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-white mb-2">Application Received</h2>
          <p className="text-slate-300 max-w-md mx-auto mb-6 leading-relaxed">
            Thank you for applying to Elite Team. Our leadership team will review your application
            and follow up via email.
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="px-5 py-2.5 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors cursor-pointer"
          >
            Submit Another Application
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="glass-panel rounded-xl p-7 sm:p-9 space-y-6">
          {error && (
            <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/40 text-sm text-red-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="join-name" className="block text-sm font-medium text-slate-200 mb-1.5">
                Full Name *
              </label>
              <input
                id="join-name"
                type="text"
                required
                maxLength={140}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
                placeholder="Your full name"
              />
            </div>

            <div>
              <label htmlFor="join-email" className="block text-sm font-medium text-slate-200 mb-1.5">
                Email Address *
              </label>
              <input
                id="join-email"
                type="email"
                required
                maxLength={200}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="join-phone" className="block text-sm font-medium text-slate-200 mb-1.5">
                Phone Number <span className="text-slate-500">(optional)</span>
              </label>
              <input
                id="join-phone"
                type="tel"
                maxLength={40}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
                placeholder="+234 ..."
              />
            </div>

            <div>
              <label
                htmlFor="join-location"
                className="block text-sm font-medium text-slate-200 mb-1.5"
              >
                Location *
              </label>
              <input
                id="join-location"
                type="text"
                required
                maxLength={160}
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
                placeholder="City, Country"
              />
            </div>
          </div>

          <div>
            <label htmlFor="join-area" className="block text-sm font-medium text-slate-200 mb-1.5">
              Area of Interest *
            </label>
            <select
              id="join-area"
              value={form.areaOfInterest}
              onChange={(e) => setForm({ ...form, areaOfInterest: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
            >
              {AREAS_OF_INTEREST.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="join-skills" className="block text-sm font-medium text-slate-200 mb-1.5">
              Skills & Experience *
            </label>
            <textarea
              id="join-skills"
              required
              rows={3}
              maxLength={1500}
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
              placeholder="Software development, teaching, research, design, media production, community organizing..."
            />
          </div>

          <div>
            <label
              htmlFor="join-motivation"
              className="block text-sm font-medium text-slate-200 mb-1.5"
            >
              Motivation for Joining *
            </label>
            <textarea
              id="join-motivation"
              required
              rows={4}
              maxLength={2500}
              value={form.motivation}
              onChange={(e) => setForm({ ...form, motivation: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
              placeholder="Tell us why you want to collaborate with Elite Team and how you hope to contribute..."
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? 'Submitting Application...' : 'Submit Application'}
          </button>
        </form>
      )}
    </div>
  );
};
