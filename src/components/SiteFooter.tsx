import React, { useState } from 'react';
import { CheckCircle2, Github, Linkedin, Loader2, Twitter, Youtube } from 'lucide-react';
import { submitNewsletterSubscriber } from '../lib/cms';
import type { SiteContentContact } from '../lib/types';
import { sanitizeHref } from '../lib/validation';
import { BrandLogo } from './BrandLogo';

interface SiteFooterProps {
  contact: SiteContentContact;
  onNavigate: (path: string) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ contact, onNavigate }) => {
  const [subEmail, setSubEmail] = useState('');
  const [subBusy, setSubBusy] = useState(false);
  const [subStatus, setSubStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(
    null,
  );

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubBusy(true);
    setSubStatus(null);
    try {
      const result = await submitNewsletterSubscriber(subEmail, '', 'footer');
      setSubEmail('');
      setSubStatus({
        type: 'success',
        msg:
          result === 'already_subscribed'
            ? "You're already on our updates list — thank you!"
            : 'Subscribed! We will share outreach updates and new student guides.',
      });
    } catch (err) {
      setSubStatus({
        type: 'error',
        msg: err instanceof Error ? err.message : 'Could not subscribe right now. Please try again.',
      });
    } finally {
      setSubBusy(false);
    }
  };

  const socials = [
    { label: 'GitHub', href: contact.socialGithub, icon: Github },
    { label: 'LinkedIn', href: contact.socialLinkedin, icon: Linkedin },
    { label: 'X / Twitter', href: contact.socialTwitter, icon: Twitter },
    { label: 'YouTube', href: contact.socialYoutube, icon: Youtube },
  ].filter((s) => Boolean(s.href && sanitizeHref(s.href) !== '#'));

  return (
    <footer className="border-t border-slate-800/80 bg-[#040710] text-slate-400">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        {/* Newsletter signup bar */}
        <div className="mb-12 pb-10 border-b border-slate-800/70 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-lg">
            <h2 className="text-base font-semibold text-white">Stay Updated With Elite Team</h2>
            <p className="text-sm text-slate-400 mt-1">
              Get occasional updates on rural school outreaches, upcoming events, and new free
              learning guides.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="w-full lg:max-w-md space-y-2">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                maxLength={200}
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#080f22] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={subBusy}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold whitespace-nowrap disabled:opacity-60 cursor-pointer"
              >
                {subBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                Subscribe
              </button>
            </div>
            {subStatus && (
              <p
                role={subStatus.type === 'error' ? 'alert' : 'status'}
                className={`inline-flex items-center gap-1.5 text-xs ${
                  subStatus.type === 'error' ? 'text-red-300' : 'text-emerald-300'
                }`}
              >
                {subStatus.type === 'success' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                {subStatus.msg}
              </p>
            )}
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="text-left cursor-pointer mb-4"
            >
              <BrandLogo />
            </button>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              A youth-led community of tech innovators and students advancing computer literacy,
              technology awareness, solution development, and public research.
            </p>
            {socials.length > 0 && (
              <div className="flex items-center gap-3 mt-5">
                {socials.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={sanitizeHref(href)}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={label}
                    className="w-9 h-9 rounded-lg border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-500/60 transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-3">Organisation</h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'About Us', path: '/about' },
                { label: 'Our Team', path: '/team' },
                { label: 'Our Impact', path: '/impact' },
                { label: 'Join Us', path: '/join' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.path)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-3">Work</h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Projects', path: '/projects' },
                { label: 'Initiatives', path: '/initiatives' },
                { label: 'Resources', path: '/resources' },
                { label: 'News & Updates', path: '/news' },
                { label: 'Events', path: '/events' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.path)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-3">Contact</h3>
            <div className="space-y-2 text-sm">
              <p className="text-slate-300">{contact.email || 'eliteteamah@gmail.com'}</p>
              <p>{contact.location}</p>
              <div className="pt-2 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
                >
                  Contact Form
                </button>
                <span aria-hidden="true" className="text-slate-700">·</span>
                <button
                  type="button"
                  onClick={() => onNavigate('/admin')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Founder Portal
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Elite Team. All rights reserved.</p>
          <p>Elite Team! We&apos;re Rising</p>
        </div>
      </div>
    </footer>
  );
};
