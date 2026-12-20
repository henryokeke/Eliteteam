import React from 'react';

interface SdgItem {
  number: string;
  title: string;
  color: string;
  summary: string;
}

const ELITE_SDGS: readonly SdgItem[] = [
  {
    number: '04',
    title: 'Quality Education',
    color: '#C5192D',
    summary:
      'Bringing hands-on computer literacy and foundational digital education to secondary school students in rural communities.',
  },
  {
    number: '09',
    title: 'Industry, Innovation & Infrastructure',
    color: '#FD6925',
    summary:
      'Advancing youth-led technology awareness, public research, emerging AI learning, and practical solution development.',
  },
  {
    number: '10',
    title: 'Reduced Inequalities',
    color: '#DD1367',
    summary:
      'Closing the digital access gap between urban and underserved rural students through free, volunteer-driven school outreach.',
  },
  {
    number: '08',
    title: 'Decent Work & Economic Growth',
    color: '#A21942',
    summary:
      'Preparing young people with digital fluency, cybersecurity habits, and leadership experience for future career pathways.',
  },
  {
    number: '17',
    title: 'Partnerships for the Goals',
    color: '#19486A',
    summary:
      'Working alongside secondary schools, student innovators, mentors, and community collaborators to scale lasting impact.',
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {ELITE_SDGS.map((sdg) => (
          <article
            key={sdg.number}
            className="glass-panel rounded-xl p-5 flex flex-col justify-between border-t-2 transition-colors hover:border-blue-500/50"
            style={{ borderTopColor: sdg.color }}
          >
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold text-white shrink-0 tabular-nums"
                  style={{ backgroundColor: sdg.color, fontFamily: 'var(--font-mono)' }}
                >
                  {sdg.number}
                </div>
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  SDG {Number(sdg.number)}
                </span>
              </div>
              <h3 className="text-base font-semibold text-white leading-snug mb-2.5">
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
