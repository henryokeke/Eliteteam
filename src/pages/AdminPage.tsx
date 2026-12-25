import React, { useCallback, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Activity,
  Calendar,
  CalendarCheck,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Newspaper,
  Send,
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
  EventRsvpsTab,
  FounderAccessTab,
  MessagesTab,
  SubscribersTab,
} from '../components/admin/InboxAndAccessTab';
import { MediaLibraryTab } from '../components/admin/MediaLibraryTab';
import {
  checkIsAdminUser,
  fetchAdminData,
  isEmailAuthorizedForPortal,
  seedInitialContent,
  type AdminBundle,
} from '../lib/cms';
import { auth } from '../lib/firebase';
import { formatTimestamp } from '../lib/validation';

type AuthMode = 'signin' | 'signup' | 'reset';

function getFriendlyAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. If this is your first time, choose "First time? Create password".';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account already exists for this email. Sign in with your password or reset it below.';
    case 'auth/weak-password':
      return 'Please use a password of at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password).';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    default:
      return err instanceof Error
        ? err.message
        : 'Sign-in could not be completed. Please try again.';
  }
}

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
  | 'rsvps'
  | 'subscribers'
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
  { id: 'rsvps', label: 'Event RSVPs', icon: CalendarCheck },
  { id: 'subscribers', label: 'Subscribers', icon: Send },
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
  const [authInfo, setAuthInfo] = useState('');
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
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
    const verifySession = async () => {
      const email = user.email || '';
      if (!user.emailVerified) {
        const invited = await isEmailAuthorizedForPortal(email);
        if (cancelled) return;
        if (!invited) {
          setIsAdmin(false);
          setBundle(null);
          await signOut(auth);
          setAuthInfo('');
          setAuthError(
            `Access denied. ${email || 'This email'} is not authorized to sign up or access the Founder Portal.`,
          );
          return;
        }
        setIsAdmin(false);
        return;
      }

      const ok = await checkIsAdminUser();
      if (cancelled) return;
      if (!ok) {
        setIsAdmin(false);
        setBundle(null);
        await signOut(auth);
        setAuthInfo('');
        setAuthError(
          `Access denied. ${email || 'This email'} is not authorized to access the Founder Portal. Ask an existing founder to add it under Founder Access.`,
        );
        return;
      }
      setIsAdmin(true);
      loadData();
    };
    verifySession();
    return () => {
      cancelled = true;
    };
  }, [authReady, user, loadData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail) {
      setAuthError('Please enter your email address.');
      return;
    }

    setAuthBusy(true);
    try {
      if (authMode === 'reset') {
        const allowed = await isEmailAuthorizedForPortal(cleanEmail);
        if (!allowed) {
          setAuthError(
            'Access denied. Only emails authorized in Founder Access can reset a portal password.',
          );
          return;
        }
        await sendPasswordResetEmail(auth, cleanEmail);
        setAuthInfo('Password reset link sent. Check your inbox (and spam folder).');
        return;
      }

      if (passwordInput.length < 6) {
        setAuthError('Password must be at least 6 characters.');
        return;
      }

      if (authMode === 'signup') {
        const allowed = await isEmailAuthorizedForPortal(cleanEmail);
        if (!allowed) {
          setAuthError(
            'Sign-up rejected. This email address has not been authorized in Founder Access. Ask an existing founder to add your email first.',
          );
          return;
        }
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, passwordInput);
        await sendEmailVerification(cred.user);
        setAuthInfo(
          'Account created. We sent a verification link to your email — click it, then return here to continue.',
        );
        return;
      }

      await signInWithEmailAndPassword(auth, cleanEmail, passwordInput);
    } catch (err) {
      setAuthError(getFriendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    setAuthError('');
    setAuthInfo('');
    setAuthBusy(true);
    try {
      await sendEmailVerification(auth.currentUser);
      setAuthInfo('Verification link sent again. Check your inbox (and spam folder).');
    } catch (err) {
      setAuthError(getFriendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCheckVerification = async () => {
    if (!auth.currentUser) return;
    setAuthError('');
    setAuthInfo('');
    setAuthBusy(true);
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      if (!auth.currentUser.emailVerified) {
        setAuthError('Your email is not verified yet. Open the link we emailed you and try again.');
        return;
      }
      const ok = await checkIsAdminUser();
      if (!ok) {
        setIsAdmin(false);
        await signOut(auth);
        setAuthError(
          'Access denied. This email address is not authorized for the Founder Portal.',
        );
        return;
      }
      setIsAdmin(true);
      await loadData();
    } catch (err) {
      setAuthError(getFriendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setBundle(null);
    setIsAdmin(false);
    setAuthError('');
    setAuthInfo('');
    setPasswordInput('');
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
    const needsVerification = Boolean(user && !user.emailVerified);
    return (
      <div className="min-h-screen bg-[#050914] hero-radial flex items-center justify-center p-6">
        <div className="glass-panel max-w-md w-full rounded-xl p-8 space-y-6">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-white mb-2">Founder Administration Portal</h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {needsVerification
                ? 'Verify your email address to finish unlocking the Founder Portal.'
                : authMode === 'signup'
                  ? 'Create your password with an authorized founder email address.'
                  : authMode === 'reset'
                    ? 'Enter your founder email to receive a password reset link.'
                    : 'Sign in with your authorized email and password to manage Elite Team.'}
            </p>
          </div>

          {needsVerification && user && (
            <div className="p-3.5 rounded-lg bg-cyan-500/10 border border-cyan-500/40 text-xs text-cyan-100 leading-relaxed">
              Signed in as <strong>{user.email}</strong>. Click the verification link sent to your
              email inbox (check spam if needed), then tap <strong>I&apos;ve Verified — Continue</strong>.
            </div>
          )}

          {user && !needsVerification && !isAdmin && (
            <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/40 text-xs text-amber-200 text-left">
              Signed in as <strong>{user.email}</strong>, which does not currently have Founder
              Admin authorization. Ask an existing founder to add your email address under{' '}
              <strong>Founder Access</strong>.
            </div>
          )}

          {authInfo && (
            <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-200 leading-relaxed">
              {authInfo}
            </div>
          )}

          {authError && (
            <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/40 text-xs text-red-200 leading-relaxed">
              {authError}
            </div>
          )}

          {!user ? (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email Address
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {authMode !== 'reset' && (
                <div>
                  <label htmlFor="admin-password" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                      required
                      minLength={6}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder={authMode === 'signup' ? 'Choose a password (6+ chars)' : 'Enter password'}
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {authBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                {authMode === 'signup'
                  ? 'Create Founder Account'
                  : authMode === 'reset'
                    ? 'Send Reset Link'
                    : 'Sign In'}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1">
                {authMode === 'signin' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signup');
                        setAuthError('');
                        setAuthInfo('');
                      }}
                      className="text-cyan-300 hover:text-white transition-colors cursor-pointer"
                    >
                      First time? Create password
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('reset');
                        setAuthError('');
                        setAuthInfo('');
                      }}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signin');
                      setAuthError('');
                      setAuthInfo('');
                    }}
                    className="text-cyan-300 hover:text-white transition-colors cursor-pointer"
                  >
                    ← Back to Sign In
                  </button>
                )}
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              {needsVerification && (
                <>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleCheckVerification}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {authBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                    I&apos;ve Verified — Continue
                  </button>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleResendVerification}
                    className="w-full py-2.5 px-5 rounded-lg border border-cyan-500/40 hover:border-cyan-400 text-cyan-200 text-xs font-medium transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    Resend Verification Email
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-3 px-5 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 text-sm font-medium transition-colors cursor-pointer"
              >
                Sign Out and Switch Account
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full py-2 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer text-center"
          >
            ← Return to Public Website
          </button>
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

            {activeTab === 'rsvps' && (
              <EventRsvpsTab
                rsvps={bundle.eventRsvps}
                onRefresh={refreshAll}
                notify={notify}
              />
            )}

            {activeTab === 'subscribers' && (
              <SubscribersTab
                subscribers={bundle.subscribers}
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
