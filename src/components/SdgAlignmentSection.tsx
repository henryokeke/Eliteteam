import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MediaImg } from './MediaImg';
import { ASSETS } from '../lib/defaults';

interface SdgSlide {
  src: string;
  alt: string;
  position?: string;
}

interface SdgItem {
  number: string;
  title: string;
  color: string;
  summary: string;
  imageUrl?: string;
  imageAlt?: string;
  imagePosition?: string;
  imageCaption?: string;
  slides?: readonly SdgSlide[];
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
    imageCaption: 'Hands-on digital skills training preparing youth for future work.',
    slides: [
      {
        src: ASSETS.sdg8Workshop1,
        alt: 'Young participants working side-by-side on laptops during an Elite Team skills session',
        position: 'object-[center_40%]',
      },
      {
        src: ASSETS.sdg8Workshop2,
        alt: 'Over-the-shoulder view of participants practicing digital workflows on laptops and tablets',
        position: 'object-center',
      },
      {
        src: ASSETS.sdg8Workshop3,
        alt: 'Team members engaging with laptops during a collaborative training workshop',
        position: 'object-[center_40%]',
      },
      {
        src: ASSETS.sdg8Workshop4,
        alt: 'Participants focused on laptop exercises while a mentor assists during skills training',
        position: 'object-center',
      },
    ],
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

const SdgCardCarousel: React.FC<{
  slides: readonly SdgSlide[];
  caption?: string;
  label: string;
}> = ({ slides, caption, label }) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const count = slides.length;
  const safeIndex = count > 0 ? index % count : 0;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  const goTo = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (count <= 1 || paused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [count, paused, reducedMotion, safeIndex]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchStartY.current = e.touches[0]?.clientY ?? null;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    const startY = touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    setPaused(false);
    if (startX === null || startY === null) return;
    const deltaX = (e.changedTouches[0]?.clientX ?? startX) - startX;
    const deltaY = (e.changedTouches[0]?.clientY ?? startY) - startY;
    if (Math.abs(deltaX) > 36 && Math.abs(deltaX) > Math.abs(deltaY)) {
      goTo(deltaX < 0 ? safeIndex + 1 : safeIndex - 1);
    }
  };

  return (
    <div
      className="relative overflow-hidden bg-[#070d1e] aspect-[16/10] group select-none"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${label} photos`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className={`flex w-full h-full ${reducedMotion ? '' : 'transition-transform duration-600 ease-out'}`}
        style={{ transform: `translateX(-${safeIndex * 100}%)` }}
      >
        {slides.map((slide, i) => (
          <div key={slide.src} className="w-full h-full shrink-0" aria-hidden={i !== safeIndex}>
            <MediaImg
              src={slide.src}
              alt={slide.alt}
              containerClassName="w-full h-full"
              className={`w-full h-full object-cover ${slide.position || 'object-center'}`}
              fallbackTitle={label}
            />
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#050914]/90 to-transparent" />

      <button
        type="button"
        onClick={() => goTo(safeIndex - 1)}
        aria-label={`Previous ${label} photo`}
        className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#050914]/65 hover:bg-[#050914]/90 border border-slate-600/60 text-white flex items-center justify-center transition-opacity sm:opacity-80 sm:group-hover:opacity-100 cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => goTo(safeIndex + 1)}
        aria-label={`Next ${label} photo`}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#050914]/65 hover:bg-[#050914]/90 border border-slate-600/60 text-white flex items-center justify-center transition-opacity sm:opacity-80 sm:group-hover:opacity-100 cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between gap-2">
        {caption && (
          <p className="text-[11px] text-slate-200 leading-snug line-clamp-1">{caption}</p>
        )}
        <div className="flex items-center gap-1 shrink-0" role="tablist" aria-label="Choose photo">
          {slides.map((slide, i) => (
            <button
              key={`dot-${slide.src}`}
              type="button"
              role="tab"
              aria-selected={i === safeIndex}
              aria-label={`Show photo ${i + 1}`}
              onClick={() => goTo(i)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === safeIndex ? 'w-4 bg-cyan-400' : 'w-1.5 bg-slate-400/70 hover:bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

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
            {sdg.slides && sdg.slides.length > 0 ? (
              <SdgCardCarousel
                slides={sdg.slides}
                caption={sdg.imageCaption}
                label={`SDG ${Number(sdg.number)}`}
              />
            ) : (
              sdg.imageUrl && (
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
              )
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
