import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { fetchPublicSiteData, type PublicSiteBundle } from './lib/cms';
import {
  CHRISTMAS_NEWS_ITEM,
  DEFAULT_ABOUT,
  DEFAULT_CONTACT,
  DEFAULT_HOME,
  SEED_EVENTS,
  SEED_IMPACT,
  SEED_INITIATIVES,
  SEED_NEWS,
  SEED_PROJECTS,
  SEED_TEAM,
} from './lib/defaults';
import { auth, testConnection } from './lib/firebase';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { EventsPage } from './pages/EventsPage';
import { HomePage } from './pages/HomePage';
import { ImpactPage } from './pages/ImpactPage';
import { InitiativesPage } from './pages/InitiativesPage';
import { JoinPage } from './pages/JoinPage';
import { NewsPage } from './pages/NewsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { TeamPage } from './pages/TeamPage';

function makeInitialBundle(): PublicSiteBundle {
  return {
    home: DEFAULT_HOME,
    about: DEFAULT_ABOUT,
    contact: DEFAULT_CONTACT,
    customSections: [],
    team: SEED_TEAM.map((t, i) => ({ ...t, id: `default-team-${i + 1}` })),
    projects: SEED_PROJECTS.map((p, i) => ({ ...p, id: `default-project-${i + 1}` })),
    initiatives: SEED_INITIATIVES.map((it, i) => ({ ...it, id: `default-init-${i + 1}` })),
    news: SEED_NEWS.map((n, i) => ({ ...n, id: `default-news-${i + 1}` })),
    events: SEED_EVENTS.map((e, i) => ({ ...e, id: `default-event-${i + 1}` })),
    impactMetrics: SEED_IMPACT.map((m, i) => ({ ...m, id: `default-impact-${i + 1}` })),
    hasDatabaseContent: false,
  };
}

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned || '/';
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname),
  );
  const [siteData, setSiteData] = useState<PublicSiteBundle>(() => makeInitialBundle());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const navigate = useCallback((path: string) => {
    const next = normalizePath(path);
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setCurrentPath(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const loadPublicSite = useCallback(async () => {
    try {
      const live = await fetchPublicSiteData();
      if (live.hasDatabaseContent) {
        const hasChristmasPost = live.news.some((n) =>
          n.title.toLowerCase().includes('merry christmas'),
        );
        const mergedNews = hasChristmasPost
          ? live.news
          : [CHRISTMAS_NEWS_ITEM, ...live.news].sort((a, b) =>
              b.publishedDate.localeCompare(a.publishedDate),
            );
        const defaults = makeInitialBundle();
        const cleanedMetrics =
          live.impactMetrics.length > 0
            ? live.impactMetrics
                .map((m) =>
                  m.value.trim().toUpperCase() === 'TBD'
                    ? {
                        ...m,
                        label: 'Students Trained',
                        value: '200+',
                        unit: 'students',
                        context:
                          'Over 200 secondary school students trained across 2 schools in Uli, Anambra State.',
                        period: 'Verified Outreach',
                        order: 1,
                      }
                    : m,
                )
                .sort((a, b) => a.order - b.order)
            : defaults.impactMetrics;
        const hasSchoolsMetric = cleanedMetrics.some((m) =>
          m.label.toLowerCase().includes('school'),
        );
        const mergedMetrics = hasSchoolsMetric
          ? cleanedMetrics
          : [
              {
                id: 'verified-schools-visited',
                label: 'Schools Visited',
                value: '02',
                unit: 'schools in Uli',
                context:
                  "City Comprehensive Secondary School and God's Glory Comprehensive Secondary School in Uli, Anambra State.",
                period: 'Anambra State',
                order: 2,
                published: true,
              },
              ...cleanedMetrics,
            ].sort((a, b) => a.order - b.order);

        setSiteData({
          ...live,
          news: mergedNews,
          // Keep default founding team visible if database hasn't populated team yet
          team: live.team.length > 0 ? live.team : defaults.team,
          impactMetrics: mergedMetrics,
        });
      }
    } catch {
      // Keep clean default view if offline or database not yet initialized
    }
  }, []);

  useEffect(() => {
    testConnection();
    loadPublicSite();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, [loadPublicSite]);

  if (currentPath === '/admin') {
    return (
      <ErrorBoundary>
        <AdminPage
          user={user}
          authReady={authReady}
          onNavigate={navigate}
          onPublicDataChanged={loadPublicSite}
        />
      </ErrorBoundary>
    );
  }

  let pageContent: React.ReactNode;
  switch (currentPath) {
    case '/about':
      pageContent = <AboutPage data={siteData} onNavigate={navigate} />;
      break;
    case '/team':
      pageContent = <TeamPage data={siteData} onNavigate={navigate} />;
      break;
    case '/projects':
      pageContent = <ProjectsPage data={siteData} />;
      break;
    case '/initiatives':
      pageContent = <InitiativesPage data={siteData} onNavigate={navigate} />;
      break;
    case '/impact':
      pageContent = <ImpactPage data={siteData} onNavigate={navigate} />;
      break;
    case '/news':
      pageContent = <NewsPage data={siteData} />;
      break;
    case '/events':
      pageContent = <EventsPage data={siteData} />;
      break;
    case '/resources':
      pageContent = <ResourcesPage />;
      break;
    case '/join':
      pageContent = <JoinPage />;
      break;
    case '/contact':
      pageContent = <ContactPage data={siteData} />;
      break;
    default:
      pageContent = <HomePage data={siteData} onNavigate={navigate} />;
      break;
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#050914] text-slate-100">
        <SiteHeader currentPath={currentPath} onNavigate={navigate} />
        <main className="flex-1">{pageContent}</main>
        <SiteFooter contact={siteData.contact} onNavigate={navigate} />
      </div>
    </ErrorBoundary>
  );
}
