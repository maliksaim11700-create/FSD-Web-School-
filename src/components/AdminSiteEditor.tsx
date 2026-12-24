import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  IMAGE_SLOT_META,
  useSiteSettings,
  type AnimationPreset,
  type AnimationSpeed,
  type SiteImages,
  type SiteSettings,
} from '../lib/SiteSettingsContext';
import { adminRequest, readFileAsDataUrl } from '../lib/teacherApi';
import { SchoolCrest } from './SchoolCrest';
import { PREVIEW_WELCOME_EVENT } from './WelcomeSplash';

async function removeSolidBackgroundToPng(dataUrl: string): Promise<{ dataUrl: string; ok: boolean }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        let w = img.naturalWidth;
        let h = img.naturalHeight;
        if (!w || !h) {
          resolve({ dataUrl, ok: false });
          return;
        }
        const maxWidth = 1400;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl, ok: false });
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        const getIdx = (x: number, y: number) => (y * w + x) * 4;
        // Sample top-left, top-right, and top-center pixels to find background color
        const samples = [
          getIdx(2, 2),
          getIdx(Math.max(0, w - 3), 2),
          getIdx(Math.floor(w / 2), 2),
        ];
        const bgR = Math.round((data[samples[0]] + data[samples[1]] + data[samples[2]]) / 3);
        const bgG = Math.round((data[samples[0] + 1] + data[samples[1] + 1] + data[samples[2] + 1]) / 3);
        const bgB = Math.round((data[samples[0] + 2] + data[samples[1] + 2] + data[samples[2] + 2]) / 3);

        const tolerance = 38;
        const matchesBg = (idx: number) => {
          const a = data[idx + 3];
          if (a < 10) return true;
          const dr = data[idx] - bgR;
          const dg = data[idx + 1] - bgG;
          const db = data[idx + 2] - bgB;
          return dr * dr + dg * dg + db * db <= tolerance * tolerance * 3;
        };

        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const enqueue = (x: number, y: number) => {
          const p = y * w + x;
          if (visited[p]) return;
          visited[p] = 1;
          if (matchesBg(p * 4)) {
            queue[tail++] = p;
          }
        };

        // Seed from top, left, and right outer edges
        for (let x = 0; x < w; x++) enqueue(x, 0);
        for (let y = 0; y < h; y++) {
          enqueue(0, y);
          enqueue(w - 1, y);
        }

        while (head < tail) {
          const p = queue[head++];
          const px = p % w;
          const py = (p - px) / w;
          data[p * 4 + 3] = 0;
          if (px > 0) enqueue(px - 1, py);
          if (px < w - 1) enqueue(px + 1, py);
          if (py > 0) enqueue(px, py - 1);
          if (py < h - 1) enqueue(px, py + 1);
        }

        ctx.putImageData(imageData, 0, 0);
        resolve({ dataUrl: canvas.toDataURL('image/png'), ok: true });
      } catch {
        resolve({ dataUrl, ok: false });
      }
    };
    img.onerror = () => resolve({ dataUrl, ok: false });
    img.src = dataUrl;
  });
}

export function AdminSiteEditor() {
  const { settings, defaults, setSettings } = useSiteSettings();
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [isDirty, setIsDirty] = useState(false);
  const [removeHeroBg, setRemoveHeroBg] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isDirty) {
      setDraft(settings);
    }
  }, [settings, isDirty]);

  const updateField = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    setIsDirty(true);
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const updateImageUrl = (key: keyof SiteImages, value: string) => {
    setIsDirty(true);
    setDraft((prev) => ({
      ...prev,
      images: {
        ...prev.images,
        [key]: value,
      },
    }));
  };

  const handleUpload = async (target: 'logoUrl' | keyof SiteImages, file: File | undefined) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Please upload a PNG, JPG, JPEG, or WEBP image.');
      return;
    }
    if (file.size > 7 * 1024 * 1024) {
      setError('Image file must be under 7 MB.');
      return;
    }
    setError('');
    setFeedback('');
    setUploadingSlot(target);
    try {
      let fileData = await readFileAsDataUrl(file);
      let uploadName = file.name;
      if (target === 'heroStudents' && removeHeroBg) {
        const cleaned = await removeSolidBackgroundToPng(fileData);
        if (cleaned.ok) {
          fileData = cleaned.dataUrl;
          uploadName = file.name.replace(/\.[^.]+$/, '') + '_nobg.png';
        }
      }
      const res = await adminRequest<{ settings: SiteSettings; message: string }>(
        '/admin/site-settings/upload-image',
        {
          method: 'POST',
          body: JSON.stringify({
            target,
            fileName: uploadName,
            fileData,
          }),
        }
      );
      setIsDirty(false);
      setSettings(res.settings);
      setDraft(res.settings);
      setFeedback(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSaveAll = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    setSaving(true);
    try {
      const res = await adminRequest<{ settings: SiteSettings; message: string }>(
        '/admin/site-settings',
        {
          method: 'PUT',
          body: JSON.stringify(draft),
        }
      );
      setIsDirty(false);
      setSettings(res.settings);
      setDraft(res.settings);
      setFeedback(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save website settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetAll = async () => {
    setError('');
    setFeedback('');
    setSaving(true);
    try {
      const res = await adminRequest<{ settings: SiteSettings; message: string }>(
        '/admin/site-settings/reset',
        { method: 'POST' }
      );
      setIsDirty(false);
      setSettings(res.settings);
      setDraft(res.settings);
      setFeedback(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset website settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSaveAll} className="flex flex-col gap-6">
      {/* Top Action Bar */}
      <div className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline font-bold text-xl text-light-primary dark:text-white">
            Website Editor (Logo, Name, All Text, Buttons, Images &amp; Animations)
          </h2>
          <p className="text-xs text-light-on-surface-variant dark:text-slate-400 mt-0.5">
            Any change you save here updates the live website, welcome splash, animations, login pages, and dashboards immediately.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant dark:border-slate-700 text-xs font-semibold text-light-primary dark:text-slate-200 hover:bg-light-surface dark:hover:bg-slate-800"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span>View Live Site</span>
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant dark:border-slate-700 text-xs font-semibold text-light-on-surface-variant dark:text-slate-300 hover:bg-light-surface dark:hover:bg-slate-800 cursor-pointer disabled:opacity-60"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-white text-xs font-semibold hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Website Changes'}</span>
          </button>
        </div>
      </div>

      {isDirty && !feedback && (
        <div
          role="status"
          className="px-4 py-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-800 dark:text-gold-accent"
        >
          You have unsaved changes. Click <strong>Save Website Changes</strong> before logging out so your edits stay live.
        </div>
      )}
      {feedback && (
        <div
          role="status"
          className="px-4 py-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-success flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="px-4 py-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-semibold text-light-error"
        >
          {error}
        </div>
      )}

      {/* Branding & Logo */}
      <section className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-5">
        <h3 className="font-title text-sm font-semibold uppercase tracking-wider text-light-secondary">
          1. School Logo &amp; Name
        </h3>

        <div className="flex flex-wrap items-center gap-4 p-4 rounded-lg border border-dashed border-light-outline-variant dark:border-slate-700 bg-light-surface/60 dark:bg-slate-800/40">
          <div className="w-16 h-16 rounded-lg bg-[#0B2447] flex items-center justify-center shrink-0 overflow-hidden p-1.5">
            {draft.logoUrl ? (
              <img
                src={draft.logoUrl}
                alt="School logo preview"
                className="w-full h-full object-contain rounded bg-white p-0.5"
              />
            ) : (
              <SchoolCrest width={44} height={46} />
            )}
          </div>
          <div className="flex-1 min-w-[200px] flex flex-col gap-1.5">
            <div className="text-xs font-semibold text-light-primary dark:text-white">
              Custom Logo Image (PNG, JPG, WEBP)
            </div>
            <input
              type="text"
              value={draft.logoUrl}
              onChange={(e) => updateField('logoUrl', e.target.value)}
              placeholder="Paste logo URL or use Upload Logo button..."
              className="w-full px-3 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold cursor-pointer hover:opacity-90">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{uploadingSlot === 'logoUrl' ? 'Uploading...' : 'Upload Logo'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(e) => handleUpload('logoUrl', e.target.files?.[0])}
              />
            </label>
            {draft.logoUrl && (
              <button
                type="button"
                onClick={() => updateField('logoUrl', '')}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 text-xs font-semibold cursor-pointer hover:bg-light-surface dark:hover:bg-slate-800"
              >
                Use Crest
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              School Name
            </span>
            <input
              type="text"
              value={draft.schoolName}
              onChange={(e) => updateField('schoolName', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Campus / Subtitle
            </span>
            <input
              type="text"
              value={draft.campusLabel}
              onChange={(e) => updateField('campusLabel', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Crest Letter (1–2 chars)
            </span>
            <input
              type="text"
              maxLength={2}
              value={draft.crestLetter}
              onChange={(e) => updateField('crestLetter', e.target.value.toUpperCase())}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm uppercase"
            />
          </label>
        </div>
      </section>

      {/* Contact Info */}
      <section className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-4">
        <h3 className="font-title text-sm font-semibold uppercase tracking-wider text-light-secondary">
          2. Contact Info &amp; Top Header Bar
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Address
            </span>
            <input
              type="text"
              value={draft.address}
              onChange={(e) => updateField('address', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Phone Number
            </span>
            <input
              type="text"
              value={draft.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Email Address
            </span>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => updateField('email', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Office Hours
            </span>
            <input
              type="text"
              value={draft.officeHours}
              onChange={(e) => updateField('officeHours', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
        </div>
      </section>

      {/* Hero & Footer Copy */}
      <section className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-4">
        <h3 className="font-title text-sm font-semibold uppercase tracking-wider text-light-secondary">
          3. Home Hero Headings, Lines &amp; Buttons
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Hero Top Eyebrow Heading
            </span>
            <input
              type="text"
              value={draft.heroEyebrow}
              onChange={(e) => updateField('heroEyebrow', e.target.value)}
              placeholder="e.g. Admissions Open · 2027–28 Academic Year"
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Hero Supporting Tagline Heading
            </span>
            <input
              type="text"
              value={draft.heroTagline}
              onChange={(e) => updateField('heroTagline', e.target.value)}
              placeholder="e.g. Empowering Young Innovators for a Digital Tomorrow"
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Hero Headline (Line 1)
            </span>
            <input
              type="text"
              value={draft.heroTitleLine1}
              onChange={(e) => updateField('heroTitleLine1', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Hero Headline (Line 2 — Highlight)
            </span>
            <input
              type="text"
              value={draft.heroTitleLine2}
              onChange={(e) => updateField('heroTitleLine2', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
        </div>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
            Hero Subtitle Paragraph
          </span>
          <textarea
            rows={2}
            value={draft.heroSubtitle}
            onChange={(e) => updateField('heroSubtitle', e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
          />
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Header Apply Button
            </span>
            <input
              type="text"
              value={draft.headerApplyButton}
              onChange={(e) => updateField('headerApplyButton', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Hero Primary Button
            </span>
            <input
              type="text"
              value={draft.heroPrimaryButton}
              onChange={(e) => updateField('heroPrimaryButton', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Hero Secondary Button
            </span>
            <input
              type="text"
              value={draft.heroSecondaryButton}
              onChange={(e) => updateField('heroSecondaryButton', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-light-outline-variant/40 dark:border-slate-800">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Footer Description
            </span>
            <textarea
              rows={2}
              value={draft.footerTagline}
              onChange={(e) => updateField('footerTagline', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Copyright Line
            </span>
            <input
              type="text"
              value={draft.copyrightText}
              onChange={(e) => updateField('copyrightText', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
        </div>
      </section>

      {/* Welcome Splash & Site-Wide Animations */}
      <section className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-light-secondary" aria-hidden="true" />
            <h3 className="font-title text-sm font-semibold uppercase tracking-wider text-light-secondary">
              4. Welcome Intro Screen &amp; Site-Wide Animations
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(
                new CustomEvent(PREVIEW_WELCOME_EVENT, {
                  detail: {
                    welcomePrefix: draft.welcomePrefix,
                    welcomeSubtext: draft.welcomeSubtext,
                    welcomeDurationMs: draft.welcomeDurationMs,
                    schoolName: draft.schoolName,
                  },
                })
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-primary text-light-primary dark:text-gold-accent dark:border-gold-accent/60 text-xs font-semibold hover:bg-light-primary hover:text-white cursor-pointer transition-colors"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Preview Welcome Screen</span>
          </button>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-light-primary dark:text-slate-200 cursor-pointer w-fit">
          <input
            type="checkbox"
            checked={draft.welcomeEnabled}
            onChange={(e) => updateField('welcomeEnabled', e.target.checked)}
            className="rounded border-light-outline-variant text-light-primary"
          />
          <span>Show animated Welcome Splash (with Logo &amp; School Name) when website opens</span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Welcome Prefix Text
            </span>
            <input
              type="text"
              value={draft.welcomePrefix}
              onChange={(e) => updateField('welcomePrefix', e.target.value)}
              placeholder="Welcome to"
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Welcome Subtitle Line
            </span>
            <input
              type="text"
              value={draft.welcomeSubtext}
              onChange={(e) => updateField('welcomeSubtext', e.target.value)}
              placeholder="Inspiring Minds · Shaping Futures"
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Splash Duration (ms)
            </span>
            <input
              type="number"
              min={800}
              max={5000}
              step={100}
              value={draft.welcomeDurationMs}
              onChange={(e) => updateField('welcomeDurationMs', Number(e.target.value) || 2200)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm tabular-nums"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-light-outline-variant/40 dark:border-slate-800">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Website Animation Style
            </span>
            <select
              value={draft.animationPreset}
              onChange={(e) => updateField('animationPreset', e.target.value as AnimationPreset)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="fade-up">Fade Up (Smooth &amp; Elegant)</option>
              <option value="slide-left">Slide Left (Modern Editorial)</option>
              <option value="zoom-in">Zoom In (Dynamic Focus)</option>
              <option value="soft-bounce">Soft Bounce (Energetic)</option>
              <option value="none">None (Animations Disabled)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
              Animation Speed
            </span>
            <select
              value={draft.animationSpeed}
              onChange={(e) => updateField('animationSpeed', e.target.value as AnimationSpeed)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="fast">Fast</option>
              <option value="normal">Normal (Recommended)</option>
              <option value="slow">Slow &amp; Cinematic</option>
            </select>
          </label>
        </div>
      </section>

      {/* All Section Headings, Lines & Buttons */}
      <section className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-5">
        <h3 className="font-title text-sm font-semibold uppercase tracking-wider text-light-secondary">
          5. All Section Headings, Descriptions &amp; Buttons
        </h3>

        {/* Home Explore Directory */}
        <div className="flex flex-col gap-3">
          <div className="text-xs font-bold text-light-primary dark:text-white">
            Home Page — Explore Campus Section
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
                Eyebrow Label
              </span>
              <input
                type="text"
                value={draft.exploreEyebrow}
                onChange={(e) => updateField('exploreEyebrow', e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
                Section Title
              </span>
              <input
                type="text"
                value={draft.exploreTitle}
                onChange={(e) => updateField('exploreTitle', e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
              />
            </label>
          </div>
        </div>

        {/* About Section */}
        <div className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant/40 dark:border-slate-800">
          <div className="text-xs font-bold text-light-primary dark:text-white">About Section</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
                Eyebrow Label
              </span>
              <input
                type="text"
                value={draft.aboutEyebrow}
                onChange={(e) => updateField('aboutEyebrow', e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
                Headline Line 1
              </span>
              <input
                type="text"
                value={draft.aboutTitleLine1}
                onChange={(e) => updateField('aboutTitleLine1', e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
                Headline Line 2 (Highlight)
              </span>
              <input
                type="text"
                value={draft.aboutTitleLine2}
                onChange={(e) => updateField('aboutTitleLine2', e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
              About Description
            </span>
            <textarea
              rows={2}
              value={draft.aboutDescription}
              onChange={(e) => updateField('aboutDescription', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
        </div>

        {/* Academics Section */}
        <div className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant/40 dark:border-slate-800">
          <div className="text-xs font-bold text-light-primary dark:text-white">
            Academics / Programs Section
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
                Eyebrow Label
              </span>
              <input
                type="text"
                value={draft.academicsEyebrow}
                onChange={(e) => updateField('academicsEyebrow', e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
                Section Title
              </span>
              <input
                type="text"
                value={draft.academicsTitle}
                onChange={(e) => updateField('academicsTitle', e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
              Section Subtitle
            </span>
            <input
              type="text"
              value={draft.academicsSubtitle}
              onChange={(e) => updateField('academicsSubtitle', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
        </div>

        {/* Admissions Section */}
        <div className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant/40 dark:border-slate-800">
          <div className="text-xs font-bold text-light-primary dark:text-white">
            Admissions Section
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
                Eyebrow Label
              </span>
              <input
                type="text"
                value={draft.admissionsEyebrow}
                onChange={(e) => updateField('admissionsEyebrow', e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
                Section Title
              </span>
              <input
                type="text"
                value={draft.admissionsTitle}
                onChange={(e) => updateField('admissionsTitle', e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
              Section Description
            </span>
            <textarea
              rows={2}
              value={draft.admissionsSubtitle}
              onChange={(e) => updateField('admissionsSubtitle', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
                Primary Button Text
              </span>
              <input
                type="text"
                value={draft.admissionsPrimaryButton}
                onChange={(e) => updateField('admissionsPrimaryButton', e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface-variant dark:text-slate-300">
                Secondary Button Text
              </span>
              <input
                type="text"
                value={draft.admissionsSecondaryButton}
                onChange={(e) => updateField('admissionsSecondaryButton', e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-slate-700 bg-transparent text-sm"
              />
            </label>
          </div>
        </div>
      </section>

      {/* All Website Images */}
      <section className="bg-white dark:bg-slate-900 border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-light-secondary" aria-hidden="true" />
          <h3 className="font-title text-sm font-semibold uppercase tracking-wider text-light-secondary">
            6. All Website Images ({IMAGE_SLOT_META.length} Photos)
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {IMAGE_SLOT_META.map((slot) => {
            const currentUrl = draft.images[slot.key];
            return (
              <div
                key={slot.key}
                className="border border-light-outline-variant/60 dark:border-slate-800 rounded-lg p-3.5 flex flex-col sm:flex-row gap-3.5 bg-light-surface/40 dark:bg-slate-800/30"
              >
                <div
                  className={`w-full sm:w-28 h-24 rounded overflow-hidden shrink-0 border border-light-outline-variant/40 ${
                    slot.key === 'heroStudents' ? 'bg-white dark:bg-slate-900' : 'bg-light-surface-container'
                  }`}
                >
                  <img
                    src={currentUrl}
                    alt={slot.label}
                    className={`w-full h-full ${
                      slot.key === 'heroStudents' ? 'object-contain object-bottom' : 'object-cover'
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div className="text-xs font-semibold text-light-primary dark:text-white">
                    {slot.label}
                  </div>
                  <div className="text-[11px] text-light-on-surface-variant dark:text-slate-400">
                    {slot.whereUsed}
                  </div>
                  <input
                    type="text"
                    value={currentUrl}
                    onChange={(e) => updateImageUrl(slot.key, e.target.value)}
                    placeholder="https://... or upload image"
                    className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px]"
                  />
                  {slot.key === 'heroStudents' && (
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-light-on-surface-variant dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={removeHeroBg}
                        onChange={(e) => setRemoveHeroBg(e.target.checked)}
                        className="rounded border-light-outline-variant text-light-primary"
                      />
                      <span>Remove solid background on upload (borderless cutout)</span>
                    </label>
                  )}
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-primary text-white text-[11px] font-semibold cursor-pointer hover:bg-light-primary-container">
                      <Upload className="w-3 h-3" aria-hidden="true" />
                      <span>
                        {uploadingSlot === slot.key ? 'Uploading...' : 'Upload Photo'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(e) => handleUpload(slot.key, e.target.files?.[0])}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => updateImageUrl(slot.key, defaults.images[slot.key])}
                      className="text-[11px] font-medium text-light-on-surface-variant dark:text-slate-300 hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-light-primary text-white text-sm font-semibold hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{saving ? 'Saving Changes...' : 'Save Website Changes'}</span>
        </button>
      </div>
    </form>
  );
}
