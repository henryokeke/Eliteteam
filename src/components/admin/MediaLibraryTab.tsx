import React, { useMemo, useRef, useState } from 'react';
import { Copy, Edit3, Loader2, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import {
  deleteMediaAsset,
  saveMediaAssetRecord,
  uploadMediaFile,
} from '../../lib/cms';
import type { MediaAsset, MediaCategory } from '../../lib/types';
import { formatBytes } from '../../lib/validation';

const CATEGORIES: MediaCategory[] = [
  'general',
  'hero',
  'team',
  'projects',
  'initiatives',
  'news',
  'events',
];

interface MediaLibraryTabProps {
  media: MediaAsset[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}

export const MediaLibraryTab: React.FC<MediaLibraryTabProps> = ({
  media,
  onRefresh,
  notify,
}) => {
  const [filterCat, setFilterCat] = useState<'all' | MediaCategory>('all');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<MediaCategory>('general');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<MediaAsset | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  const [replaceTarget, setReplaceTarget] = useState<MediaAsset | null>(null);

  const filtered = useMemo(() => {
    if (filterCat === 'all') return media;
    return media.filter((m) => m.category === filterCat);
  }, [media, filterCat]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    setProgress(0);
    try {
      const uploaded = await uploadMediaFile(file, setProgress);
      await saveMediaAssetRecord(null, {
        title: title.trim() || file.name.replace(/\.[^.]+$/, '').slice(0, 140) || 'Untitled asset',
        description: description.trim().slice(0, 600),
        category,
        ...uploaded,
      });
      setTitle('');
      setDescription('');
      await onRefresh();
      notify('Media file uploaded successfully.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      setError(msg);
      notify(msg, 'error');
    } finally {
      setUploading(false);
      setProgress(0);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleReplace = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replaceTarget) return;
    setUploading(true);
    setProgress(0);
    setError('');
    try {
      const uploaded = await uploadMediaFile(file, setProgress);
      await saveMediaAssetRecord(replaceTarget.id, {
        title: replaceTarget.title,
        description: replaceTarget.description,
        category: replaceTarget.category,
        ...uploaded,
      });
      await onRefresh();
      notify('Media file replaced.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Replace failed.';
      setError(msg);
      notify(msg, 'error');
    } finally {
      setUploading(false);
      setProgress(0);
      setReplaceTarget(null);
      if (replaceRef.current) replaceRef.current.value = '';
    }
  };

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await saveMediaAssetRecord(editing.id, {
        title: editing.title,
        description: editing.description,
        category: editing.category,
        mediaType: editing.mediaType,
        mimeType: editing.mimeType,
        fileName: editing.fileName,
        url: editing.url,
        sizeBytes: editing.sizeBytes,
      });
      setEditing(null);
      await onRefresh();
      notify('Media details updated.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    try {
      await deleteMediaAsset(asset);
      await onRefresh();
      notify('Media asset deleted.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      {/* Upload Card */}
      <div className="glass-panel rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">Upload Images & Videos</h2>
            <p className="text-xs text-slate-400">
              Supports JPG, PNG, WebP (up to 10 MB) and MP4 video (up to 50 MB).
            </p>
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg disabled:opacity-60 cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            {uploading ? `Uploading ${progress}%` : 'Choose File to Upload'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Title (optional, defaults to filename)"
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Description (optional)"
            maxLength={600}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as MediaCategory)}
            className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none capitalize"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>
        </div>

        {uploading && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-cyan-300 tabular-nums">
              <span>Uploading to server storage...</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/40 text-xs text-red-200">
            {error}
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,video/mp4"
          onChange={handleUpload}
          className="hidden"
        />
        <input
          ref={replaceRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,video/mp4"
          onChange={handleReplace}
          className="hidden"
        />
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0b1329] border border-slate-800 w-fit">
        {(['all', ...CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize cursor-pointer ${
              filterCat === cat ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-xl p-10 text-center text-sm text-slate-400">
          No media files uploaded in this category yet. Upload your team portraits and outreach
          photos above.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((asset) => (
            <div key={asset.id} className="glass-panel rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/10] bg-black overflow-hidden">
                {asset.mediaType === 'video' ? (
                  <video src={asset.url} controls className="w-full h-full object-contain" />
                ) : (
                  <img
                    src={asset.url}
                    alt={asset.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="p-4 flex flex-col flex-1 gap-2">
                <div className="text-[11px] text-slate-400 flex items-center gap-2">
                  <span className="capitalize text-cyan-300">{asset.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="uppercase">{asset.mediaType}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatBytes(asset.sizeBytes)}</span>
                </div>
                <h3 className="text-sm font-semibold text-white truncate">{asset.title}</h3>
                {asset.description && (
                  <p className="text-xs text-slate-400 line-clamp-2">{asset.description}</p>
                )}
                <div className="pt-3 mt-auto border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(asset.url);
                      notify('Media URL copied.');
                    }}
                    className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:text-white cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy URL
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReplaceTarget(asset);
                        replaceRef.current?.click();
                      }}
                      title="Replace file"
                      className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(asset)}
                      title="Edit metadata"
                      className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(asset)}
                      title="Delete media"
                      className="p-1.5 text-slate-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSaveMeta}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel bg-[#091125] rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">Edit Media Details</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Title</label>
              <input
                type="text"
                required
                maxLength={160}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Description</label>
              <textarea
                rows={3}
                maxLength={600}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Category</label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value as MediaCategory })
                }
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm capitalize"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
