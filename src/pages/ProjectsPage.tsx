import React, { useMemo, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { MediaImg } from '../components/MediaImg';
import type { PublicSiteBundle } from '../lib/cms';
import type { Project } from '../lib/types';
import { sanitizeHref } from '../lib/validation';

interface ProjectsPageProps {
  data: PublicSiteBundle;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ data }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(data.projects.map((p) => p.category)));
    return ['All', ...unique];
  }, [data.projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return data.projects;
    return data.projects.filter((p) => p.category === selectedCategory);
  }, [data.projects, selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
      <div className="max-w-3xl mb-12">
        <p className="text-xs font-medium text-cyan-400 mb-3">Projects</p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4">
          Research, Builds & Community Work
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          Explore ongoing and completed projects across rural computer literacy, artificial
          intelligence, cybersecurity, and community development.
        </p>
      </div>

      {/* Interactive Category Filter */}
      {categories.length > 1 && (
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0b1329] border border-slate-800 mb-10"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={selectedCategory === cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-xl p-12 text-center text-slate-400 text-sm">
          No published projects match this filter yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="glass-panel rounded-xl overflow-hidden flex flex-col cursor-pointer hover:border-blue-500/50 transition-colors"
              onClick={() => setActiveProject(project)}
            >
              <MediaImg
                src={project.imageUrl}
                alt={project.title}
                aspectClass="aspect-[16/10]"
                fallbackTitle={project.title}
              />
              <div className="p-6 flex flex-col flex-1">
                <div className="text-xs text-slate-400 flex items-center gap-2 mb-2">
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{project.status.replace('_', ' ')}</span>
                </div>
                <h2 className="text-lg font-semibold text-white mb-2">{project.title}</h2>
                <p className="text-sm text-slate-300 leading-relaxed flex-1 mb-5">
                  {project.summary}
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Progress</span>
                    <span className="tabular-nums text-cyan-300 font-medium">
                      {project.progress}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                      style={{ width: `${Math.min(100, Math.max(0, project.progress))}%` }}
                    />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="glass-panel bg-[#091125] rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-800">
              <div>
                <p className="text-xs text-cyan-300 mb-1">
                  {activeProject.category} · {activeProject.status.replace('_', ' ')}
                </p>
                <h2 className="text-2xl font-bold text-white">{activeProject.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              {activeProject.videoUrl && sanitizeHref(activeProject.videoUrl) !== '#' ? (
                <video
                  src={sanitizeHref(activeProject.videoUrl)}
                  controls
                  className="w-full rounded-lg bg-black max-h-80"
                />
              ) : (
                <MediaImg
                  src={activeProject.imageUrl}
                  alt={activeProject.title}
                  aspectClass="aspect-[16/9]"
                  containerClassName="rounded-lg border border-slate-800"
                />
              )}

              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {activeProject.description}
              </p>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400 tabular-nums">
                  Completion: {activeProject.progress}%
                </span>
                {activeProject.repoUrl && sanitizeHref(activeProject.repoUrl) !== '#' && (
                  <a
                    href={sanitizeHref(activeProject.repoUrl)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 hover:text-white"
                  >
                    View Resource
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
