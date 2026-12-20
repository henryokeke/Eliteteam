import React from 'react';
import { Github, Linkedin, Twitter, Youtube } from 'lucide-react';
import type { SiteContentContact } from '../lib/types';
import { sanitizeHref } from '../lib/validation';
import { BrandLogo } from './BrandLogo';

interface SiteFooterProps {
  contact: SiteContentContact;
  onNavigate: (path: string) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ contact, onNavigate }) => {
  const socials = [
    { label: 'GitHub', href: contact.socialGithub, icon: Github },
    { label: 'LinkedIn', href: contact.socialLinkedin, icon: Linkedin },
    { label: 'X / Twitter', href: contact.socialTwitter, icon: Twitter },
    { label: 'YouTube', href: contact.socialYoutube, icon: Youtube },
  ].filter((s) => Boolean(s.href && sanitizeHref(s.href) !== '#'));

  return (
    <footer className="border-t border-slate-800/80 bg-[#040710] text-slate-400">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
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
