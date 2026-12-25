import React from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { ChristmasSpotlight } from '../components/ChristmasSpotlight';
import { HeroSlideshow, type HeroSlide } from '../components/HeroSlideshow';
import { MediaImg } from '../components/MediaImg';
import { SdgAlignmentSection } from '../components/SdgAlignmentSection';
import type { PublicSiteBundle } from '../lib/cms';
import { ASSETS, OUTREACH_GALLERY } from '../lib/defaults';

interface HomePageProps {
  data: PublicSiteBundle;
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ data, onNavigate }) => {
  const { home, projects, news, events, impactMetrics, customSections } = data;
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 3);
  const latestNews = news.slice(0, 3);
  const upcomingEvents = events.filter((e) => e.status === 'upcoming').slice(0, 3);
  const homeSections = customSections.filter((s) => s.page === 'home');

  const rawHeroSlides: HeroSlide[] = [
    {
      src: home.heroImageUrl || ASSETS.hero,
      alt: 'Elite Team mentor teaching secondary school students hands-on laptop skills',
      caption: 'Hands-on computer literacy coaching with secondary school students',
      objectPositionClass: 'object-center',
    },
    {
      src: ASSETS.outreachDemoSide,
      alt: 'Speaker demonstrating laptop fundamentals to rural secondary school students',
      caption: 'Explaining core laptop concepts to attentive rural secondary school students',
      objectPositionClass: 'object-[center_30%]',
    },
    {
      src: ASSETS.outreachHallCrowd,
      alt: 'Wide view of a packed school hall during an Elite Team digital literacy session',
      caption: 'Addressing a packed hall of students during digital literacy outreach',
      objectPositionClass: 'object-[center_45%]',
    },
    {
      src: ASSETS.outreachTeamSelfie,
      alt: 'Elite Team volunteers smiling with a large audience of students during outreach',
      caption: 'Elite Team volunteers celebrating a high-turnout school outreach session',
      objectPositionClass: 'object-[center_35%]',
    },
  ];
  const heroSlides = rawHeroSlides.filter(
    (slide, idx, list) => list.findIndex((item) => item.src === slide.src) === idx,
  );

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden hero-radial border-b border-slate-800/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="mb-7">
                <BrandLogo />
              </div>

              <h1
                className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-white leading-[1.08] mb-5"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {home.headline}
              </h1>

              <p className="text-lg text-cyan-200/90 font-medium mb-4 leading-snug">
                {home.subheadline}
              </p>

              <p className="text-base text-slate-300 leading-relaxed max-w-xl mb-8">
                {home.intro}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/projects')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Explore Our Work
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/join')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-100 border border-slate-700 hover:border-cyan-400/70 hover:text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Join Our Community
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex items-stretch">
              <HeroSlideshow
                slides={heroSlides}
                intervalMs={4500}
                onMeetTeam={() => onNavigate('/team')}
              />
            </div>
          </div>

          {/* Impact strip */}
          {impactMetrics.length > 0 && (
            <div className="mt-12 pt-8 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {impactMetrics.slice(0, 3).map((metric) => (
                <div key={metric.id} className="flex flex-col gap-1">
                  <div className="flex items-baseline gap-2">
                    <span
                      className="text-3xl font-bold text-white tabular-nums"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {metric.value}
                    </span>
                    {metric.unit && (
                      <span className="text-xs text-cyan-300/90 font-medium">{metric.unit}</span>
                    )}
                  </div>
                  <span className="text-sm font-medium text-slate-200">{metric.label}</span>
                  <span className="text-xs text-slate-400 leading-relaxed">{metric.context}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Seasonal Christmas Greeting Spotlight */}
      {home.christmasBannerEnabled !== false && (
        <ChristmasSpotlight onReadNews={() => onNavigate('/news')} />
      )}

      {/* Mission & Vision */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 border-b border-slate-800/70">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-panel rounded-xl p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-wider text-cyan-400 mb-3">01 · Mission</p>
              <h2 className="text-2xl font-semibold text-white mb-4">{home.missionTitle}</h2>
              <p className="text-base text-slate-200 leading-relaxed">{home.missionText}</p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigate('/initiatives')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 hover:text-white transition-colors cursor-pointer"
              >
                View active initiatives
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/resources')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
              >
                Free student guides
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="glass-panel rounded-xl p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-wider text-blue-400 mb-3">02 · Vision</p>
              <h2 className="text-2xl font-semibold text-white mb-4">{home.visionTitle}</h2>
              <p className="text-base text-slate-200 leading-relaxed">{home.visionText}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-blue-300 hover:text-white transition-colors self-start cursor-pointer"
            >
              Read about our organisation
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Focus Areas */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 border-b border-slate-800/70">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Our Focus Areas</h2>
            <p className="text-slate-400 mt-2 max-w-2xl">
              Seven core pillars guiding Elite Team&apos;s research, outreach, and youth leadership
              work.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/initiatives')}
            className="text-sm font-medium text-cyan-300 hover:text-white inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            Explore initiatives
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
          {home.focusAreas.map((area, idx) => (
            <div
              key={`${area}-${idx}`}
              className="py-5 border-t border-slate-800/90 flex items-start gap-4"
            >
              <span
                className="text-xs font-medium text-cyan-400/90 tabular-nums pt-1 shrink-0"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {String(idx + 1).padStart(2, '0')}
              </span>
              <p className="text-base font-medium text-slate-100 leading-snug">{area}</p>
            </div>
          ))}
        </div>
      </section>

      {/* UN SDGs Alignment */}
      <SdgAlignmentSection />

      {/* Featured Projects */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 border-b border-slate-800/70">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Featured Projects</h2>
            <p className="text-slate-400 mt-2">
              Ongoing outreach programs, research tracks, and community-facing builds.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/projects')}
            className="text-sm font-medium text-cyan-300 hover:text-white inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            All projects
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {displayProjects.length === 0 ? (
          <div className="glass-panel rounded-xl p-10 text-center text-slate-400 text-sm">
            No published projects yet. Founders can add projects from the Founder Portal.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {displayProjects.map((project) => (
              <article
                key={project.id}
                className="glass-panel rounded-xl overflow-hidden flex flex-col group"
              >
                <MediaImg
                  src={project.imageUrl}
                  alt={project.title}
                  aspectClass="aspect-[16/10]"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackTitle={project.title}
                />
                <div className="p-6 flex flex-col flex-1">
                  <div className="text-xs text-slate-400 flex items-center gap-2 mb-2">
                    <span>{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{project.status.replace('_', ' ')}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2 leading-snug">
                    {project.title}
                  </h3>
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
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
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
      </section>

      {/* Dynamic Founder-Managed Sections */}
      {homeSections.map((section) => (
        <section
          key={section.id}
          className="max-w-7xl mx-auto px-5 sm:px-8 py-16 border-b border-slate-800/70"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className={section.imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'}>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">{section.title}</h2>
              {section.subtitle && (
                <p className="text-cyan-300/90 text-sm font-medium mb-4">{section.subtitle}</p>
              )}
              <p className="text-slate-300 leading-relaxed whitespace-pre-line">{section.body}</p>
            </div>
            {section.imageUrl && (
              <div className="lg:col-span-5">
                <MediaImg
                  src={section.imageUrl}
                  alt={section.title}
                  aspectClass="aspect-[4/3]"
                  containerClassName="rounded-xl border border-slate-800"
                />
              </div>
            )}
          </div>
        </section>
      ))}

      {/* Latest News & Upcoming Events */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 border-b border-slate-800/70">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* News */}
          <div className="lg:col-span-7">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">Latest News & Updates</h2>
                <p className="text-slate-400 text-sm mt-1">
                  Announcements and community activity notes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/news')}
                className="text-sm font-medium text-cyan-300 hover:text-white whitespace-nowrap cursor-pointer"
              >
                View all
              </button>
            </div>

            {latestNews.length === 0 ? (
              <p className="text-sm text-slate-400">No published news articles yet.</p>
            ) : (
              <div className="divide-y divide-slate-800/80 border-t border-b border-slate-800/80">
                {latestNews.map((article) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => onNavigate('/news')}
                    className="w-full text-left py-5 flex flex-col sm:flex-row gap-4 group cursor-pointer"
                  >
                    <MediaImg
                      src={article.imageUrl}
                      alt={article.title}
                      containerClassName={`w-full sm:w-32 h-24 rounded-lg shrink-0 ${
                        article.imageUrl === ASSETS.christmasCard ? 'bg-[#f4f7fc]' : ''
                      }`}
                      className={`w-full h-full ${
                        article.imageUrl === ASSETS.christmasCard
                          ? 'object-contain'
                          : 'object-cover object-center'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-slate-400 flex items-center gap-2 mb-1">
                        <span>{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{article.publishedDate}</span>
                      </div>
                      <h3 className="text-base font-semibold text-white group-hover:text-cyan-300 transition-colors leading-snug mb-1">
                        {article.title}
                      </h3>
                      <p className="text-sm text-slate-400 line-clamp-2">{article.excerpt}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Events */}
          <div className="lg:col-span-5">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">Upcoming Events</h2>
                <p className="text-slate-400 text-sm mt-1">Outreach sessions and forums.</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/events')}
                className="text-sm font-medium text-cyan-300 hover:text-white whitespace-nowrap cursor-pointer"
              >
                All events
              </button>
            </div>

            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-slate-400">No upcoming events scheduled yet.</p>
            ) : (
              <div className="space-y-4">
                {upcomingEvents.map((evt) => (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => onNavigate('/events')}
                    className="w-full text-left glass-panel rounded-xl p-5 hover:border-blue-500/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-xs text-cyan-300 mb-2 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>{evt.eventDate}</span>
                      {evt.eventTime && (
                        <>
                          <span aria-hidden="true" className="text-slate-600">·</span>
                          <span className="text-slate-300">{evt.eventTime}</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-white mb-1">{evt.title}</h3>
                    <p className="text-xs text-slate-400">{evt.venue}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Outreach in Action Strip */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 border-b border-slate-800/70">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Outreach in Action</h2>
            <p className="text-slate-400 mt-2">
              Real scenes from our rural school computer literacy outreach and team planning.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/impact')}
            className="text-sm font-medium text-cyan-300 hover:text-white inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            View full gallery
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {OUTREACH_GALLERY.slice(0, 3).map((item) => (
            <figure key={item.src} className="glass-panel rounded-xl overflow-hidden">
              <MediaImg
                src={item.src}
                alt={item.caption}
                aspectClass="aspect-[4/3]"
                className="w-full h-full object-cover object-center"
              />
              <figcaption className="px-4 py-3 text-xs text-slate-300 leading-relaxed">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Partners & Collaborators */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="text-xl font-semibold text-white">Collaboration Network</h2>
          <p className="text-sm text-slate-400 mt-1">
            We welcome collaborations with secondary schools, student communities, and educators.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {home.partners.map((partner, idx) => (
            <div
              key={`${partner}-${idx}`}
              className="border border-slate-800/80 rounded-lg px-4 py-6 text-center text-sm font-medium text-slate-300 bg-[#080f22]"
            >
              {partner}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
