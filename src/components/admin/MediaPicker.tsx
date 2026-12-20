import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { saveMediaAssetRecord, uploadMediaFile } from '../../lib/cms';
import type { MediaAsset, MediaCategory } from '../../lib/types';

interface MediaPickerProps {
  label: string;
  value: string;
  media: MediaAsset[];
  accept?: 'image' | 'video' | 'both';
  category?: MediaCategory;
  onChange: (url: string) => void;
  onMediaUpdated: () => Promise<void>;
}

export const MediaPicker: React.FC<MediaPickerProps> = ({
  label,
  value,
  media,
  accept = 'image',
  category = 'general',
  onChange,
  onMediaUpdated,
}) => {
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const filteredMedia = media.filter((m) =>
    accept === 'both' ? true : m.mediaType === accept,
  );

  const acceptMime =
    accept === 'image'
      ? 'image/jpeg,image/png,image/webp'
      : accept === 'video'
        ? 'video/mp4'
        : 'image/jpeg,image/png,image/webp,video/mp4';

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    setProgress(0);
    try {
      const uploaded = await uploadMediaFile(file, setProgress);
      await saveMediaAssetRecord(null, {
        title: file.name.replace(/\.[^.]+$/, '').slice(0, 140) || 'Uploaded media',
        description: '',
        category,
        ...uploaded,
      });
      onChange(uploaded.url);
      await onMediaUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      setProgress(0);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-slate-300">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste URL or upload / select from Media Library"
          className="flex-1 px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs focus:border-cyan-400 focus:outline-none"
        />
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-blue-600/90 hover:bg-blue-500 text-white disabled:opacity-60 whitespace-nowrap cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            {uploading ? `${progress}%` : 'Upload'}
          </button>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-700 text-slate-200 hover:border-cyan-400/60 whitespace-nowrap cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Library
          </button>
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept={acceptMime}
        onChange={handleUpload}
        className="hidden"
      />

      {error && <p className="text-xs text-red-300">{error}</p>}

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="glass-panel bg-[#091125] rounded-xl max-w-3xl w-full max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <h3 className="text-base font-semibold text-white">Select From Media Library</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-4">
              {filteredMedia.length === 0 ? (
                <p className="col-span-full text-sm text-slate-400 text-center py-8">
                  No matching media uploaded yet. Use the Upload button or open Media Library tab.
                </p>
              ) : (
                filteredMedia.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      onChange(asset.url);
                      setOpen(false);
                    }}
                    className="text-left rounded-lg overflow-hidden border border-slate-800 hover:border-cyan-400 bg-[#060c1d] transition-colors cursor-pointer"
                  >
                    <div className="aspect-[16/10] bg-slate-900 overflow-hidden">
                      {asset.mediaType === 'video' ? (
                        <video src={asset.url} className="w-full h-full object-cover" muted />
                      ) : (
                        <img
                          src={asset.url}
                          alt={asset.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="text-xs font-medium text-white truncate">{asset.title}</p>
                      <p className="text-[11px] text-slate-400 capitalize">{asset.category}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
