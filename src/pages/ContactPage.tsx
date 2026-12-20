import React, { useState } from 'react';
import { CheckCircle2, Clock, Loader2, Mail, MapPin, Phone } from 'lucide-react';
import { submitContactMessage, type PublicSiteBundle } from '../lib/cms';
import { EMAIL_REGEX } from '../lib/validation';

interface ContactPageProps {
  data: PublicSiteBundle;
}

export const ContactPage: React.FC<ContactPageProps> = ({ data }) => {
  const { contact } = data;
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.subject.trim().length < 2) {
      setError('Please include a subject.');
      return;
    }
    if (form.message.trim().length < 10) {
      setError('Please write at least 10 characters in your message.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage(form);
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      setError('Could not send your message right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
      <div className="max-w-3xl mb-12">
        <p className="text-xs font-medium text-cyan-400 mb-3">Contact Us</p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4">
          Connect With Elite Team
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          Reach out for school outreach partnerships, research collaborations, speaking invitations,
          or general inquiries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel rounded-xl p-7 space-y-5">
            <h2 className="text-lg font-semibold text-white">Contact Details</h2>
            <div className="space-y-4 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                <span>{contact.email}</span>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                <span>{contact.phone}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                <span>{contact.location}</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                <span>{contact.officeHours}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className="glass-panel rounded-xl p-10 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-white mb-2">Message Sent</h2>
              <p className="text-slate-300 mb-6">
                Thank you for contacting Elite Team. Authorized founders can view and respond from
                the dashboard inbox.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="glass-panel rounded-xl p-7 space-y-5">
              {error && (
                <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/40 text-sm text-red-200">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-name" className="block text-sm font-medium text-slate-200 mb-1.5">
                    Name *
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    maxLength={140}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-sm font-medium text-slate-200 mb-1.5">
                    Email *
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    maxLength={200}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="c-subject" className="block text-sm font-medium text-slate-200 mb-1.5">
                  Subject *
                </label>
                <input
                  id="c-subject"
                  type="text"
                  required
                  maxLength={180}
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="c-message" className="block text-sm font-medium text-slate-200 mb-1.5">
                  Message *
                </label>
                <textarea
                  id="c-message"
                  required
                  rows={5}
                  maxLength={3000}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
