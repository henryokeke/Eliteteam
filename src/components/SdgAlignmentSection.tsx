import React from 'react';
import { ImagePlus } from 'lucide-react';
import { MediaImg } from './MediaImg';
import { ASSETS } from '../lib/defaults';

interface SdgItem {
  number: string;
  title: string;
  color: string;
  summary: string;
  imageUrl?: string;
  imageAlt?: string;
  imagePosition?: string;
  imageCaption?: string;
  missingHint?: string;
}

const ELITE_SDGS: readonly SdgItem[] = [
  {
    number: '04',
    title: 'Quality Education',
    color: '#C5192D',
    summary:
      'Bringing hands-on computer literacy and foundational digital education to secondary school students in rural communities.',
    imageUrl: ASSETS.hero,
    imageAlt: 'Elite Team mentor teaching secondary school students directly on a laptop',
    imagePosition: 'object-center',
    imageCaption: 'Hands-on laptop literacy coaching in a rural school.',
  },
  {
    number: '09',
    title: 'Industry, Innovation & Infrastructure',
    color: '#FD6925',
    summary:
      'Advancing youth-led technology awareness, public research, emerging AI learning, and practical solution development.',
    imageUrl: ASSETS.digitalInclusion,
    imageAlt: 'Mentor demonstrating computer file systems and digital tools to students',
    imagePosition: 'object-[center_30%]',
    imageCaption: 'Introducing real digital tools and software fundamentals.',
  },
  {
    number: '10',
    title: 'Reduced Inequalities',
    color: '#DD1367',
    summary:
      'Closing the digital access gap between urban and underserved rural students through free, volunteer-driven school outreach.',
    imageUrl: ASSETS.assemblyWide,
    imageAlt: 'Large hall of rural secondary school students attending free computer literacy outreach',
    imagePosition: 'object-center',
    imageCaption: 'Reaching underserved students with free school outreach.',
  },
  {
    number: '08',
    title: 'Decent Work & Economic Growth',
    color: '#A21942',
    summary:
      'Preparing young people with digital fluency, cybersecurity habits, and leadership experience for future career pathways.',
    missingHint: 'Awaiting group photo (e.g., skills workshop, coding session, or career mentorship).',
  },
  {
    number: '17',
    title: 'Partnerships for the Goals',
    color: '#19486A',
    summary:
      'Working alongside secondary schools, student innovators, mentors, and community collaborators to scale lasting impact.',
    imageUrl: ASSETS.aboutGroup,
    imageAlt: 'Elite Team founding leaders standing together outside the Office of the Vice-Chancellor',
    imagePosition: 'object-[center_70%]',
    imageCaption: 'Collaborating with academic and community leadership.',
  },
];

interface SdgAlignmentSectionProps {
  compact?: boolean;
}

export const SdgAlignmentSection: React.FC<SdgAlignmentSectionProps> = ({ compact = false }) => {
  return (
    <section
      className={
        compact
          ? 'border-t border-slate-800/80 pt-14 mb-16'
          : 'max-w-7xl mx-auto px-5 sm:px-8 py-20 border-b border-slate-800/70'
      }
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wider text-cyan-400 mb-2">
            Global Impact Alignment
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            UN Sustainable Development Goals We Advance
          </h2>
          <p className="text-sm sm:text-base text-slate-400 mt-2 leading-relaxed">
            Every Elite Team outreach visit, research track, and leadership program maps directly to
            these five global goals.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-5">
        {ELITE_SDGS.map((sdg) => (
          <article
            key={sdg.number}
            className="glass-panel rounded-xl overflow-hidden flex flex-col border-t-2 transition-colors hover:border-blue-500/50 w-full md:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.84rem)]"
            style={{ borderTopColor: sdg.color }}
          >
            {sdg.imageUrl ? (
              <div className="relative overflow-hidden bg-[#070d1e]">
                <MediaImg
                  src={sdg.imageUrl}
                  alt={sdg.imageAlt || sdg.title}
                  aspectClass="aspect-[16/10]"
                  className={`w-full h-full object-cover ${sdg.imagePosition || 'object-center'}`}
                  fallbackTitle={`SDG ${Number(sdg.number)}`}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#050914]/85 to-transparent" />
                {sdg.imageCaption && (
                  <p className="absolute bottom-2 left-3 right-3 text-[11px] text-slate-200 leading-snug line-clamp-1">
                    {sdg.imageCaption}
                  </p>
                )}
              </div>
            ) : (
              <div
                className="aspect-[16/10] w-full flex flex-col items-center justify-center text-center px-5 gap-2 border-b border-slate-800/80"
                style={{
                  background: `linear-gradient(135deg, ${sdg.color}26 0%, #070d1e 75%)`,
                }}
              >
                <ImagePlus className="w-6 h-6 text-slate-300/80" />
                <p className="text-xs font-medium text-slate-200">Photo slot open</p>
                {sdg.missingHint && (
                  <p className="text-[11px] text-slate-400 leading-snug max-w-[240px]">
                    {sdg.missingHint}
                  </p>
                )}
              </div>
            )}

            <div className="p-5 flex flex-col flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0 tabular-nums"
                  style={{ backgroundColor: sdg.color, fontFamily: 'var(--font-mono)' }}
                >
                  {sdg.number}
                </div>
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  SDG {Number(sdg.number)}
                </span>
              </div>
              <h3 className="text-base font-semibold text-white leading-snug mb-2">
                {sdg.title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">{sdg.summary}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
