import React, { useEffect, useState } from 'react';
import { Download, Trash2, UserPlus } from 'lucide-react';
import {
  addAuthorizedAdmin,
  deleteEntityDoc,
  findMissingInviteAdmins,
  revokeAuthorizedAdmin,
  syncMissingInvites,
  updateApplicationStatus,
  updateEventRsvpStatus,
  updateMessageStatus,
} from '../../lib/cms';
import { BOOTSTRAPPED_ADMIN_EMAILS } from '../../lib/firebase';
import type {
  ActivityLog,
  AdminUserRecord,
  ApplicationStatus,
  ContactMessage,
  EventRsvp,
  MembershipApplication,
  MessageStatus,
  Subscriber,
} from '../../lib/types';
import { formatTimestamp } from '../../lib/validation';

export const ApplicationsTab: React.FC<{
  applications: MembershipApplication[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}> = ({ applications, onRefresh, notify }) => {
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  return (
    <div className="space-y-4">
      {applications.length === 0 ? (
        <div className="glass-panel rounded-xl p-10 text-center text-sm text-slate-400">
          No membership applications received yet.
        </div>
      ) : (
        applications.map((app) => (
          <div key={app.id} className="glass-panel rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-white">{app.fullName}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {app.email} {app.phone ? `· ${app.phone}` : ''} · {app.location}
                </p>
                <p className="text-xs text-cyan-300 mt-1">{app.areaOfInterest}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={app.status}
                  onChange={async (e) => {
                    await updateApplicationStatus(
                      app.id,
                      e.target.value as ApplicationStatus,
                      notesDraft[app.id] ?? app.adminNotes,
                      app.fullName,
                    );
                    await onRefresh();
                    notify('Application status updated.');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
                >
                  <option value="new">New</option>
                  <option value="under_review">Under Review</option>
                  <option value="accepted">Accepted</option>
                  <option value="archived">Archived</option>
                </select>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteEntityDoc('applications', app.id, app.fullName);
                    await onRefresh();
                    notify('Application deleted.');
                  }}
                  className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-300 pt-2 border-t border-slate-800/70">
              <div>
                <p className="text-xs text-slate-500 mb-1">Skills & Experience</p>
                <p className="leading-relaxed">{app.skills}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Motivation</p>
                <p className="leading-relaxed">{app.motivation}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <input
                type="text"
                placeholder="Internal founder review notes..."
                value={notesDraft[app.id] ?? app.adminNotes}
                onChange={(e) => setNotesDraft({ ...notesDraft, [app.id]: e.target.value })}
                className="flex-1 px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  await updateApplicationStatus(
                    app.id,
                    app.status,
                    notesDraft[app.id] ?? app.adminNotes,
                    app.fullName,
                  );
                  await onRefresh();
                  notify('Review notes saved.');
                }}
                className="px-4 py-2 text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
              >
                Save Notes
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export const MessagesTab: React.FC<{
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}> = ({ messages, onRefresh, notify }) => (
  <div className="space-y-3">
    {messages.length === 0 ? (
      <div className="glass-panel rounded-xl p-10 text-center text-sm text-slate-400">
        No contact messages received yet.
      </div>
    ) : (
      messages.map((msg) => (
        <div key={msg.id} className="glass-panel rounded-xl p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white">{msg.subject}</h3>
              <p className="text-xs text-slate-400">
                {msg.name} · {msg.email} · {formatTimestamp(msg.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={msg.status}
                onChange={async (e) => {
                  await updateMessageStatus(msg.id, e.target.value as MessageStatus, msg.subject);
                  await onRefresh();
                  notify('Message status updated.');
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
              >
                <option value="unread">Unread</option>
                <option value="read">Read</option>
                <option value="resolved">Resolved</option>
              </select>
              <button
                type="button"
                onClick={async () => {
                  await deleteEntityDoc('contactMessages', msg.id, msg.subject);
                  await onRefresh();
                  notify('Message deleted.');
                }}
                className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{msg.message}</p>
        </div>
      ))
    )}
  </div>
);

export const ActivityLogsTab: React.FC<{ logs: ActivityLog[] }> = ({ logs }) => (
  <div className="glass-panel rounded-xl overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="border-b border-slate-800 text-slate-400">
            <th className="py-3 px-4 font-medium">Timestamp</th>
            <th className="py-3 px-4 font-medium">Action</th>
            <th className="py-3 px-4 font-medium">Module</th>
            <th className="py-3 px-4 font-medium">Summary</th>
            <th className="py-3 px-4 font-medium">Account</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {logs.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-10 text-center text-slate-400">
                No administrative activity recorded yet.
              </td>
            </tr>
          ) : (
            logs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-900/40">
                <td className="py-3 px-4 text-slate-400 tabular-nums whitespace-nowrap">
                  {formatTimestamp(log.createdAt)}
                </td>
                <td className="py-3 px-4 text-cyan-300 capitalize">{log.action}</td>
                <td className="py-3 px-4 text-slate-300">{log.entityType}</td>
                <td className="py-3 px-4 text-slate-200">{log.summary}</td>
                <td className="py-3 px-4 text-slate-400">{log.actorEmail}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);

export const FounderAccessTab: React.FC<{
  admins: AdminUserRecord[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}> = ({ admins, onRefresh, notify }) => {
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [missingInvites, setMissingInvites] = useState<AdminUserRecord[]>([]);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    findMissingInviteAdmins(admins).then((missing) => {
      if (!cancelled) setMissingInvites(missing);
    });
    return () => {
      cancelled = true;
    };
  }, [admins]);

  const handleSyncMissing = async () => {
    setSyncing(true);
    try {
      const count = await syncMissingInvites(missingInvites);
      setMissingInvites([]);
      notify(`Activated strict sign-up authorization for ${count} existing founder email(s).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not sync existing approvals.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (
      BOOTSTRAPPED_ADMIN_EMAILS.some((b) => b.toLowerCase() === normalized) ||
      admins.some((a) => a.email.toLowerCase() === normalized)
    ) {
      notify('That email address already has Founder Admin access.', 'error');
      return;
    }
    try {
      await addAuthorizedAdmin(normalized, displayName);
      setEmail('');
      setDisplayName('');
      await onRefresh();
      notify('Founder email authorized. They can now sign up at /admin using their own password.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to authorize founder email.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-xl p-6 space-y-2">
        <h2 className="text-base font-semibold text-white">Primary Founder Admin Access</h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          Only emails listed below (or the primary founder accounts) are permitted to create an
          account or sign in at <code className="text-cyan-300">/admin</code>. Any unauthorized email
          is automatically rejected. Authorized founders create their own private password and
          verify the email link sent to their inbox.
        </p>
        <p className="text-xs text-slate-300 pt-2">
          Bootstrapped Founder Accounts:{' '}
          <span className="text-cyan-300 font-medium">
            {BOOTSTRAPPED_ADMIN_EMAILS.join(', ')}
          </span>
        </p>
      </div>

      {missingInvites.length > 0 && (
        <div className="glass-panel rounded-xl p-4 border-amber-500/40 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-amber-100 leading-relaxed">
            <strong>{missingInvites.length}</strong> previously added founder email(s) need to be
            synced so they can complete first-time sign-up under the stricter allowlist check.
          </p>
          <button
            type="button"
            disabled={syncing}
            onClick={handleSyncMissing}
            className="px-3.5 py-2 text-xs font-medium bg-amber-500 hover:bg-amber-400 text-[#050914] rounded-lg shrink-0 disabled:opacity-60 cursor-pointer"
          >
            {syncing ? 'Syncing...' : `Sync Existing Approvals (${missingInvites.length})`}
          </button>
        </div>
      )}

      <form onSubmit={handleAdd} className="glass-panel rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-semibold text-white">Authorize Additional Founder</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="email"
            required
            placeholder="Founder Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
          />
          <input
            type="text"
            required
            placeholder="Full Name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Authorize Founder Email
        </button>
      </form>

      <div className="space-y-2">
        {admins.map((a) => (
          <div key={a.id} className="glass-panel rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{a.displayName}</p>
              <p className="text-xs text-slate-400 truncate">{a.email}</p>
            </div>
            <button
              type="button"
              aria-label={`Revoke access for ${a.email}`}
              onClick={async () => {
                await revokeAuthorizedAdmin(a.id, a.email);
                await onRefresh();
                notify('Founder access revoked.');
              }}
              className="p-1.5 text-slate-400 hover:text-red-400 shrink-0 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

function escapeCsvCell(val: string): string {
  const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsvFile(filename: string, headers: string[], rows: string[][]) {
  const csv = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const EventRsvpsTab: React.FC<{
  rsvps: EventRsvp[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}> = ({ rsvps, onRefresh, notify }) => (
  <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-slate-400">
        Total RSVPs: <span className="text-white font-semibold tabular-nums">{rsvps.length}</span>
      </p>
      {rsvps.length > 0 && (
        <button
          type="button"
          onClick={() =>
            downloadCsvFile(
              'elite-team-event-rsvps.csv',
              ['Event', 'Date', 'Name', 'Email', 'Phone', 'Role', 'Status'],
              rsvps.map((r) => [
                r.eventTitle,
                r.eventDate,
                r.fullName,
                r.email,
                r.phone || '',
                r.role,
                r.status,
              ]),
            )
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-cyan-400/60 text-xs font-medium text-slate-200 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      )}
    </div>

    {rsvps.length === 0 ? (
      <div className="glass-panel rounded-xl p-10 text-center text-sm text-slate-400">
        No event RSVPs received yet.
      </div>
    ) : (
      <div className="space-y-3">
        {rsvps.map((rsvp) => (
          <div
            key={rsvp.id}
            className="glass-panel rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{rsvp.fullName}</p>
              <p className="text-xs text-slate-400 truncate">
                {rsvp.email} {rsvp.phone ? `· ${rsvp.phone}` : ''} ·{' '}
                <span className="capitalize">{rsvp.role}</span>
              </p>
              <p className="text-xs text-cyan-300 mt-1 truncate">
                {rsvp.eventTitle} ({rsvp.eventDate})
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <select
                value={rsvp.status}
                onChange={async (e) => {
                  try {
                    await updateEventRsvpStatus(
                      rsvp.id,
                      e.target.value as 'confirmed' | 'cancelled',
                      rsvp.fullName,
                    );
                    await onRefresh();
                    notify('RSVP status updated.');
                  } catch {
                    notify('Could not update RSVP status.', 'error');
                  }
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
              >
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <button
                type="button"
                aria-label={`Delete RSVP for ${rsvp.fullName}`}
                onClick={async () => {
                  try {
                    await deleteEntityDoc('eventRsvps', rsvp.id, rsvp.fullName);
                    await onRefresh();
                    notify('RSVP deleted.');
                  } catch {
                    notify('Could not delete RSVP.', 'error');
                  }
                }}
                className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

export const SubscribersTab: React.FC<{
  subscribers: Subscriber[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}> = ({ subscribers, onRefresh, notify }) => (
  <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-slate-400">
        Total Subscribers:{' '}
        <span className="text-white font-semibold tabular-nums">{subscribers.length}</span>
      </p>
      {subscribers.length > 0 && (
        <button
          type="button"
          onClick={() =>
            downloadCsvFile(
              'elite-team-subscribers.csv',
              ['Email', 'Name', 'Source', 'Joined'],
              subscribers.map((s) => [
                s.email,
                s.name || '',
                s.source,
                formatTimestamp(s.createdAt),
              ]),
            )
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-cyan-400/60 text-xs font-medium text-slate-200 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      )}
    </div>

    {subscribers.length === 0 ? (
      <div className="glass-panel rounded-xl p-10 text-center text-sm text-slate-400">
        No newsletter subscribers yet.
      </div>
    ) : (
      <div className="space-y-2">
        {subscribers.map((sub) => (
          <div
            key={sub.id}
            className="glass-panel rounded-xl px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{sub.email}</p>
              <p className="text-xs text-slate-400 truncate">
                {sub.name ? `${sub.name} · ` : ''}Source: {sub.source} ·{' '}
                {formatTimestamp(sub.createdAt)}
              </p>
            </div>
            <button
              type="button"
              aria-label={`Remove subscriber ${sub.email}`}
              onClick={async () => {
                try {
                  await deleteEntityDoc('subscribers', sub.id, sub.email);
                  await onRefresh();
                  notify('Subscriber removed.');
                } catch {
                  notify('Could not remove subscriber.', 'error');
                }
              }}
              className="p-1.5 text-slate-400 hover:text-red-400 shrink-0 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    )}
  </div>
);

