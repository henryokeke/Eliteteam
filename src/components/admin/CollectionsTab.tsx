import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import {
  deleteEntityDoc,
  saveEvent,
  saveImpactMetric,
  saveInitiative,
  saveMediaAssetRecord,
  saveNewsArticle,
  saveProject,
  saveTeamMember,
  uploadMediaFile,
} from '../../lib/cms';
import { getDefaultTeamContact, getDefaultTeamPhoto } from '../../lib/defaults';
import type {
  EventItem,
  EventStatus,
  ImpactMetric,
  Initiative,
  InitiativeStatus,
  MediaAsset,
  NewsArticle,
  NewsStatus,
  Project,
  ProjectStatus,
  TeamMember,
} from '../../lib/types';
import { normalizeExternalUrl } from '../../lib/validation';
import { MediaPicker } from './MediaPicker';

interface SharedTabProps {
  media: MediaAsset[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}

/* ==================== TEAM TAB ==================== */
export const TeamManagerTab: React.FC<SharedTabProps & { team: TeamMember[] }> = ({
  team,
  media,
  onRefresh,
  notify,
}) => {
  const emptyForm = {
    name: '',
    role: '',
    responsibilities: '',
    bio: '',
    photoUrl: '',
    email: '',
    phone: '',
    linkedinUrl: '',
    facebookUrl: '',
    instagramUrl: '',
    githubUrl: '',
    twitterUrl: '',
    order: team.length + 1,
    published: true,
  };
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [uploadingMemberId, setUploadingMemberId] = useState<string | null>(null);
  const [uploadPct, setUploadPct] = useState(0);
  const quickFileRef = useRef<HTMLInputElement>(null);
  const quickTargetRef = useRef<TeamMember | null>(null);

  const handleQuickPhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const member = quickTargetRef.current;
    if (!file || !member) return;
    setUploadingMemberId(member.id);
    setUploadPct(0);
    try {
      const uploaded = await uploadMediaFile(file, setUploadPct);
      await saveMediaAssetRecord(null, {
        title: `${member.name} Portrait`.slice(0, 140),
        description: member.role,
        category: 'team',
        ...uploaded,
      });
      await saveTeamMember(member.id, {
        name: member.name,
        role: member.role,
        responsibilities: member.responsibilities,
        bio: member.bio,
        photoUrl: uploaded.url,
        email: member.email || '',
        phone: member.phone || '',
        linkedinUrl: member.linkedinUrl,
        facebookUrl: member.facebookUrl || '',
        instagramUrl: member.instagramUrl || '',
        githubUrl: member.githubUrl,
        twitterUrl: member.twitterUrl,
        order: member.order,
        published: member.published,
      });
      await onRefresh();
      notify(`Uploaded photo for ${member.name}.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Photo upload failed.', 'error');
    } finally {
      setUploadingMemberId(null);
      setUploadPct(0);
      quickTargetRef.current = null;
      if (quickFileRef.current) quickFileRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        email: form.email.trim(),
        phone: form.phone.trim(),
        linkedinUrl: normalizeExternalUrl(form.linkedinUrl),
        facebookUrl: normalizeExternalUrl(form.facebookUrl),
        instagramUrl: normalizeExternalUrl(form.instagramUrl),
        githubUrl: normalizeExternalUrl(form.githubUrl),
        twitterUrl: normalizeExternalUrl(form.twitterUrl),
      };
      await saveTeamMember(editId, payload);
      setEditId(null);
      setForm({ ...emptyForm, order: team.length + 2 });
      await onRefresh();
      notify(editId ? 'Team member updated.' : 'Team member added.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  const handleReorder = async (index: number, delta: -1 | 1) => {
    const target = team[index + delta];
    const current = team[index];
    if (!target || !current) return;
    const toPayload = (m: TeamMember, order: number) => ({
      name: m.name,
      role: m.role,
      responsibilities: m.responsibilities,
      bio: m.bio,
      photoUrl: m.photoUrl,
      email: m.email || '',
      phone: m.phone || '',
      linkedinUrl: m.linkedinUrl,
      facebookUrl: m.facebookUrl || '',
      instagramUrl: m.instagramUrl || '',
      githubUrl: m.githubUrl,
      twitterUrl: m.twitterUrl,
      order,
      published: m.published,
    });
    await Promise.all([
      saveTeamMember(current.id, toPayload(current, target.order)),
      saveTeamMember(target.id, toPayload(target, current.order)),
    ]);
    await onRefresh();
    notify('Team order updated.');
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-panel rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">
            {editId ? 'Edit Team Member' : 'Add Team Member'}
          </h2>
          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm(emptyForm);
              }}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Cancel edit
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <input
            type="text"
            required
            placeholder="Role / Position"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <input
            type="number"
            min={0}
            max={1000}
            placeholder="Display order"
            value={form.order}
            onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm tabular-nums"
          />
        </div>
        <input
          type="text"
          placeholder="Key responsibilities"
          value={form.responsibilities}
          onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
        />
        <textarea
          rows={2}
          placeholder="Biography"
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
        />
        <MediaPicker
          label="Profile Photograph"
          value={form.photoUrl}
          media={media}
          category="team"
          onChange={(url) => setForm({ ...form, photoUrl: url })}
          onMediaUpdated={onRefresh}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="email"
            placeholder="Contact email (optional)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
          />
          <input
            type="tel"
            placeholder="Phone / WhatsApp number (optional)"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="LinkedIn URL (e.g. linkedin.com/in/...)"
            value={form.linkedinUrl}
            onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
          />
          <input
            type="text"
            placeholder="Facebook URL (e.g. facebook.com/...)"
            value={form.facebookUrl}
            onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
          />
          <input
            type="text"
            placeholder="Instagram URL (optional)"
            value={form.instagramUrl}
            onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Twitter / X URL (optional)"
            value={form.twitterUrl}
            onChange={(e) => setForm({ ...form, twitterUrl: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
          />
          <input
            type="text"
            placeholder="GitHub URL (optional)"
            value={form.githubUrl}
            onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
          />
        </div>
        <div className="flex items-center justify-between pt-2">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
            />
            Visible on public website
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {editId ? 'Update Member' : 'Add Member'}
          </button>
        </div>
      </form>

      <input
        ref={quickFileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleQuickPhotoSelected}
        className="hidden"
      />

      <div className="space-y-2.5">
        {team.map((m, idx) => (
          <div key={m.id} className="glass-panel rounded-xl px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-slate-800 border border-blue-500/40 overflow-hidden shrink-0 flex items-center justify-center text-xs text-cyan-200">
                {m.photoUrl || getDefaultTeamPhoto(m.name) ? (
                  <img
                    src={m.photoUrl || getDefaultTeamPhoto(m.name)}
                    alt={m.name}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  m.name.slice(0, 2).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{m.name}</p>
                <p className="text-xs text-slate-400 truncate">
                  {m.role} · {m.published ? 'Published' : 'Hidden'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={uploadingMemberId === m.id}
                onClick={() => {
                  quickTargetRef.current = m;
                  quickFileRef.current?.click();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-blue-500/40 bg-blue-500/10 hover:bg-blue-500/20 text-[11px] font-medium text-cyan-200 whitespace-nowrap disabled:opacity-60 cursor-pointer"
                title="Upload profile photo"
              >
                {uploadingMemberId === m.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                {uploadingMemberId === m.id ? `${uploadPct}%` : m.photoUrl ? 'Replace Photo' : 'Upload Photo'}
              </button>
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => handleReorder(idx, -1)}
                className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                title="Move up"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={idx === team.length - 1}
                onClick={() => handleReorder(idx, 1)}
                className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                title="Move down"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const defaults = getDefaultTeamContact(m.name);
                  setEditId(m.id);
                  setForm({
                    name: m.name,
                    role: m.role,
                    responsibilities: m.responsibilities,
                    bio: m.bio,
                    photoUrl: m.photoUrl,
                    email: m.email || defaults.email || '',
                    phone: m.phone || defaults.phone || '',
                    linkedinUrl: m.linkedinUrl || defaults.linkedinUrl || '',
                    facebookUrl: m.facebookUrl || defaults.facebookUrl || '',
                    instagramUrl: m.instagramUrl || defaults.instagramUrl || '',
                    githubUrl: m.githubUrl,
                    twitterUrl: m.twitterUrl,
                    order: m.order,
                    published: m.published,
                  });
                }}
                className="p-1.5 text-slate-400 hover:text-cyan-300 cursor-pointer"
                title="Edit"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteEntityDoc('team', m.id, m.name);
                  await onRefresh();
                  notify('Team member removed.');
                }}
                className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
                title="Remove"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==================== PROJECTS TAB ==================== */
export const ProjectsManagerTab: React.FC<SharedTabProps & { projects: Project[] }> = ({
  projects,
  media,
  onRefresh,
  notify,
}) => {
  const emptyForm = {
    title: '',
    summary: '',
    description: '',
    category: 'Digital Inclusion',
    status: 'in_progress' as ProjectStatus,
    progress: 0,
    imageUrl: '',
    videoUrl: '',
    repoUrl: '',
    featured: true,
    published: true,
  };
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveProject(editId, form);
      setEditId(null);
      setForm(emptyForm);
      await onRefresh();
      notify(editId ? 'Project updated.' : 'Project created.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-panel rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">
            {editId ? 'Edit Project' : 'Create Project'}
          </h2>
          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm(emptyForm);
              }}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Cancel edit
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Project title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <input
            type="text"
            required
            placeholder="Category (e.g. Digital Inclusion)"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          >
            <option value="planning">Planning</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <input
          type="text"
          required
          placeholder="Short summary"
          maxLength={400}
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
        />
        <textarea
          rows={3}
          required
          placeholder="Full project description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MediaPicker
            label="Project Cover Image"
            value={form.imageUrl}
            media={media}
            category="projects"
            onChange={(url) => setForm({ ...form, imageUrl: url })}
            onMediaUpdated={onRefresh}
          />
          <MediaPicker
            label="Project Video (MP4, optional)"
            value={form.videoUrl}
            media={media}
            accept="video"
            category="projects"
            onChange={(url) => setForm({ ...form, videoUrl: url })}
            onMediaUpdated={onRefresh}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <label className="block text-xs text-slate-300 mb-1 tabular-nums">
              Progress: {form.progress}%
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={form.progress}
              onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
          </div>
          <input
            type="url"
            placeholder="Repository or resource URL (optional)"
            value={form.repoUrl}
            onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-5 text-xs text-slate-300">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              Featured on Homepage
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
              />
              Published
            </label>
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
          >
            {editId ? 'Update Project' : 'Save Project'}
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {projects.map((p) => (
          <div key={p.id} className="glass-panel rounded-xl px-4 py-3 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{p.title}</p>
              <p className="text-xs text-slate-400 tabular-nums">
                {p.category} · {p.status.replace('_', ' ')} · {p.progress}% ·{' '}
                {p.published ? 'Published' : 'Draft'}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditId(p.id);
                  setForm({
                    title: p.title,
                    summary: p.summary,
                    description: p.description,
                    category: p.category,
                    status: p.status,
                    progress: p.progress,
                    imageUrl: p.imageUrl,
                    videoUrl: p.videoUrl,
                    repoUrl: p.repoUrl,
                    featured: p.featured,
                    published: p.published,
                  });
                }}
                className="p-1.5 text-slate-400 hover:text-cyan-300 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteEntityDoc('projects', p.id, p.title);
                  await onRefresh();
                  notify('Project deleted.');
                }}
                className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==================== INITIATIVES TAB ==================== */
export const InitiativesManagerTab: React.FC<SharedTabProps & { initiatives: Initiative[] }> = ({
  initiatives,
  media,
  onRefresh,
  notify,
}) => {
  const emptyForm = {
    title: '',
    summary: '',
    description: '',
    focusArea: 'Digital Inclusion and Literacy',
    status: 'active' as InitiativeStatus,
    imageUrl: '',
    order: initiatives.length + 1,
    published: true,
  };
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveInitiative(editId, form);
      setEditId(null);
      setForm({ ...emptyForm, order: initiatives.length + 2 });
      await onRefresh();
      notify(editId ? 'Initiative updated.' : 'Initiative created.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-panel rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">
          {editId ? 'Edit Initiative' : 'Create Initiative'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <input
            type="text"
            required
            placeholder="Focus Area"
            value={form.focusArea}
            onChange={(e) => setForm({ ...form, focusArea: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as InitiativeStatus })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          >
            <option value="active">Active</option>
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <input
          type="text"
          required
          placeholder="Summary"
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
        />
        <textarea
          rows={3}
          required
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
        />
        <MediaPicker
          label="Initiative Image"
          value={form.imageUrl}
          media={media}
          category="initiatives"
          onChange={(url) => setForm({ ...form, imageUrl: url })}
          onMediaUpdated={onRefresh}
        />
        <div className="flex items-center justify-between pt-2">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
            />
            Published
          </label>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
          >
            {editId ? 'Update Initiative' : 'Save Initiative'}
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {initiatives.map((item) => (
          <div key={item.id} className="glass-panel rounded-xl px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-white">{item.title}</p>
              <p className="text-xs text-slate-400">
                {item.focusArea} · {item.status} · {item.published ? 'Published' : 'Draft'}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setEditId(item.id);
                  setForm({
                    title: item.title,
                    summary: item.summary,
                    description: item.description,
                    focusArea: item.focusArea,
                    status: item.status,
                    imageUrl: item.imageUrl,
                    order: item.order,
                    published: item.published,
                  });
                }}
                className="p-1.5 text-slate-400 hover:text-cyan-300 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteEntityDoc('initiatives', item.id, item.title);
                  await onRefresh();
                  notify('Initiative deleted.');
                }}
                className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==================== NEWS TAB ==================== */
export const NewsManagerTab: React.FC<SharedTabProps & { news: NewsArticle[] }> = ({
  news,
  media,
  onRefresh,
  notify,
}) => {
  const emptyForm = {
    title: '',
    excerpt: '',
    content: '',
    category: 'Announcement',
    imageUrl: '',
    authorName: 'Elite Team Editorial',
    publishedDate: new Date().toISOString().slice(0, 10),
    status: 'draft' as NewsStatus,
    published: false,
  };
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveNewsArticle(editId, { ...form, published: form.status === 'published' });
      setEditId(null);
      setForm(emptyForm);
      await onRefresh();
      notify(form.status === 'published' ? 'Article published.' : 'Draft saved.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-panel rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">
            {editId ? 'Edit Article' : 'Write News Article'}
          </h2>
          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm(emptyForm);
              }}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Cancel edit
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Article headline"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
            />
            <input
              type="date"
              required
              value={form.publishedDate}
              onChange={(e) => setForm({ ...form, publishedDate: e.target.value })}
              className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
            />
          </div>
        </div>
        <input
          type="text"
          required
          placeholder="Short excerpt"
          value={form.excerpt}
          onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
        />
        <textarea
          rows={5}
          required
          placeholder="Article body..."
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Author name"
            value={form.authorName}
            onChange={(e) => setForm({ ...form, authorName: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as NewsStatus })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          >
            <option value="draft">Save as Draft</option>
            <option value="published">Publish Live</option>
          </select>
        </div>
        <MediaPicker
          label="Featured Image"
          value={form.imageUrl}
          media={media}
          category="news"
          onChange={(url) => setForm({ ...form, imageUrl: url })}
          onMediaUpdated={onRefresh}
        />
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
          >
            {editId ? 'Update Article' : form.status === 'published' ? 'Publish Article' : 'Save Draft'}
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {news.map((a) => (
          <div key={a.id} className="glass-panel rounded-xl px-4 py-3 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{a.title}</p>
              <p className="text-xs text-slate-400 tabular-nums">
                {a.category} · {a.publishedDate} · {a.status}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditId(a.id);
                  setForm({
                    title: a.title,
                    excerpt: a.excerpt,
                    content: a.content,
                    category: a.category,
                    imageUrl: a.imageUrl,
                    authorName: a.authorName,
                    publishedDate: a.publishedDate,
                    status: a.status,
                    published: a.published,
                  });
                }}
                className="p-1.5 text-slate-400 hover:text-cyan-300 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteEntityDoc('news', a.id, a.title);
                  await onRefresh();
                  notify('Article deleted.');
                }}
                className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==================== EVENTS TAB ==================== */
export const EventsManagerTab: React.FC<SharedTabProps & { events: EventItem[] }> = ({
  events,
  media,
  onRefresh,
  notify,
}) => {
  const emptyForm = {
    title: '',
    summary: '',
    description: '',
    eventDate: new Date().toISOString().slice(0, 10),
    eventTime: '10:00 – 15:00 WAT',
    venue: '',
    posterUrl: '',
    reportText: '',
    status: 'upcoming' as EventStatus,
    published: true,
  };
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveEvent(editId, form);
      setEditId(null);
      setForm(emptyForm);
      await onRefresh();
      notify(editId ? 'Event updated.' : 'Event created.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-panel rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">
          {editId ? 'Edit Event' : 'Create Event'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Event title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <input
            type="date"
            required
            value={form.eventDate}
            onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <input
            type="text"
            placeholder="Time (e.g. 10:00 – 15:00 WAT)"
            value={form.eventTime}
            onChange={(e) => setForm({ ...form, eventTime: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Venue or online link note"
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as EventStatus })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          >
            <option value="upcoming">Upcoming</option>
            <option value="past">Past (Report Published)</option>
            <option value="draft">Draft</option>
          </select>
        </div>
        <input
          type="text"
          required
          placeholder="Short summary"
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
        />
        <textarea
          rows={3}
          required
          placeholder="Event details"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
        />
        <textarea
          rows={3}
          placeholder="Post-event report (optional, for completed outreach)"
          value={form.reportText}
          onChange={(e) => setForm({ ...form, reportText: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
        />
        <MediaPicker
          label="Event Poster / Outreach Photo"
          value={form.posterUrl}
          media={media}
          category="events"
          onChange={(url) => setForm({ ...form, posterUrl: url })}
          onMediaUpdated={onRefresh}
        />
        <div className="flex items-center justify-between pt-2">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
            />
            Published
          </label>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
          >
            {editId ? 'Update Event' : 'Save Event'}
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {events.map((evt) => (
          <div key={evt.id} className="glass-panel rounded-xl px-4 py-3 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{evt.title}</p>
              <p className="text-xs text-slate-400 tabular-nums">
                {evt.eventDate} · {evt.venue} · {evt.status}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditId(evt.id);
                  setForm({
                    title: evt.title,
                    summary: evt.summary,
                    description: evt.description,
                    eventDate: evt.eventDate,
                    eventTime: evt.eventTime,
                    venue: evt.venue,
                    posterUrl: evt.posterUrl,
                    reportText: evt.reportText,
                    status: evt.status,
                    published: evt.published,
                  });
                }}
                className="p-1.5 text-slate-400 hover:text-cyan-300 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteEntityDoc('events', evt.id, evt.title);
                  await onRefresh();
                  notify('Event deleted.');
                }}
                className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==================== IMPACT TAB ==================== */
export const ImpactManagerTab: React.FC<{
  metrics: ImpactMetric[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}> = ({ metrics, onRefresh, notify }) => {
  const emptyForm = {
    label: '',
    value: '',
    unit: '',
    context: '',
    period: '',
    order: metrics.length + 1,
    published: true,
  };
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveImpactMetric(editId, form);
      setEditId(null);
      setForm({ ...emptyForm, order: metrics.length + 2 });
      await onRefresh();
      notify('Impact metric saved.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-panel rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">
          {editId ? 'Edit Impact Metric' : 'Add Verified Impact Metric'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Label (e.g. Rural Schools Visited)"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <input
            type="text"
            required
            placeholder="Value (e.g. 12 or TBD)"
            value={form.value}
            onChange={(e) => setForm({ ...form, value: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <input
            type="text"
            placeholder="Unit (e.g. schools)"
            value={form.unit}
            onChange={(e) => setForm({ ...form, unit: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Context"
            value={form.context}
            onChange={(e) => setForm({ ...form, context: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
          <input
            type="text"
            placeholder="Period (e.g. 2026–2027)"
            value={form.period}
            onChange={(e) => setForm({ ...form, period: e.target.value })}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
          >
            {editId ? 'Update Metric' : 'Add Metric'}
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {metrics.map((m) => (
          <div key={m.id} className="glass-panel rounded-xl px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-white">
                {m.label} — <span className="text-cyan-300 tabular-nums">{m.value}</span> {m.unit}
              </p>
              <p className="text-xs text-slate-400">{m.period}</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setEditId(m.id);
                  setForm({
                    label: m.label,
                    value: m.value,
                    unit: m.unit,
                    context: m.context,
                    period: m.period,
                    order: m.order,
                    published: m.published,
                  });
                }}
                className="p-1.5 text-slate-400 hover:text-cyan-300 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteEntityDoc('impactMetrics', m.id, m.label);
                  await onRefresh();
                  notify('Metric deleted.');
                }}
                className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
