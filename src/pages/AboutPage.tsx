import React from 'react';
import { ArrowRight } from 'lucide-react';
import { MediaImg } from '../components/MediaImg';
import type { PublicSiteBundle } from '../lib/cms';
import { ASSETS } from '../lib/defaults';

interface AboutPageProps {
  data: PublicSiteBundle;
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ data, onNavigate }) => {
  const { home, about, customSections } = data;
  const aboutSections = customSections.filter((s) => s.page === 'about');

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch mb-20">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-medium text-cyan-400 mb-3">About Elite Team</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-tight mb-5">
            {about.title}
          </h1>
          <p className="text-lg text-cyan-200/90 font-medium mb-4 leading-snug">
            {about.subtitle}
          </p>
          <p className="text-base text-slate-300 leading-relaxed mb-4">{about.overview}</p>
          {about.story && (
            <p className="text-base text-slate-400 leading-relaxed mb-8">{about.story}</p>
          )}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/team')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
            >
              Meet the Founding Team
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/join')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-200 border border-slate-700 hover:border-cyan-400/70 rounded-lg transition-colors cursor-pointer"
            >
              Volunteer or Join
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 flex items-center">
          <MediaImg
            src={
              !about.imageUrl || about.imageUrl === ASSETS.collab
                ? ASSETS.aboutGroup
                : about.imageUrl
            }
            alt="Elite Team founding leaders standing together outside the Office of the Vice-Chancellor"
            aspectClass="aspect-[4/3]"
            containerClassName="w-full rounded-xl border border-slate-800 shadow-2xl"
            className="w-full h-full object-cover object-bottom"
          />
        </div>
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
        <div className="glass-panel rounded-xl p-8">
          <p className="text-xs font-medium text-cyan-400 mb-2">Vision</p>
          <h2 className="text-2xl font-semibold text-white mb-4">What We Are Building</h2>
          <p className="text-slate-200 leading-relaxed">{home.visionText}</p>
        </div>
        <div className="glass-panel rounded-xl p-8">
          <p className="text-xs font-medium text-blue-400 mb-2">Mission</p>
          <h2 className="text-2xl font-semibold text-white mb-4">Why We Serve</h2>
          <p className="text-slate-200 leading-relaxed">{home.missionText}</p>
        </div>
      </div>

      {/* Official Brand Statement */}
      <div className="relative overflow-hidden rounded-xl border border-blue-500/30 bg-[#071026] px-8 py-14 text-center mb-20">
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#2563eb 1.2px, transparent 1.2px)',
            backgroundSize: '28px 28px',
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-2xl mx-auto">
          <p className="text-xs font-medium text-cyan-300 tracking-wide mb-3">
            The People Behind the Vision
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight mb-4">
            One Vision. Ten Founding Leaders. One Elite Team.
          </h2>
          <p className="text-sm font-medium text-blue-300">Elite Team! We&apos;re Rising</p>
        </div>
      </div>

      {/* Guiding Principles & Core Values */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-t border-slate-800/80 pt-16">
        <div className="lg:col-span-5">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            Core Values & Principles
          </h2>
          <p className="text-slate-400 leading-relaxed">
            Every program, outreach session, and technical publication at Elite Team is anchored in
            these commitments.
          </p>
        </div>
        <div className="lg:col-span-7 divide-y divide-slate-800/80">
          {home.coreValues.map((value, idx) => (
            <div key={`${value}-${idx}`} className="py-4 flex items-start gap-4">
              <span
                className="text-xs text-cyan-400 tabular-nums pt-1 shrink-0"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {String(idx + 1).padStart(2, '0')}
              </span>
              <p className="text-slate-200 leading-relaxed">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {aboutSections.map((section) => (
        <div key={section.id} className="mt-16 pt-16 border-t border-slate-800/80">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className={section.imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'}>
              <h2 className="text-2xl font-bold text-white mb-2">{section.title}</h2>
              {section.subtitle && (
                <p className="text-sm text-cyan-300 font-medium mb-3">{section.subtitle}</p>
              )}
              <p className="text-slate-300 leading-relaxed whitespace-pre-line">{section.body}</p>
            </div>
            {section.imageUrl && (
              <div className="lg:col-span-5">
                <MediaImg
                  src={section.imageUrl}
                  alt={section.title}
                  aspectClass="aspect-[4/3]"
                  containerClassName="rounded-xl border border-slate-800"
                />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
