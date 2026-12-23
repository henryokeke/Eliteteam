import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MediaImg } from './MediaImg';

export interface HeroSlide {
  src: string;
  alt: string;
  caption: string;
  objectPositionClass?: string;
}

interface HeroSlideshowProps {
  slides: HeroSlide[];
  intervalMs?: number;
  onMeetTeam: () => void;
}

export const HeroSlideshow: React.FC<HeroSlideshowProps> = ({
  slides,
  intervalMs = 4500,
  onMeetTeam,
}) => {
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

  const goPrev = useCallback(() => goTo(safeIndex - 1), [goTo, safeIndex]);
  const goNext = useCallback(() => goTo(safeIndex + 1), [goTo, safeIndex]);

  useEffect(() => {
    if (count <= 1 || paused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, paused, reducedMotion, intervalMs, safeIndex]);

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
    const endX = e.changedTouches[0]?.clientX ?? startX;
    const endY = e.changedTouches[0]?.clientY ?? startY;
    const deltaX = endX - startX;
    const deltaY = endY - startY;
    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) goNext();
      else goPrev();
    }
  };

  if (count === 0) return null;

  const activeSlide = slides[safeIndex];

  return (
    <div
      className="relative w-full rounded-xl overflow-hidden border border-slate-700/50 shadow-2xl aspect-[4/3] sm:aspect-auto min-h-[280px] sm:min-h-[360px] lg:min-h-[420px] bg-[#070d1e] group select-none"
      role="region"
      aria-roledescription="carousel"
      aria-label="Elite Team outreach highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Sliding Track */}
      <div
        className={`flex w-full h-full ${reducedMotion ? '' : 'transition-transform duration-700 ease-out'}`}
        style={{ transform: `translateX(-${safeIndex * 100}%)` }}
      >
        {slides.map((slide, i) => (
          <div
            key={`${slide.src}-${i}`}
            className="w-full h-full shrink-0"
            aria-hidden={i !== safeIndex}
          >
            <MediaImg
              src={slide.src}
              alt={slide.alt}
              className={`w-full h-full object-cover ${slide.objectPositionClass || 'object-center'}`}
              containerClassName="w-full h-full"
              fallbackTitle="Elite Team Outreach"
            />
          </div>
        ))}
      </div>

      {/* Bottom Readability Gradient */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050914]/90 via-[#050914]/20 to-transparent" />

      {/* Prev / Next Controls */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#050914]/65 hover:bg-[#050914]/90 border border-slate-600/60 text-white flex items-center justify-center transition-opacity sm:opacity-80 sm:group-hover:opacity-100 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#050914]/65 hover:bg-[#050914]/90 border border-slate-600/60 text-white flex items-center justify-center transition-opacity sm:opacity-80 sm:group-hover:opacity-100 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Caption, Indicators & Team Link */}
      <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs sm:text-[13px] font-medium text-white leading-snug line-clamp-2">
            {activeSlide.caption}
          </p>
          {count > 1 && (
            <span className="text-[11px] text-slate-300 tabular-nums shrink-0">
              {safeIndex + 1} / {count}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          {count > 1 ? (
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose slide">
              {slides.map((slide, i) => {
                const active = i === safeIndex;
                return (
                  <button
                    key={`dot-${slide.src}-${i}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Show slide ${i + 1}`}
                    onClick={() => goTo(i)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      active ? 'w-6 bg-cyan-400' : 'w-2 bg-slate-400/60 hover:bg-slate-200'
                    }`}
                  />
                );
              })}
            </div>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onMeetTeam}
            className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            Meet the Founding Team
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
