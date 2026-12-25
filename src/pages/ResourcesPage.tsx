import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Download, Printer, Search, X } from 'lucide-react';
import { LEARNING_RESOURCES } from '../lib/defaults';
import type { LearningResource } from '../lib/types';

function buildDownloadText(resource: LearningResource): string {
  const lines: string[] = [
    'ELITE TEAM — FREE STUDENT LEARNING GUIDE',
    'Innovating Today. Transforming Tomorrow.',
    '='.repeat(52),
    '',
    resource.title.toUpperCase(),
    `Category: ${resource.category} | Level: ${resource.level} | ${resource.duration}`,
    '',
    resource.summary,
    '',
    'LEARNING OBJECTIVES',
    ...resource.objectives.map((o) => `- ${o}`),
    '',
  ];

  resource.sections.forEach((sec) => {
    lines.push(sec.heading.toUpperCase());
    sec.points.forEach((pt) => lines.push(`  • ${pt}`));
    lines.push('');
  });

  lines.push('HANDS-ON PRACTICE TIP');
  lines.push(resource.practiceTip);
  lines.push('');
  lines.push('Shared freely by Elite Team — https://eliteteam-six.vercel.app');
  return lines.join('\n');
}

function downloadGuide(resource: LearningResource) {
  const blob = new Blob([buildDownloadText(resource)], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Elite-Team-${resource.id}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const ResourcesPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [selected, setSelected] = useState<LearningResource | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(LEARNING_RESOURCES.map((r) => r.category)))],
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LEARNING_RESOURCES.filter((r) => {
      const matchCat = category === 'All' || r.category === category;
      const matchQuery =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [query, category]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
      <div className="max-w-3xl mb-10">
        <p className="text-xs font-medium text-cyan-400 mb-3">Free Student Learning Resources</p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4">
          Computer Literacy Guides & Practice Sheets
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          Practical, beginner-friendly guides created for secondary school students and teachers.
          Read online, print a classroom copy, or download offline text sheets for free.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-[#0b1329] border border-slate-800">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                category === cat ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides..."
            aria-label="Search learning resources"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0b1329] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-xl p-12 text-center text-slate-400 text-sm">
          No guides match your search. Try another keyword or category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((resource) => (
            <article
              key={resource.id}
              className="glass-panel rounded-xl p-6 flex flex-col justify-between hover:border-cyan-400/50 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-3">
                  <span className="text-cyan-300 font-medium">{resource.category}</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {resource.duration}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-white mb-2 leading-snug">
                  {resource.title}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed mb-4">{resource.summary}</p>
                <p className="text-xs text-slate-400 mb-5">Level: {resource.level}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setSelected(resource)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Open Guide
                </button>
                <button
                  type="button"
                  onClick={() => downloadGuide(resource)}
                  aria-label={`Download ${resource.title}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 hover:border-cyan-400/70 text-slate-200 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Interactive Guide Reader Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
        >
          <article
            className="glass-panel bg-[#091125] rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-800 sticky top-0 bg-[#091125]/95 backdrop-blur-sm">
              <div>
                <p className="text-xs text-cyan-300 mb-1">
                  {selected.category} · {selected.level} · {selected.duration}
                </p>
                <h2 className="text-2xl font-bold text-white leading-snug">{selected.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close guide"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {selected.summary}
              </p>

              <div className="rounded-xl bg-blue-950/35 border border-blue-500/25 p-5 space-y-2.5">
                <h3 className="text-sm font-semibold text-white">What You&apos;ll Learn</h3>
                <ul className="space-y-2">
                  {selected.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-5">
                {selected.sections.map((section) => (
                  <section key={section.heading} className="space-y-2.5">
                    <h3 className="text-base font-semibold text-white">{section.heading}</h3>
                    <ul className="space-y-2 pl-4 list-disc text-sm text-slate-300 leading-relaxed">
                      {section.points.map((point, i) => (
                        <li key={i}>{point}</li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>

              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-5">
                <h3 className="text-sm font-semibold text-emerald-300 mb-1.5">
                  Hands-On Practice Tip
                </h3>
                <p className="text-sm text-slate-200 leading-relaxed">{selected.practiceTip}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => downloadGuide(selected)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download Offline Guide (.txt)
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 hover:border-cyan-400/70 text-slate-200 hover:text-white text-xs font-medium cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print / Save as PDF
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
};
