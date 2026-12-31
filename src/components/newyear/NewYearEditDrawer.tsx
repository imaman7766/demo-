import { ChangeEvent, useEffect, useState } from 'react';
import { Check, Copy, ImagePlus, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  createNewYearDefault,
  getAutoNewYearPair,
  syncYearStrings,
} from '../../data/defaultNewYear';
import { buildNewYearShareUrl } from '../../lib/newYearShare';
import { NewYearConfig, NewYearPov } from '../../types/newyear';

interface NewYearEditDrawerProps {
  open: boolean;
  config: NewYearConfig;
  onChange: (next: NewYearConfig) => void;
  onClose: () => void;
  onReset: () => void;
  onPreviewUnlock?: () => void;
}

type DrawerTab = 'details' | 'highlights' | 'tags' | 'letter' | 'share';

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 960;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function NewYearEditDrawer({
  open,
  config,
  onChange,
  onClose,
  onReset,
  onPreviewUnlock,
}: NewYearEditDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>('details');
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState('');
  const [yearDraft, setYearDraft] = useState(config.year);

  useEffect(() => {
    setYearDraft(config.year);
  }, [config.year]);

  if (!open) return null;

  const autoPair = getAutoNewYearPair();

  const switchPov = (pov: NewYearPov) => {
    onChange(createNewYearDefault(pov, config.year));
  };

  const handleYearChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    setYearDraft(digits);
    const num = Number(digits);
    if (digits.length === 4 && num >= 2000 && num <= 2100) {
      onChange(syncYearStrings(config, digits));
    }
  };

  const handleUploadMomentPhoto = async (
    idx: number,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      const nextMoments = config.moments.map((m, i) =>
        i === idx ? { ...m, image: dataUrl } : m
      );
      onChange({ ...config, moments: nextMoments });
    } catch {
      // ignore invalid image
    } finally {
      e.target.value = '';
    }
  };

  const handleCopyShareLink = async () => {
    const { url, skippedCustomPhotos } = buildNewYearShareUrl(config);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setShareNote(
        skippedCustomPhotos
          ? 'Link copied! Custom uploaded photos stay local (default photo used in link).'
          : 'Shareable link copied — send it anywhere!'
      );
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setShareNote('Could not copy automatically. Copy the URL below.');
    }
  };

  const sharePreview = buildNewYearShareUrl(config).url;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Customize New Year template"
    >
      <button
        type="button"
        aria-label="Close editor"
        onClick={onClose}
        className="flex-1 cursor-default"
      />

      <aside className="flex h-full w-full max-w-md flex-col border-l border-[#f2ce7e]/25 bg-[#110d0a] text-[#f8f2e4] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#fce7b2]" aria-hidden="true" />
            <h2 className="font-gala text-base font-medium text-[#fce7b2]">
              Customize New Year
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/75 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-white/10 px-4 py-2.5">
          {(
            [
              { id: 'details', label: 'Details' },
              { id: 'highlights', label: 'Highlights' },
              { id: 'tags', label: 'Words' },
              { id: 'letter', label: 'Letter' },
              { id: 'share', label: 'Share' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[34px] rounded-full px-3 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[#fce7b2] text-[#161108] font-semibold'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="soft-scroll-gold flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {tab === 'details' && (
            <>
              <div>
                <p className="text-xs font-medium text-[#c7b9a1] mb-2">
                  Tone / Audience
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'everyone', label: 'For Everyone' },
                      { id: 'partner', label: 'For Partner' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => switchPov(opt.id)}
                      className={`min-h-[42px] rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        config.pov === opt.id
                          ? 'border-[#fce7b2] bg-[#e5a948]/20 text-[#fce7b2]'
                          : 'border-white/15 bg-white/5 text-white/75 hover:border-white/30'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="ny-year-input" className="text-xs font-medium text-[#c7b9a1]">
                    Celebration Year
                  </label>
                  <button
                    type="button"
                    onClick={() => handleYearChange(autoPair.year)}
                    className="text-[11px] text-[#fce7b2] underline underline-offset-2 cursor-pointer"
                  >
                    Use Auto ({autoPair.year})
                  </button>
                </div>
                <input
                  id="ny-year-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={yearDraft}
                  onChange={(e) => handleYearChange(e.target.value)}
                  onBlur={() => setYearDraft(config.year)}
                  className="w-full min-h-[42px] rounded-xl border border-white/15 bg-white/5 px-3.5 text-sm text-white tabular-nums focus:border-[#fce7b2] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-white/45">
                  Updates countdown, headings, letter, and PNG card automatically (Previous: {config.previousYear}).
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ny-to" className="block text-xs font-medium text-[#c7b9a1] mb-1.5">
                    {config.pov === 'everyone' ? 'Recipient (Optional)' : 'Partner Name'}
                  </label>
                  <input
                    id="ny-to"
                    type="text"
                    value={config.recipientName}
                    onChange={(e) => {
                      const recipientName = e.target.value;
                      const toClean = recipientName.trim();
                      const fromClean = config.senderName.trim();
                      onChange({
                        ...config,
                        recipientName,
                        eyebrow:
                          config.pov === 'partner' && toClean
                            ? `For ${toClean} · Tap sky for fireworks`
                            : config.eyebrow,
                        envelopeLabel:
                          config.pov === 'partner'
                            ? toClean
                              ? `To ${toClean}`
                              : 'For You'
                            : fromClean
                            ? `From ${fromClean}`
                            : 'For You',
                        cardFooter:
                          config.pov === 'partner' && toClean && fromClean
                            ? `For ${toClean} · With love, ${fromClean}`
                            : config.cardFooter,
                      });
                    }}
                    className="w-full min-h-[42px] rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white focus:border-[#fce7b2] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ny-from" className="block text-xs font-medium text-[#c7b9a1] mb-1.5">
                    Your Name (Sender)
                  </label>
                  <input
                    id="ny-from"
                    type="text"
                    value={config.senderName}
                    onChange={(e) => {
                      const senderName = e.target.value;
                      const fromClean = senderName.trim();
                      const toClean = config.recipientName.trim();
                      onChange({
                        ...config,
                        senderName,
                        eyebrow:
                          config.pov === 'everyone'
                            ? fromClean
                              ? `From ${fromClean} · Tap sky for fireworks`
                              : 'A Fresh Start · Tap sky for fireworks'
                            : config.eyebrow,
                        envelopeLabel:
                          config.pov === 'everyone'
                            ? fromClean
                              ? `From ${fromClean}`
                              : 'For You'
                            : config.envelopeLabel,
                        cardFooter:
                          config.pov === 'everyone'
                            ? fromClean
                              ? `Warm wishes from ${fromClean}`
                              : 'Wishing you the brightest year ahead'
                            : toClean && fromClean
                            ? `For ${toClean} · With love, ${fromClean}`
                            : config.cardFooter,
                      });
                    }}
                    className="w-full min-h-[42px] rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white focus:border-[#fce7b2] focus:outline-none"
                  />
                </div>
              </div>
              {config.pov === 'everyone' && (
                <p className="-mt-3 text-[11px] text-[#fce7b2]/75">
                  Your name appears on the opening screen, envelope seal, letter signature, and PNG card so every link feels personally from you.
                </p>
              )}

              <div>
                <label htmlFor="ny-subtitle" className="block text-xs font-medium text-[#c7b9a1] mb-1.5">
                  Opening Line
                </label>
                <textarea
                  id="ny-subtitle"
                  rows={3}
                  value={config.heroSubtitle}
                  onChange={(e) => onChange({ ...config, heroSubtitle: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-[#fce7b2] focus:outline-none resize-none"
                />
              </div>

              <div>
                <label htmlFor="ny-card-footer" className="block text-xs font-medium text-[#c7b9a1] mb-1.5">
                  PNG Card Footer Line
                </label>
                <input
                  id="ny-card-footer"
                  type="text"
                  value={config.cardFooter}
                  onChange={(e) => onChange({ ...config, cardFooter: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-white/15 bg-white/5 px-3.5 text-sm text-white focus:border-[#fce7b2] focus:outline-none"
                />
              </div>
            </>
          )}

          {tab === 'highlights' && (
            <div className="space-y-5">
              {config.moments.map((moment, idx) => (
                <div
                  key={moment.id}
                  className="space-y-2.5 rounded-2xl border border-white/12 bg-white/[0.03] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#fce7b2]">
                      Card {idx + 1}
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-[#fce7b2] underline underline-offset-2 cursor-pointer">
                      <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Upload photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => void handleUploadMomentPhoto(idx, e)}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={moment.title}
                    onChange={(e) => {
                      const next = config.moments.map((m, i) =>
                        i === idx ? { ...m, title: e.target.value } : m
                      );
                      onChange({ ...config, moments: next });
                    }}
                    className="w-full min-h-[38px] rounded-lg border border-white/15 bg-white/5 px-3 text-sm text-white focus:border-[#fce7b2] focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={moment.note}
                    onChange={(e) => {
                      const next = config.moments.map((m, i) =>
                        i === idx ? { ...m, note: e.target.value } : m
                      );
                      onChange({ ...config, moments: next });
                    }}
                    className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-white/90 focus:border-[#fce7b2] focus:outline-none resize-none"
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 'tags' && (
            <div className="space-y-5">
              <div>
                <label htmlFor="ny-letgo" className="block text-xs font-medium text-[#c7b9a1] mb-1.5">
                  Leave Behind Tags (comma separated)
                </label>
                <textarea
                  id="ny-letgo"
                  rows={3}
                  value={config.letGoTags.join(', ')}
                  onChange={(e) => {
                    const tags = e.target.value
                      .split(',')
                      .map((t) => t.trim())
                      .filter(Boolean);
                    onChange({
                      ...config,
                      letGoTags: tags.length > 0 ? tags : config.letGoTags,
                    });
                  }}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-[#fce7b2] focus:outline-none resize-none"
                />
              </div>

              <div>
                <label htmlFor="ny-words" className="block text-xs font-medium text-[#c7b9a1] mb-1.5">
                  Word of the Year Options (comma separated)
                </label>
                <textarea
                  id="ny-words"
                  rows={3}
                  value={config.wordOptions.join(', ')}
                  onChange={(e) => {
                    const words = e.target.value
                      .split(',')
                      .map((w) => w.trim())
                      .filter(Boolean);
                    onChange({
                      ...config,
                      wordOptions: words.length > 0 ? words : config.wordOptions,
                    });
                  }}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-[#fce7b2] focus:outline-none resize-none"
                />
              </div>
            </div>
          )}

          {tab === 'letter' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="ny-sal" className="block text-xs font-medium text-[#c7b9a1] mb-1.5">
                  Salutation
                </label>
                <input
                  id="ny-sal"
                  type="text"
                  value={config.letterSalutation}
                  onChange={(e) => onChange({ ...config, letterSalutation: e.target.value })}
                  className="w-full min-h-[40px] rounded-xl border border-white/15 bg-white/5 px-3.5 text-sm text-white focus:border-[#fce7b2] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ny-body" className="block text-xs font-medium text-[#c7b9a1] mb-1.5">
                  Letter Message
                </label>
                <textarea
                  id="ny-body"
                  rows={8}
                  value={config.letterBody}
                  onChange={(e) => onChange({ ...config, letterBody: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm leading-relaxed text-white focus:border-[#fce7b2] focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ny-signoff" className="block text-xs font-medium text-[#c7b9a1] mb-1.5">
                    Sign-off
                  </label>
                  <input
                    id="ny-signoff"
                    type="text"
                    value={config.letterSignOff}
                    onChange={(e) => onChange({ ...config, letterSignOff: e.target.value })}
                    className="w-full min-h-[40px] rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white focus:border-[#fce7b2] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ny-date" className="block text-xs font-medium text-[#c7b9a1] mb-1.5">
                    Date Label
                  </label>
                  <input
                    id="ny-date"
                    type="text"
                    value={config.letterDateLabel}
                    onChange={(e) => onChange({ ...config, letterDateLabel: e.target.value })}
                    className="w-full min-h-[40px] rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white focus:border-[#fce7b2] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'share' && (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-[#cfc2ab]">
                Copy this evergreen link and send it on WhatsApp or Instagram — whoever opens it will see your exact customized year, names, words, and note.
              </p>

              <button
                type="button"
                onClick={() => void handleCopyShareLink()}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#fce7b2] via-[#e5a948] to-[#c9882b] px-6 text-sm font-semibold text-[#161108] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Shareable Link</span>
                  </>
                )}
              </button>

              {shareNote && (
                <p className="text-xs text-[#fce7b2]">{shareNote}</p>
              )}

              <textarea
                readOnly
                rows={4}
                value={sharePreview}
                aria-label="Shareable link preview"
                className="w-full rounded-xl border border-white/12 bg-black/35 px-3 py-2 text-[11px] text-white/65 focus:outline-none break-all resize-none"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-white/10 px-5 py-3.5">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[38px] items-center gap-1.5 text-xs text-white/60 hover:text-white cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Auto ({autoPair.year})</span>
          </button>

          <div className="flex items-center gap-2">
            {onPreviewUnlock && (
              <button
                type="button"
                onClick={onPreviewUnlock}
                className="min-h-[38px] rounded-full border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-[#e8decb] hover:border-[#f2ce7e]/45 hover:text-[#fce7b2] cursor-pointer whitespace-nowrap"
              >
                Preview
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] rounded-full border border-[#f2ce7e]/40 px-4 text-xs font-medium text-[#fce7b2] hover:bg-[#f2ce7e]/10 cursor-pointer whitespace-nowrap"
            >
              Done
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
