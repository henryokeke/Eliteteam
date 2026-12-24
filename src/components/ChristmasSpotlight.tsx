import React, { useState } from 'react';
import { ArrowRight, Download, Expand, Gift, Sparkles, X } from 'lucide-react';
import { CHRISTMAS_GREETING } from '../lib/defaults';

interface ChristmasSpotlightProps {
  onReadNews: () => void;
}

export const ChristmasSpotlight: React.FC<ChristmasSpotlightProps> = ({ onReadNews }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <section
      aria-label="Merry Christmas greeting from Elite Team"
      className="relative overflow-hidden border-b border-slate-800/70 bg-gradient-to-b from-[#0b1024] via-[#091529] to-[#050914]"
    >
      {/* Subtle festive ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-rose-600/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-emerald-500/12 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="glass-panel rounded-2xl border border-rose-500/25 overflow-hidden bg-[#081023]/90">
          {/* Thin festive top accent rule */}
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-rose-600 via-amber-400 to-emerald-500"
          />

          <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Festive Card Image */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="View full Merry Christmas greeting card"
                className="group relative w-full max-w-md rounded-xl overflow-hidden bg-[#f4f7fc] border-4 border-white/95 shadow-2xl shadow-black/40 cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                <img
                  src={CHRISTMAS_GREETING.imageUrl}
                  alt="Elite Team Merry Christmas and a Happy New Year greeting card featuring the founding team"
                  className="w-full h-auto object-contain block transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#050914]/80 text-white text-xs font-medium backdrop-blur-sm opacity-90 group-hover:opacity-100 transition-opacity">
                  <Expand className="w-3.5 h-3.5" />
                  View card
                </span>
              </button>
              <a
                href={CHRISTMAS_GREETING.imageUrl}
                download="Elite-Team-Merry-Christmas.png"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-white transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download greeting card
              </a>
            </div>

            {/* Message Copy */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-rose-300">
                <Gift className="w-4 h-4 shrink-0" />
                <span>{CHRISTMAS_GREETING.label}</span>
              </div>

              <h2
                className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {CHRISTMAS_GREETING.title}
              </h2>

              <div className="space-y-3.5 text-sm sm:text-[15px] text-slate-200 leading-relaxed">
                {CHRISTMAS_GREETING.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-5 py-4 space-y-2">
                <p className="text-sm sm:text-base font-semibold text-white leading-snug">
                  {CHRISTMAS_GREETING.blessing}
                </p>
                <p className="text-sm text-slate-200">
                  From all of us at <strong className="text-white">ELITE TEAM</strong>, Merry
                  Christmas and a prosperous New Year!
                </p>
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 pt-1">
                  <Sparkles className="w-4 h-4 shrink-0 text-amber-300" />
                  {CHRISTMAS_GREETING.tagline}
                </p>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed tracking-wide">
                {CHRISTMAS_GREETING.hashtags.join('  ')}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onReadNews}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Read Announcement
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-100 border border-slate-700 hover:border-emerald-400/70 hover:text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Open Full Card
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-card lightbox modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Full Merry Christmas greeting card"
        >
          <div
            className="relative max-w-xl w-full max-h-[92vh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close card preview"
              className="self-end p-2 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-200 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-full overflow-y-auto rounded-xl border-4 border-white bg-[#f4f7fc] shadow-2xl">
              <img
                src={CHRISTMAS_GREETING.imageUrl}
                alt="Elite Team Merry Christmas and a Happy New Year greeting card"
                className="w-full h-auto object-contain block"
              />
            </div>
            <a
              href={CHRISTMAS_GREETING.imageUrl}
              download="Elite-Team-Merry-Christmas.png"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4" />
              Save Greeting Card
            </a>
          </div>
        </div>
      )}
    </section>
  );
};
