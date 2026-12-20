import React, { useMemo, useState } from 'react';
import { Calendar, MapPin, X } from 'lucide-react';
import { MediaImg } from '../components/MediaImg';
import type { PublicSiteBundle } from '../lib/cms';
import type { EventItem } from '../lib/types';

interface EventsPageProps {
  data: PublicSiteBundle;
}

export const EventsPage: React.FC<EventsPageProps> = ({ data }) => {
  const [tab, setTab] = useState<'all' | 'upcoming' | 'past'>('all');
  const [selected, setSelected] = useState<EventItem | null>(null);

  const filtered = useMemo(() => {
    if (tab === 'all') return data.events;
    return data.events.filter((e) => e.status === tab);
  }, [data.events, tab]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
      <div className="max-w-3xl mb-10">
        <p className="text-xs font-medium text-cyan-400 mb-3">Events</p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4">
          Forums, Workshops & School Outreach
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          Track upcoming sessions, community forums, and published reports from completed outreach
          events.
        </p>
      </div>

      <div
        className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0b1329] border border-slate-800 mb-10"
        role="tablist"
      >
        {(
          [
            { id: 'all', label: 'All Events' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'past', label: 'Past Reports' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={tab === item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              tab === item.id ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-xl p-12 text-center text-slate-400 text-sm">
          No events published in this view yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((evt) => (
            <article
              key={evt.id}
              onClick={() => setSelected(evt)}
              className="glass-panel rounded-xl overflow-hidden flex flex-col cursor-pointer hover:border-blue-500/50 transition-colors"
            >
              <MediaImg
                src={evt.posterUrl}
                alt={evt.title}
                aspectClass="aspect-[16/9]"
                fallbackTitle={evt.title}
              />
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center gap-2 text-xs text-cyan-300 tabular-nums mb-2">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>{evt.eventDate}</span>
                  {evt.eventTime && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-slate-300">{evt.eventTime}</span>
                    </>
                  )}
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="capitalize text-slate-300">{evt.status}</span>
                </div>
                <h2 className="text-xl font-semibold text-white mb-2">{evt.title}</h2>
                <p className="text-sm text-slate-300 leading-relaxed flex-1 mb-4">{evt.summary}</p>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{evt.venue}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="glass-panel bg-[#091125] rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-800">
              <div>
                <p className="text-xs text-cyan-300 mb-1 tabular-nums">
                  {selected.eventDate} {selected.eventTime ? `· ${selected.eventTime}` : ''} ·{' '}
                  {selected.status}
                </p>
                <h2 className="text-2xl font-bold text-white">{selected.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close event details"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <MediaImg
                src={selected.posterUrl}
                alt={selected.title}
                aspectClass="aspect-[16/9]"
                containerClassName="rounded-lg border border-slate-800"
              />
              <p className="text-xs text-slate-400 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-400" />
                {selected.venue}
              </p>
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {selected.description}
              </p>
              {selected.reportText && (
                <div className="pt-4 border-t border-slate-800">
                  <h3 className="text-sm font-semibold text-white mb-2">Post-Event Report</h3>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                    {selected.reportText}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
