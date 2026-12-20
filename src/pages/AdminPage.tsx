import React, { useCallback, useEffect, useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Activity,
  Calendar,
  FileText,
  FolderKanban,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Newspaper,
  Shield,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import {
  EventsManagerTab,
  ImpactManagerTab,
  InitiativesManagerTab,
  NewsManagerTab,
  ProjectsManagerTab,
  TeamManagerTab,
} from '../components/admin/CollectionsTab';
import { ContentManagerTab } from '../components/admin/ContentManagerTab';
import {
  ActivityLogsTab,
  ApplicationsTab,
  FounderAccessTab,
  MessagesTab,
} from '../components/admin/InboxAndAccessTab';
import { MediaLibraryTab } from '../components/admin/MediaLibraryTab';
import {
  checkIsAdminUser,
  fetchAdminData,
  seedInitialContent,
  type AdminBundle,
} from '../lib/cms';
import { auth, googleProvider } from '../lib/firebase';
import { formatTimestamp } from '../lib/validation';

type AdminTab =
  | 'overview'
  | 'content'
  | 'media'
  | 'team'
  | 'projects'
  | 'initiatives'
  | 'news'
  | 'events'
  | 'impact'
  | 'applications'
  | 'messages'
  | 'logs'
  | 'access';

interface AdminPageProps {
  user: User | null;
  authReady: boolean;
  onNavigate: (path: string) => void;
  onPublicDataChanged: () => Promise<void>;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'content', label: 'Website Content', icon: FileText },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'team', label: 'Team Profiles', icon: Users },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'initiatives', label: 'Initiatives', icon: Sparkles },
  { id: 'news', label: 'News & Updates', icon: Newspaper },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'impact', label: 'Impact Metrics', icon: TrendingUp },
  { id: 'applications', label: 'Applications', icon: UserCheck },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'logs', label: 'Activity Log', icon: Activity },
  { id: 'access', label: 'Founder Access', icon: Shield },
];

export const AdminPage: React.FC<AdminPageProps> = ({
  user,
  authReady,
  onNavigate,
  onPublicDataChanged,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [bundle, setBundle] = useState<AdminBundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [seeding, setSeeding] = useState(false);

  const notify = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminData();
      setBundle(data);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  const refreshAll = useCallback(async () => {
    await loadData();
    await onPublicDataChanged();
  }, [loadData, onPublicDataChanged]);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setIsAdmin(false);
      setBundle(null);
      return;
    }
    let cancelled = false;
    checkIsAdminUser().then((ok) => {
      if (cancelled) return;
      setIsAdmin(ok);
      if (ok) loadData();
    });
    return () => {
      cancelled = true;
    };
  }, [authReady, user, loadData]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Sign-in could not be completed. Please try again.',
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setBundle(null);
    setIsAdmin(false);
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialContent();
      await refreshAll();
      notify('Initialized all 10 founding team profiles, Vision/Mission, and starter content.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to initialize content.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady || (user && isAdmin === null)) {
    return (
      <div className="min-h-screen bg-[#050914] flex items-center justify-center text-slate-300 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
        <span className="text-sm">Verifying session...</span>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#050914] hero-radial flex items-center justify-center p-6">
        <div className="glass-panel max-w-md w-full rounded-xl p-8 text-center space-y-6">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">Founder Administration Portal</h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Sign in with an authorized, verified Founder Google account to manage Elite Team
              content, media, team profiles, events, and applications.
            </p>
          </div>

          {user && !isAdmin && (
            <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/40 text-xs text-amber-200 text-left">
              Signed in as <strong>{user.email}</strong>, which does not currently have Founder
              Admin authorization. Contact an existing founder to register your UID (
              <span className="font-mono break-all">{user.uid}</span>).
            </div>
          )}

          {authError && (
            <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/40 text-xs text-red-200">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            {!user ? (
              <button
                type="button"
                onClick={handleSignIn}
                className="w-full py-3 px-5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Sign In with Google
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-3 px-5 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 text-sm font-medium transition-colors cursor-pointer"
              >
                Sign Out and Switch Account
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full py-2.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              ← Return to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050914] text-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800/80 bg-[#070d1e] flex flex-col">
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between lg:block">
          <BrandLogo compact />
          <p className="hidden lg:block text-[11px] text-slate-400 mt-2 truncate">{user.email}</p>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto flex-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800/80 flex lg:flex-col gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800/70 hover:text-white cursor-pointer"
          >
            <Home className="w-4 h-4" />
            Public Website
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-300 hover:bg-red-500/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 sm:p-8 max-w-6xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">
              {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Changes saved here publish directly to the live Elite Team platform.
            </p>
          </div>
          {bundle && bundle.team.length === 0 && (
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {seeding && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Initialize Official Team & Starter Data
            </button>
          )}
        </div>

        {toast && (
          <div
            className={`mb-5 px-4 py-3 rounded-lg text-xs border ${
              toast.type === 'error'
                ? 'bg-red-500/10 border-red-500/40 text-red-200'
                : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
            }`}
          >
            {toast.msg}
          </div>
        )}

        {loading || !bundle ? (
          <div className="glass-panel rounded-xl p-12 flex items-center justify-center gap-2 text-slate-400 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
            Loading live database records...
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  {[
                    {
                      label: 'Published Projects',
                      value: bundle.projects.filter((p) => p.published).length,
                    },
                    {
                      label: 'News Articles',
                      value: bundle.news.filter((n) => n.status === 'published').length,
                    },
                    { label: 'Events', value: bundle.events.length },
                    { label: 'Team Profiles', value: bundle.team.length },
                    { label: 'Applications', value: bundle.applications.length },
                  ].map((stat) => (
                    <div key={stat.label} className="glass-panel rounded-xl p-5">
                      <p className="text-xs text-slate-400 mb-2">{stat.label}</p>
                      <p
                        className="text-3xl font-bold text-white tabular-nums"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>

                {bundle.team.length === 0 && (
                  <div className="glass-panel rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-cyan-500/40">
                    <div>
                      <h2 className="text-base font-semibold text-white">
                        Ready to populate your database
                      </h2>
                      <p className="text-xs text-slate-300 mt-1">
                        Click once to save Elite Team&apos;s official Vision & Mission, all 10
                        Founding Leaders, and editable sample projects, initiatives, news, and
                        events to Firestore.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSeed}
                      disabled={seeding}
                      className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      {seeding ? 'Initializing...' : 'Initialize Starter Content'}
                    </button>
                  </div>
                )}

                <div>
                  <h2 className="text-base font-semibold text-white mb-4">Recent Activity</h2>
                  <div className="glass-panel rounded-xl divide-y divide-slate-800/70">
                    {bundle.activityLogs.length === 0 ? (
                      <p className="p-6 text-sm text-slate-400">No activity recorded yet.</p>
                    ) : (
                      bundle.activityLogs.slice(0, 8).map((log) => (
                        <div
                          key={log.id}
                          className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <span className="text-cyan-300 capitalize">{log.action}</span>
                            <span className="mx-2 text-slate-600">·</span>
                            <span className="text-slate-200">{log.summary}</span>
                          </div>
                          <span className="text-slate-500 tabular-nums shrink-0">
                            {formatTimestamp(log.createdAt)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'content' && (
              <ContentManagerTab
                home={bundle.home}
                about={bundle.about}
                contact={bundle.contact}
                customSections={bundle.customSections}
                media={bundle.media}
                onRefresh={refreshAll}
                notify={notify}
              />
            )}

            {activeTab === 'media' && (
              <MediaLibraryTab media={bundle.media} onRefresh={refreshAll} notify={notify} />
            )}

            {activeTab === 'team' && (
              <TeamManagerTab
                team={bundle.team}
                media={bundle.media}
                onRefresh={refreshAll}
                notify={notify}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectsManagerTab
                projects={bundle.projects}
                media={bundle.media}
                onRefresh={refreshAll}
                notify={notify}
              />
            )}

            {activeTab === 'initiatives' && (
              <InitiativesManagerTab
                initiatives={bundle.initiatives}
                media={bundle.media}
                onRefresh={refreshAll}
                notify={notify}
              />
            )}

            {activeTab === 'news' && (
              <NewsManagerTab
                news={bundle.news}
                media={bundle.media}
                onRefresh={refreshAll}
                notify={notify}
              />
            )}

            {activeTab === 'events' && (
              <EventsManagerTab
                events={bundle.events}
                media={bundle.media}
                onRefresh={refreshAll}
                notify={notify}
              />
            )}

            {activeTab === 'impact' && (
              <ImpactManagerTab
                metrics={bundle.impactMetrics}
                onRefresh={refreshAll}
                notify={notify}
              />
            )}

            {activeTab === 'applications' && (
              <ApplicationsTab
                applications={bundle.applications}
                onRefresh={refreshAll}
                notify={notify}
              />
            )}

            {activeTab === 'messages' && (
              <MessagesTab
                messages={bundle.contactMessages}
                onRefresh={refreshAll}
                notify={notify}
              />
            )}

            {activeTab === 'logs' && <ActivityLogsTab logs={bundle.activityLogs} />}

            {activeTab === 'access' && (
              <FounderAccessTab admins={bundle.admins} onRefresh={refreshAll} notify={notify} />
            )}
          </>
        )}
      </main>
    </div>
  );
};
