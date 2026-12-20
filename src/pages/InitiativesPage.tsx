import React from 'react';
import { MediaImg } from '../components/MediaImg';
import type { PublicSiteBundle } from '../lib/cms';

interface InitiativesPageProps {
  data: PublicSiteBundle;
  onNavigate: (path: string) => void;
}

export const InitiativesPage: React.FC<InitiativesPageProps> = ({ data, onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
      <div className="max-w-3xl mb-14">
        <p className="text-xs font-medium text-cyan-400 mb-3">Initiatives & Programs</p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4">
          Turning Vision Into Community Action
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          From computer literacy outreach in rural secondary schools to student-led public research
          and cybersecurity awareness, these structured initiatives deliver our core mission.
        </p>
      </div>

      {data.initiatives.length === 0 ? (
        <div className="glass-panel rounded-xl p-12 text-center text-slate-400 text-sm">
          No published initiatives yet. Add initiatives inside the Founder Portal.
        </div>
      ) : (
        <div className="space-y-8">
          {data.initiatives.map((item, idx) => (
            <article
              key={item.id}
              className="glass-panel rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              <div className={`lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <MediaImg
                  src={item.imageUrl}
                  alt={item.title}
                  containerClassName="w-full h-full min-h-[240px]"
                  className="w-full h-full object-cover"
                  fallbackTitle={item.title}
                />
              </div>
              <div className="lg:col-span-7 p-8 flex flex-col justify-center">
                <div className="text-xs text-slate-400 flex items-center gap-2 mb-2">
                  <span>{item.focusArea}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize text-cyan-300">{item.status}</span>
                </div>
                <h2 className="text-2xl font-bold text-white mb-3">{item.title}</h2>
                <p className="text-base text-slate-200 leading-relaxed mb-3">{item.summary}</p>
                <p className="text-sm text-slate-400 leading-relaxed mb-6">{item.description}</p>
                <button
                  type="button"
                  onClick={() => onNavigate('/join')}
                  className="self-start text-sm font-medium text-cyan-300 hover:text-white transition-colors cursor-pointer"
                >
                  Volunteer for this program →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
