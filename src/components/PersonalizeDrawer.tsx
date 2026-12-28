import { ChangeEvent, useEffect, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Upload, X } from 'lucide-react';
import { CAKE_OPTIONS } from '../data/defaultSurprise';
import { buildShareUrl, hasCustomUploadedPhotos } from '../lib/share';
import { CakeFlavorId, SurpriseConfig } from '../types/surprise';

interface PersonalizeDrawerProps {
  open: boolean;
  config: SurpriseConfig;
  onChange: (next: SurpriseConfig) => void;
  onClose: () => void;
  onReset: () => void;
  onPreviewLock: () => void;
}

type DrawerTab = 'details' | 'balloons' | 'memories' | 'letter' | 'share';

const TABS: Array<{ id: DrawerTab; label: string }> = [
  { id: 'details', label: 'Details' },
  { id: 'balloons', label: 'Balloons' },
  { id: 'memories', label: 'Photos' },
  { id: 'letter', label: 'Letter' },
  { id: 'share', label: 'Share' },
];

function resizeImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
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

export function PersonalizeDrawer({
  open,
  config,
  onChange,
  onClose,
  onReset,
  onPreviewLock,
}: PersonalizeDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>('details');
  const [copied, setCopied] = useState(false);
  const [downloadingHtml, setDownloadingHtml] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const updateField = <K extends keyof SurpriseConfig>(
    key: K,
    value: SurpriseConfig[K]
  ) => {
    onChange({ ...config, [key]: value });
  };

  const handlePhotoUpload = async (
    memoryId: string,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file);
      const nextMemories = config.memories.map((mem) =>
        mem.id === memoryId ? { ...mem, kind: 'photo' as const, image: dataUrl } : mem
      );
      updateField('memories', nextMemories);
    } catch {
      // ignore unreadable image file
    }
  };

  const { url: shareUrl, skippedCustomPhotos } = buildShareUrl(config);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const imageToDataUrl = (src: string, maxWidth = 760): Promise<string> =>
    new Promise((resolve) => {
      if (!src) {
        resolve('');
        return;
      }
      if (src.startsWith('data:')) {
        resolve(src);
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(src);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch {
          resolve(src);
        }
      };
      img.onerror = () => resolve('');
      img.src = src;
    });

  const handleDownloadSingleHtml = async () => {
    setDownloadingHtml(true);
    try {
      const res = await fetch('/birthday-surprise.html');
      const templateHtml = await res.text();

      const cakeImageEntries = await Promise.all(
        CAKE_OPTIONS.map(async (c) => [c.id, await imageToDataUrl(c.image, 760)] as const)
      );
      const cakeImages = Object.fromEntries(cakeImageEntries);

      const memoriesWithPhotos = await Promise.all(
        config.memories.map(async (m) => ({
          date: m.date,
          title: m.title,
          image: m.image ? await imageToDataUrl(m.image, 680) : undefined,
          quote: m.quoteText || m.caption,
          caption: m.caption,
        }))
      );

      const embeddedConfig = {
        recipientName: config.recipientName,
        senderName: config.senderName,
        birthdayAge: config.birthdayAge,
        passcode: config.lockEnabled ? config.passcode : '',
        passcodeHint: config.passcodeHint,
        defaultCake: config.defaultCake,
        candleWishTitle: config.candleWishTitle,
        candleWishMessage: config.candleWishMessage,
        cakeImages,
        balloons: config.balloons.map((b) => b.note),
        bonusNote: config.bonusBalloonNote,
        memories: memoriesWithPhotos,
        letterDate: config.letterDateLabel,
        letterSalutation: config.letterSalutation,
        letterBody: config.letterBody,
        letterSignOff: config.letterSignOff,
      };
      const safeJson = JSON.stringify(embeddedConfig).replace(/</g, '\\u003c');
      const injectScript = `<script>window.INITIAL_CONFIG = ${safeJson};</script>\n</head>`;
      const finalHtml = templateHtml.replace('</head>', injectScript);

      const blob = new Blob([finalHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ishq-birthday-${(config.recipientName || 'surprise')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      const a = document.createElement('a');
      a.href = '/birthday-surprise.html';
      a.download = 'ishq-birthday-surprise.html';
      a.click();
    } finally {
      setDownloadingHtml(false);
    }
  };

  const inputClass =
    'mt-1.5 w-full min-h-[42px] rounded-xl border border-white/15 bg-white/8 px-3.5 text-sm text-white placeholder:text-white/35 focus:border-[#ff9eb8] focus:outline-none';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="personalize-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#1b0c20] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h2
              id="personalize-drawer-title"
              className="font-serif text-2xl font-medium text-white"
            >
              Edit This Surprise
            </h2>
            <p className="text-xs text-white/55">
              Saved automatically in your browser
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:bg-white/15 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-white/10 px-5 py-3 overflow-x-auto">
          <div className="inline-flex min-w-full items-center gap-1 rounded-xl bg-white/6 p-1">
            {TABS.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex-1 min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#e84c7c] text-white shadow-sm'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="soft-scroll flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {tab === 'details' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-medium text-white/65">
                    Recipient Name
                  </span>
                  <input
                    type="text"
                    value={config.recipientName}
                    onChange={(e) => updateField('recipientName', e.target.value)}
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-white/65">Your Name</span>
                  <input
                    type="text"
                    value={config.senderName}
                    onChange={(e) => updateField('senderName', e.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-medium text-white/65">
                    Age (Number Candles)
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    placeholder="18"
                    value={config.birthdayAge}
                    onChange={(e) =>
                      updateField(
                        'birthdayAge',
                        e.target.value.replace(/[^0-9]/g, '').slice(0, 3)
                      )
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-white/65">Default Cake</span>
                  <select
                    value={config.defaultCake}
                    onChange={(e) =>
                      updateField('defaultCake', e.target.value as CakeFlavorId)
                    }
                    className={inputClass}
                  >
                    {CAKE_OPTIONS.map((cake) => (
                      <option
                        key={cake.id}
                        value={cake.id}
                        className="bg-[#1b0c20] text-white"
                      >
                        {cake.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-white/65">
                  Wish Heading (After Blowing Candles)
                </span>
                <input
                  type="text"
                  value={config.candleWishTitle}
                  onChange={(e) => updateField('candleWishTitle', e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-white/65">
                  Wish Message
                </span>
                <textarea
                  rows={3}
                  value={config.candleWishMessage}
                  onChange={(e) => updateField('candleWishMessage', e.target.value)}
                  className={`${inputClass} py-3`}
                />
              </label>

              <div className="border-t border-white/10 pt-5 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-white">Secret Code Lock</p>
                    <p className="text-xs text-white/55">
                      Ask for a secret date/code before opening
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={config.lockEnabled}
                    onClick={() => updateField('lockEnabled', !config.lockEnabled)}
                    className={`relative h-7 w-12 rounded-full transition-colors cursor-pointer shrink-0 ${
                      config.lockEnabled ? 'bg-[#e84c7c]' : 'bg-white/20'
                    }`}
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        config.lockEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {config.lockEnabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs font-medium text-white/65">
                        Secret Code
                      </span>
                      <input
                        type="text"
                        value={config.passcode}
                        onChange={(e) => updateField('passcode', e.target.value)}
                        className={`${inputClass} tabular-nums`}
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-medium text-white/65">Hint</span>
                      <input
                        type="text"
                        value={config.passcodeHint}
                        onChange={(e) => updateField('passcodeHint', e.target.value)}
                        className={inputClass}
                      />
                    </label>
                  </div>
                )}
              </div>
            </>
          )}

          {tab === 'balloons' && (
            <div className="space-y-4">
              <p className="text-xs text-white/55">
                Customize the short romantic note revealed when each balloon pops.
              </p>
              {config.balloons.map((b, idx) => (
                <label key={b.id} className="block">
                  <span className="flex items-center gap-2 text-xs font-medium text-white/70">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: b.color }}
                      aria-hidden="true"
                    />
                    Balloon 0{idx + 1}
                  </span>
                  <textarea
                    rows={2}
                    value={b.note}
                    onChange={(e) => {
                      const next = config.balloons.map((item) =>
                        item.id === b.id ? { ...item, note: e.target.value } : item
                      );
                      updateField('balloons', next);
                    }}
                    className={`${inputClass} py-2.5`}
                  />
                </label>
              ))}

              <label className="block border-t border-white/10 pt-4">
                <span className="text-xs font-medium text-white/70">
                  Bonus Line (After All Balloons Pop)
                </span>
                <textarea
                  rows={2}
                  value={config.bonusBalloonNote}
                  onChange={(e) => updateField('bonusBalloonNote', e.target.value)}
                  className={`${inputClass} py-2.5`}
                />
              </label>
            </div>
          )}

          {tab === 'memories' && (
            <div className="space-y-5">
              {config.memories.map((memory, idx) => (
                <div
                  key={memory.id}
                  className="rounded-2xl border border-white/12 bg-white/5 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-white/70">
                      Card 0{idx + 1}
                    </span>
                    <label className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/20 cursor-pointer">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => void handlePhotoUpload(memory.id, e)}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={memory.title}
                      placeholder="Card title"
                      onChange={(e) => {
                        const next = config.memories.map((m) =>
                          m.id === memory.id ? { ...m, title: e.target.value } : m
                        );
                        updateField('memories', next);
                      }}
                      className="min-h-[40px] rounded-xl border border-white/15 bg-white/8 px-3 text-sm text-white focus:border-[#ff9eb8] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={memory.date}
                      placeholder="Date"
                      onChange={(e) => {
                        const next = config.memories.map((m) =>
                          m.id === memory.id ? { ...m, date: e.target.value } : m
                        );
                        updateField('memories', next);
                      }}
                      className="min-h-[40px] rounded-xl border border-white/15 bg-white/8 px-3 text-sm text-white focus:border-[#ff9eb8] focus:outline-none"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={memory.caption}
                    placeholder="Short caption"
                    onChange={(e) => {
                      const next = config.memories.map((m) =>
                        m.id === memory.id ? { ...m, caption: e.target.value } : m
                      );
                      updateField('memories', next);
                    }}
                    className="w-full rounded-xl border border-white/15 bg-white/8 p-3 text-sm text-white focus:border-[#ff9eb8] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 'letter' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-medium text-white/65">Date</span>
                  <input
                    type="text"
                    value={config.letterDateLabel}
                    onChange={(e) => updateField('letterDateLabel', e.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-white/65">Opening Line</span>
                  <input
                    type="text"
                    value={config.letterSalutation}
                    onChange={(e) => updateField('letterSalutation', e.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-white/65">Letter Message</span>
                <textarea
                  rows={10}
                  value={config.letterBody}
                  onChange={(e) => updateField('letterBody', e.target.value)}
                  className={`${inputClass} py-3 leading-relaxed`}
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-white/65">Sign-off</span>
                <input
                  type="text"
                  value={config.letterSignOff}
                  onChange={(e) => updateField('letterSignOff', e.target.value)}
                  className={inputClass}
                />
              </label>
            </>
          )}

          {tab === 'share' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-serif text-2xl text-white">Send on WhatsApp</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/65">
                  Copy this personalized link — it opens straight on Step 1 with all your names, balloon notes, and love letter ready.
                </p>
              </div>

              <div className="rounded-2xl border border-white/12 bg-white/6 p-4">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="w-full min-h-[42px] rounded-xl border border-white/15 bg-black/30 px-3 text-xs text-white/75 focus:outline-none"
                />

                <button
                  type="button"
                  onClick={() => void handleCopyLink()}
                  className="mt-3 flex w-full min-h-[46px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#e84c7c] to-[#c93464] px-5 py-2.5 text-sm font-medium text-white cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy Surprise Link</span>
                    </>
                  )}
                </button>
              </div>

              {(skippedCustomPhotos || hasCustomUploadedPhotos(config)) && (
                <p className="rounded-xl bg-white/6 px-4 py-3 text-xs leading-relaxed text-white/65">
                  Uploaded photos save locally in this browser for previewing; the copied link carries all names, notes, and letter text so it stays fast to open on mobile.
                </p>
              )}

              <div className="border-t border-white/10 pt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => void handleDownloadSingleHtml()}
                  disabled={downloadingHtml}
                  className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#ff9eb8]/40 bg-white/10 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/18 disabled:opacity-60 cursor-pointer"
                >
                  <Download className="h-4 w-4 text-[#ff9eb8]" aria-hidden="true" />
                  <span>
                    {downloadingHtml ? 'Preparing file…' : 'Download Single HTML File'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onPreviewLock}
                  className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/15 bg-white/6 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/12 cursor-pointer"
                >
                  <span>Replay from Step 1</span>
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/10 bg-transparent px-5 py-2.5 text-sm font-medium text-white/60 hover:text-white hover:bg-white/8 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Reset Defaults</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-white/10 px-6 py-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setTab('share')}
            className="text-xs font-medium text-[#ff9eb8] underline underline-offset-4 cursor-pointer"
          >
            Copy link
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-full bg-white px-5 py-2 text-sm font-medium text-[#2a1419] hover:bg-[#ff9eb8] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
