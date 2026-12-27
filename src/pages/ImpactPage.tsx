import React from 'react';
import { Calendar, MapPin, School } from 'lucide-react';
import { MediaImg } from '../components/MediaImg';
import { SdgAlignmentSection } from '../components/SdgAlignmentSection';
import type { PublicSiteBundle } from '../lib/cms';
import { ASSETS, OUTREACH_GALLERY, SCHOOL_OUTREACH_VISITS } from '../lib/defaults';

interface ImpactPageProps {
  data: PublicSiteBundle;
  onNavigate: (path: string) => void;
}

export const ImpactPage: React.FC<ImpactPageProps> = ({ data, onNavigate }) => {
  const { impactMetrics, projects, events, customSections } = data;
  const impactSections = customSections.filter((s) => s.page === 'impact');
  const pastEvents = events.filter((e) => e.status === 'past' && e.reportText);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mb-16">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-medium text-cyan-400 mb-3">Our Impact</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-5">
            Verified Progress & Community Outcomes
          </h1>
          <p className="text-base text-slate-300 leading-relaxed mb-6">
            Elite Team publishes only verified, founder-approved figures. As outreach visits,
            secondary school workshops, and research milestones conclude, outcomes are updated here
            directly from the administration portal.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/projects')}
            className="self-start px-5 py-2.5 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors cursor-pointer"
          >
            View Active Projects
          </button>
        </div>
        <div className="lg:col-span-6">
          <MediaImg
            src={ASSETS.assemblyWide}
            alt="Elite Team mentor demonstrating laptop fundamentals to a packed hall of secondary school students"
            containerClassName="w-full h-full min-h-[280px] rounded-xl border border-slate-800"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {impactMetrics.map((metric) => (
          <div key={metric.id} className="glass-panel rounded-xl p-6">
            <p className="text-xs text-slate-400 mb-2">{metric.period}</p>
            <div className="flex items-baseline gap-2 mb-2">
              <span
                className="text-3xl sm:text-4xl font-bold text-white tabular-nums"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {metric.value}
              </span>
              {metric.unit && (
                <span className="text-xs text-cyan-300 font-medium">{metric.unit}</span>
              )}
            </div>
            <h2 className="text-base font-semibold text-white mb-2">{metric.label}</h2>
            <p className="text-sm text-slate-400 leading-relaxed">{metric.context}</p>
          </div>
        ))}
      </div>

      {/* Schools Visited */}
      <section className="mb-20 border-t border-slate-800/80 pt-14">
        <div className="mb-8">
          <p className="text-xs font-medium text-cyan-400 mb-2">Outreach Footprint</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Schools Visited in Uli</h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Verified secondary school visits in Uli, Anambra State where Elite Team volunteers
            deliver hands-on computer literacy sessions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SCHOOL_OUTREACH_VISITS.map((school) => (
            <article
              key={school.id}
              className="glass-panel rounded-xl overflow-hidden flex flex-col"
            >
              {school.imageUrl ? (
                <MediaImg
                  src={school.imageUrl}
                  alt={`${school.name} outreach session`}
                  aspectClass="aspect-[16/9]"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="aspect-[16/9] w-full bg-gradient-to-br from-slate-900 via-[#0c1a36] to-slate-950 border-b border-slate-800/70 flex flex-col items-center justify-center gap-3 px-6 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-cyan-300">
                    <School className="w-7 h-7" />
                  </div>
                  <p className="text-xs font-medium tracking-wide text-slate-400">
                    {school.location}
                  </p>
                </div>
              )}
              <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-cyan-300 mb-2">
                    <School className="w-4 h-4 shrink-0" />
                    <span>
                      {school.status === 'verified' ? 'Verified School Visit' : 'Details Coming Soon'}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">{school.name}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{school.summary}</p>
                </div>
                <div className="pt-4 border-t border-slate-800/70 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    {school.location}
                  </span>
                  {school.schedule && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      {school.schedule}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* UN SDGs Alignment */}
      <SdgAlignmentSection compact />

      {/* Outreach Field Gallery */}
      <div className="border-t border-slate-800/80 pt-14 mb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white">Outreach in Action</h2>
            <p className="text-sm text-slate-400 mt-1">
              Authentic moments from Elite Team school outreach visits and planning sessions.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {OUTREACH_GALLERY.map((photo) => (
            <figure key={photo.src} className="glass-panel rounded-xl overflow-hidden flex flex-col">
              <MediaImg
                src={photo.src}
                alt={photo.caption}
                aspectClass="aspect-[4/3]"
                className="w-full h-full object-cover object-center"
              />
              <figcaption className="px-4 py-3 text-xs text-slate-300 leading-relaxed">
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Project Status Summary */}
      <div className="border-t border-slate-800/80 pt-14 mb-16">
        <h2 className="text-2xl font-bold text-white mb-6">Project Delivery Overview</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-xs">
                <th className="py-3 pr-4 font-medium">Project</th>
                <th className="py-3 px-4 font-medium">Focus Area</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 pl-4 font-medium text-right">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-slate-900/40">
                  <td className="py-3.5 pr-4 font-medium text-white">{p.title}</td>
                  <td className="py-3.5 px-4 text-slate-300">{p.category}</td>
                  <td className="py-3.5 px-4 text-cyan-300 capitalize">
                    {p.status.replace('_', ' ')}
                  </td>
                  <td className="py-3.5 pl-4 text-right text-slate-200 tabular-nums">
                    {p.progress}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Past Event Reports */}
      {pastEvents.length > 0 && (
        <div className="border-t border-slate-800/80 pt-14">
          <h2 className="text-2xl font-bold text-white mb-6">Published Outreach Reports</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pastEvents.map((evt) => (
              <article key={evt.id} className="glass-panel rounded-xl p-6">
                <p className="text-xs text-cyan-300 tabular-nums mb-1">
                  {evt.eventDate} · {evt.venue}
                </p>
                <h3 className="text-lg font-semibold text-white mb-2">{evt.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {evt.reportText}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {impactSections.map((section) => (
        <div key={section.id} className="mt-14 pt-14 border-t border-slate-800/80">
          <h2 className="text-2xl font-bold text-white mb-2">{section.title}</h2>
          {section.subtitle && (
            <p className="text-sm text-cyan-300 font-medium mb-3">{section.subtitle}</p>
          )}
          <p className="text-slate-300 leading-relaxed whitespace-pre-line">{section.body}</p>
        </div>
      ))}
    </div>
  );
};
