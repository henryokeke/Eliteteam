import React, { useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import {
  deleteEntityDoc,
  saveCustomSection,
  saveSiteAbout,
  saveSiteContact,
  saveSiteHome,
} from '../../lib/cms';
import type {
  CustomSection,
  CustomSectionPage,
  MediaAsset,
  SiteContentAbout,
  SiteContentContact,
  SiteContentHome,
} from '../../lib/types';
import { MediaPicker } from './MediaPicker';

interface ContentManagerTabProps {
  home: SiteContentHome;
  about: SiteContentAbout;
  contact: SiteContentContact;
  customSections: CustomSection[];
  media: MediaAsset[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}

export const ContentManagerTab: React.FC<ContentManagerTabProps> = ({
  home: initialHome,
  about: initialAbout,
  contact: initialContact,
  customSections,
  media,
  onRefresh,
  notify,
}) => {
  const [subTab, setSubTab] = useState<'home' | 'about' | 'contact' | 'sections'>('home');
  const [saving, setSaving] = useState(false);

  const [home, setHome] = useState(initialHome);
  const [about, setAbout] = useState(initialAbout);
  const [contact, setContact] = useState(initialContact);

  const [sectionDraft, setSectionDraft] = useState({
    page: 'home' as CustomSectionPage,
    title: '',
    subtitle: '',
    body: '',
    imageUrl: '',
    order: 1,
    published: true,
  });

  const handleSaveHome = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteHome({
        headline: home.headline,
        subheadline: home.subheadline,
        intro: home.intro,
        missionTitle: home.missionTitle,
        missionText: home.missionText,
        visionTitle: home.visionTitle,
        visionText: home.visionText,
        heroImageUrl: home.heroImageUrl,
        coreValues: home.coreValues.filter((v) => v.trim()).slice(0, 10),
        focusAreas: home.focusAreas.filter((v) => v.trim()).slice(0, 12),
        partners: home.partners.filter((v) => v.trim()).slice(0, 16),
        christmasBannerEnabled: home.christmasBannerEnabled !== false,
        published: home.published,
      });
      await onRefresh();
      notify('Homepage content saved and synced.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save homepage.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteAbout({
        title: about.title,
        subtitle: about.subtitle,
        overview: about.overview,
        story: about.story,
        imageUrl: about.imageUrl,
        principles: about.principles.filter((v) => v.trim()).slice(0, 10),
        published: about.published,
      });
      await onRefresh();
      notify('About Us page updated.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save About Us.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteContact({
        email: contact.email,
        phone: contact.phone,
        location: contact.location,
        officeHours: contact.officeHours,
        socialGithub: contact.socialGithub,
        socialLinkedin: contact.socialLinkedin,
        socialTwitter: contact.socialTwitter,
        socialYoutube: contact.socialYoutube,
        published: contact.published,
      });
      await onRefresh();
      notify('Contact details and social links updated.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save contact info.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddSection = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveCustomSection(null, sectionDraft);
      setSectionDraft({
        page: 'home',
        title: '',
        subtitle: '',
        body: '',
        imageUrl: '',
        order: customSections.length + 1,
        published: true,
      });
      await onRefresh();
      notify('Custom section added.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to add section.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-lg bg-[#0b1329] border border-slate-800">
        {(
          [
            { id: 'home', label: 'Homepage' },
            { id: 'about', label: 'About Us' },
            { id: 'contact', label: 'Contact & Social' },
            { id: 'sections', label: 'Custom Sections' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              subTab === tab.id ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'home' && (
        <form onSubmit={handleSaveHome} className="glass-panel rounded-xl p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Hero Headline</label>
              <input
                type="text"
                required
                maxLength={160}
                value={home.headline}
                onChange={(e) => setHome({ ...home, headline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Hero Subheadline</label>
              <input
                type="text"
                required
                maxLength={400}
                value={home.subheadline}
                onChange={(e) => setHome({ ...home, subheadline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Introduction</label>
            <textarea
              rows={3}
              required
              maxLength={1600}
              value={home.intro}
              onChange={(e) => setHome({ ...home, intro: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
            />
          </div>

          <MediaPicker
            label="Hero Banner Image"
            value={home.heroImageUrl}
            media={media}
            category="hero"
            onChange={(url) => setHome({ ...home, heroImageUrl: url })}
            onMediaUpdated={onRefresh}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Mission Heading</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={home.missionTitle}
                  onChange={(e) => setHome({ ...home, missionTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Mission Statement</label>
                <textarea
                  rows={3}
                  required
                  maxLength={1200}
                  value={home.missionText}
                  onChange={(e) => setHome({ ...home, missionText: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
                />
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Vision Heading</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={home.visionTitle}
                  onChange={(e) => setHome({ ...home, visionTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Vision Statement</label>
                <textarea
                  rows={3}
                  required
                  maxLength={1200}
                  value={home.visionText}
                  onChange={(e) => setHome({ ...home, visionText: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Core Values (one per line, max 10)
              </label>
              <textarea
                rows={5}
                value={home.coreValues.join('\n')}
                onChange={(e) => setHome({ ...home, coreValues: e.target.value.split('\n') })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Focus Areas (one per line, max 12)
              </label>
              <textarea
                rows={5}
                value={home.focusAreas.join('\n')}
                onChange={(e) => setHome({ ...home, focusAreas: e.target.value.split('\n') })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Partners (one per line, max 16)
              </label>
              <textarea
                rows={5}
                value={home.partners.join('\n')}
                onChange={(e) => setHome({ ...home, partners: e.target.value.split('\n') })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={home.published}
                  onChange={(e) => setHome({ ...home, published: e.target.checked })}
                />
                Published on live website
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-rose-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={home.christmasBannerEnabled !== false}
                  onChange={(e) =>
                    setHome({ ...home, christmasBannerEnabled: e.target.checked })
                  }
                />
                Show Merry Christmas spotlight banner
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Homepage
            </button>
          </div>
        </form>
      )}

      {subTab === 'about' && (
        <form onSubmit={handleSaveAbout} className="glass-panel rounded-xl p-6 space-y-5">
          <div>
            <label className="block text-xs text-slate-300 mb-1">Page Title</label>
            <input
              type="text"
              required
              maxLength={160}
              value={about.title}
              onChange={(e) => setAbout({ ...about, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Subtitle</label>
            <input
              type="text"
              required
              maxLength={400}
              value={about.subtitle}
              onChange={(e) => setAbout({ ...about, subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Overview</label>
            <textarea
              rows={4}
              required
              maxLength={3000}
              value={about.overview}
              onChange={(e) => setAbout({ ...about, overview: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Our Story</label>
            <textarea
              rows={4}
              maxLength={3000}
              value={about.story}
              onChange={(e) => setAbout({ ...about, story: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              Guiding Principles (one per line, max 10)
            </label>
            <textarea
              rows={4}
              value={about.principles.join('\n')}
              onChange={(e) => setAbout({ ...about, principles: e.target.value.split('\n') })}
              className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-xs"
            />
          </div>
          <MediaPicker
            label="About Feature Image"
            value={about.imageUrl}
            media={media}
            category="general"
            onChange={(url) => setAbout({ ...about, imageUrl: url })}
            onMediaUpdated={onRefresh}
          />
          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={about.published}
                onChange={(e) => setAbout({ ...about, published: e.target.checked })}
              />
              Published
            </label>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save About Us
            </button>
          </div>
        </form>
      )}

      {subTab === 'contact' && (
        <form onSubmit={handleSaveContact} className="glass-panel rounded-xl p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Public Email</label>
              <input
                type="text"
                maxLength={200}
                value={contact.email}
                onChange={(e) => setContact({ ...contact, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Phone</label>
              <input
                type="text"
                maxLength={60}
                value={contact.phone}
                onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Location</label>
              <input
                type="text"
                maxLength={240}
                value={contact.location}
                onChange={(e) => setContact({ ...contact, location: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Office Hours</label>
              <input
                type="text"
                maxLength={160}
                value={contact.officeHours}
                onChange={(e) => setContact({ ...contact, officeHours: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">GitHub URL</label>
              <input
                type="url"
                maxLength={300}
                value={contact.socialGithub}
                onChange={(e) => setContact({ ...contact, socialGithub: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
                placeholder="https://github.com/..."
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">LinkedIn URL</label>
              <input
                type="url"
                maxLength={300}
                value={contact.socialLinkedin}
                onChange={(e) => setContact({ ...contact, socialLinkedin: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
                placeholder="https://linkedin.com/..."
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">X / Twitter URL</label>
              <input
                type="url"
                maxLength={300}
                value={contact.socialTwitter}
                onChange={(e) => setContact({ ...contact, socialTwitter: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
                placeholder="https://x.com/..."
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">YouTube URL</label>
              <input
                type="url"
                maxLength={300}
                value={contact.socialYoutube}
                onChange={(e) => setContact({ ...contact, socialYoutube: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
                placeholder="https://youtube.com/..."
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Contact Details
            </button>
          </div>
        </form>
      )}

      {subTab === 'sections' && (
        <div className="space-y-6">
          <form onSubmit={handleAddSection} className="glass-panel rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-white">Add Dynamic Page Section</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <select
                value={sectionDraft.page}
                onChange={(e) =>
                  setSectionDraft({ ...sectionDraft, page: e.target.value as CustomSectionPage })
                }
                className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
              >
                <option value="home">Display on: Homepage</option>
                <option value="about">Display on: About Us</option>
                <option value="impact">Display on: Our Impact</option>
              </select>
              <input
                type="text"
                required
                placeholder="Section title"
                maxLength={160}
                value={sectionDraft.title}
                onChange={(e) => setSectionDraft({ ...sectionDraft, title: e.target.value })}
                className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
              />
              <input
                type="text"
                placeholder="Subtitle (optional)"
                maxLength={320}
                value={sectionDraft.subtitle}
                onChange={(e) => setSectionDraft({ ...sectionDraft, subtitle: e.target.value })}
                className="px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
              />
            </div>
            <textarea
              required
              rows={3}
              maxLength={3000}
              placeholder="Section content..."
              value={sectionDraft.body}
              onChange={(e) => setSectionDraft({ ...sectionDraft, body: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-700 text-white text-sm"
            />
            <MediaPicker
              label="Optional Section Image"
              value={sectionDraft.imageUrl}
              media={media}
              onChange={(url) => setSectionDraft({ ...sectionDraft, imageUrl: url })}
              onMediaUpdated={onRefresh}
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Section
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {customSections.length === 0 ? (
              <p className="text-sm text-slate-400">No custom sections added yet.</p>
            ) : (
              customSections.map((sec) => (
                <div
                  key={sec.id}
                  className="glass-panel rounded-xl p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-cyan-300 capitalize mb-1">
                      Page: {sec.page} · {sec.published ? 'Published' : 'Hidden'}
                    </p>
                    <h4 className="text-base font-semibold text-white">{sec.title}</h4>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{sec.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteEntityDoc('customSections', sec.id, sec.title);
                      await onRefresh();
                      notify('Section removed.');
                    }}
                    className="p-2 text-slate-400 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
