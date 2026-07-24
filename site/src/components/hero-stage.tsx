'use client';

import React, { useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
  Clipboard,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FolderDown,
  FolderOpen,
  GripVertical,
  Layers,
  MapPin,
  Music2,
  Pause,
  Pin,
  Play,
  Search,
  SkipBack,
  SkipForward,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import { StarLogo } from './brand';

type DemoTab = 'calendar' | 'capture' | 'music' | 'shelf' | 'clipboard' | 'downloads';

const TAB_CONFIG: {
  id: DemoTab;
  label: string;
  widthPx: number;
  widthLabel: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'calendar', label: 'Calendar', widthPx: 540, widthLabel: '540px wide', accent: '#286EF9', icon: Calendar },
  { id: 'capture', label: 'Capture', widthPx: 380, widthLabel: '380px compact', accent: '#894EF0', icon: Sparkles },
  { id: 'music', label: 'Spotify', widthPx: 440, widthLabel: '440px medium', accent: '#10A760', icon: Music2 },
  { id: 'shelf', label: 'Shelf', widthPx: 380, widthLabel: '380px compact', accent: '#E5A915', icon: Layers },
  { id: 'clipboard', label: 'Clipboard', widthPx: 440, widthLabel: '440px medium', accent: '#F12B93', icon: Clipboard },
  { id: 'downloads', label: 'Downloads', widthPx: 540, widthLabel: '540px wide', accent: '#FB7C01', icon: FolderDown },
];

const QUEUED_ALERTS = [
  {
    id: 'ttl',
    badge: 'Time to leave',
    color: '#FB7C01',
    title: 'Leave in 12m · Coffee with Dev',
    sub: '18 min drive via MG Rd · 10m buffer',
    cta: 'Directions',
  },
  {
    id: 'meet',
    badge: 'Starting now',
    color: '#286EF9',
    title: 'Product Revamp Sync',
    sub: 'Google Meet · work@gmail.com',
    cta: 'Join Meet',
  },
  {
    id: 'timer',
    badge: 'Timer done',
    color: '#E5A915',
    title: '25m Focus Block Complete',
    sub: 'Queued cleanly behind your meeting',
    cta: 'Reset',
  },
];

function parseSimpleCapture(raw: string) {
  const text = raw.trim();
  if (!text) return { title: 'Type an event or timer...', when: 'Tomorrow · 5:00 PM', kind: 'Event' };
  const timerMatch = text.match(/^(?:timer\s+)?(\d+)\s*(m|min|mins|h|hr)$/i);
  if (timerMatch) {
    return { title: `Focus timer (${timerMatch[1]}${timerMatch[2][0].toLowerCase()})`, when: 'Starts immediately', kind: 'Timer' };
  }
  const timeMatch = text.match(/\b(\d{1,2}(?::\d{2})?\s*(?:am|pm))\b/i);
  const dayMatch = text.match(/\b(today|tomorrow|mon|tue|wed|thu|fri|sat|sun|next\s+\w+)\b/i);
  let title = text;
  if (timeMatch) title = title.replace(timeMatch[0], '');
  if (dayMatch) title = title.replace(dayMatch[0], '');
  title = title.replace(/\s+(at|on)\s*$/i, '').replace(/\s{2,}/g, ' ').trim();
  const dayStr = dayMatch ? dayMatch[0].replace(/^\w/, (c) => c.toUpperCase()) : 'Tomorrow';
  const timeStr = timeMatch ? timeMatch[0].toUpperCase() : '5:00 PM';
  return {
    title: title ? title.replace(/^\w/, (c) => c.toUpperCase()) : 'New event',
    when: `${dayStr} · ${timeStr} · 30m`,
    kind: 'Google Calendar',
  };
}

export function HeroStage() {
  const [activeTab, setActiveTab] = useState<DemoTab>('calendar');
  const [alertIdx, setAlertIdx] = useState(0);
  const [captureInput, setCaptureInput] = useState('call mom tomorrow 5pm');
  const [capturedSaved, setCapturedSaved] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [currentTrack, setCurrentTrack] = useState({
    title: 'Midnight City',
    artist: 'M83 · Spotify Connect',
    progress: 62,
  });
  const [copiedAll, setCopiedAll] = useState(false);
  const [clipQuery, setClipQuery] = useState('');
  const [pinnedClipIds, setPinnedClipIds] = useState<string[]>(['c1']);
  const [pastedId, setPastedId] = useState<string | null>(null);
  const [sentToShelf, setSentToShelf] = useState<string[]>([]);

  const currentCfg = TAB_CONFIG.find((t) => t.id === activeTab)!;
  const activeAlert = QUEUED_ALERTS[alertIdx % QUEUED_ALERTS.length];
  const parsedCapture = useMemo(() => parseSimpleCapture(captureInput), [captureInput]);

  const clipItems = [
    { id: 'c1', text: 'https://meet.google.com/kwa-beam-sync', app: 'Chrome', age: '2m', color: '#286EF9' },
    { id: 'c2', text: 'npx electron-builder --win nsis', app: 'VS Code', age: '14m', color: '#894EF0' },
    { id: 'c3', text: '#E5A915 · #FB7C01 · #286EF9', app: 'Figma', age: '1h', color: '#F12B93' },
  ].filter(
    (item) =>
      !clipQuery.trim() ||
      item.text.toLowerCase().includes(clipQuery.toLowerCase()) ||
      item.app.toLowerCase().includes(clipQuery.toLowerCase())
  );

  const sortedClips = [...clipItems].sort((a, b) => {
    const ap = pinnedClipIds.includes(a.id) ? 0 : 1;
    const bp = pinnedClipIds.includes(b.id) ? 0 : 1;
    return ap - bp;
  });

  const advanceAlert = () => setAlertIdx((i) => (i + 1) % QUEUED_ALERTS.length);

  return (
    <div className="rounded-3xl border border-hairline bg-surface p-3 shadow-[0_24px_64px_-24px_rgba(17,19,24,0.14)] sm:p-4">
      {/* Mode selector bar above stage */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {TAB_CONFIG.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-all ${
                  isActive
                    ? 'bg-ink text-white shadow-sm'
                    : 'bg-paper text-muted hover:bg-hover hover:text-ink'
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: tab.accent }}
                />
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <span className="font-[family-name:var(--font-mono)] text-[11px] font-medium text-muted">
          Dynamic width: <strong className="text-ink">{currentCfg.widthLabel}</strong>
        </span>
      </div>

      {/* Simulated Windows 11 Desktop Canvas */}
      <div className="relative flex min-h-[430px] flex-col justify-end overflow-hidden rounded-2xl border border-app-border bg-[radial-gradient(circle_at_20%_15%,rgba(40,110,249,0.16),transparent_48%),radial-gradient(circle_at_82%_22%,rgba(137,78,240,0.14),transparent_46%),radial-gradient(circle_at_50%_95%,rgba(251,124,1,0.12),transparent_52%),#0B0D12] px-3 pt-5 sm:px-6">
        {/* Subtle floating shortcut chip in top corner */}
        <div className="mb-auto flex items-center justify-between text-[11px] text-[#8E95A5]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-app-border bg-app-panel/80 px-2.5 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
            Interactive Preview · Try clicking actions below
          </span>
          <span className="hidden font-[family-name:var(--font-mono)] sm:inline">
            Alt + Space
          </span>
        </div>

        {/* Adaptive Open Panel anchored above the bottom-center pill */}
        <div className="mx-auto mt-4 flex w-full flex-col items-center">
          <div
            style={{ maxWidth: `${currentCfg.widthPx}px` }}
            className="w-full overflow-hidden rounded-2xl border border-app-border bg-app-panel/95 text-[#F5F5F3] shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all duration-300"
          >
            {/* Unified Top Capture / Command Bar */}
            <div className="flex items-center gap-2 border-b border-app-border px-3.5 py-2.5">
              <Search className="h-3.5 w-3.5 shrink-0 text-[#894EF0]" />
              <input
                type="text"
                value={activeTab === 'clipboard' ? clipQuery : captureInput}
                onChange={(e) => {
                  if (activeTab === 'clipboard') {
                    setClipQuery(e.target.value);
                  } else {
                    setCaptureInput(e.target.value);
                    setCapturedSaved(false);
                  }
                }}
                aria-label="Beam command and capture bar"
                className="w-full bg-transparent font-[family-name:var(--font-mono)] text-[12px] text-[#F5F5F3] placeholder-[#6B7280] focus:outline-none"
                placeholder={
                  activeTab === 'clipboard'
                    ? 'Search clipboard text or source app...'
                    : 'Try "call mom tomorrow 5pm" or "25m"...'
                }
              />
              <span className="shrink-0 rounded border border-app-border bg-app-card px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#9CA3AF]">
                Alt+Space
              </span>
            </div>

            {/* Active Panel Body */}
            <div className="p-3.5">
              {activeTab === 'calendar' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="space-y-2 sm:col-span-7">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                      <span>Today · Dec 17</span>
                      <span className="text-cobalt">2 Google accounts</span>
                    </div>
                    <div className="rounded-xl border border-app-border bg-app-card/85 p-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                            <span className="h-2 w-2 rounded-full bg-cobalt" />
                            Product Revamp Sync
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#9CA3AF]">
                            11:45 AM – 12:15 PM · work@gmail.com
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={advanceAlert}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-cobalt px-2.5 py-1 text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
                        >
                          <Video className="h-3 w-3" />
                          Join
                        </button>
                      </div>
                    </div>
                    <div className="rounded-xl border border-app-border bg-app-card/55 p-2.5">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                            <span className="h-2 w-2 rounded-full bg-orange" />
                            Coffee with Dev
                          </div>
                          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-[#9CA3AF]">
                            <MapPin className="h-3 w-3 text-orange" />
                            Blue Bottle · 18m drive
                          </div>
                        </div>
                        <span className="rounded-md bg-[#FB7C01]/15 px-2 py-0.5 text-[10.5px] font-semibold text-orange">
                          Leave 12m
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Month Grid */}
                  <div className="rounded-xl border border-app-border bg-app-card/50 p-2.5 sm:col-span-5">
                    <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-[#D1D5DB]">
                      <span>December 2026</span>
                      <span className="text-[10px] text-cobalt">Today</span>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center font-[family-name:var(--font-mono)] text-[10px] text-[#6B7280]">
                      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                      {Array.from({ length: 14 }, (_, i) => i + 12).map((day) => (
                        <span
                          key={day}
                          className={`rounded py-0.5 ${
                            day === 17
                              ? 'bg-cobalt font-bold text-white'
                              : 'text-[#D1D5DB]'
                          }`}
                        >
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'capture' && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {['call mom tomorrow 5pm', 'dentist fri 10:30am', '25m'].map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => {
                          setCaptureInput(sample);
                          setCapturedSaved(false);
                        }}
                        className="rounded-full border border-app-border bg-app-card px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10.5px] text-[#D1D5DB] hover:border-violet"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#894EF0]/40 bg-[#894EF0]/10 p-3">
                    <div>
                      <div className="text-[13px] font-semibold text-white">
                        {parsedCapture.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-[#C4B5FD]">
                        <Clock className="h-3 w-3" />
                        <span>{parsedCapture.when}</span>
                        <span>·</span>
                        <span>{parsedCapture.kind}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCapturedSaved(true)}
                      className="rounded-lg bg-violet px-3 py-1.5 text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      {capturedSaved ? 'Saved!' : 'Save'}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'music' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-app-border bg-app-card p-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-emerald to-cobalt text-white">
                        <Music2 className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-[13px] font-semibold">{currentTrack.title}</div>
                        <div className="text-[11px] text-[#9CA3AF]">{currentTrack.artist}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Previous track"
                        className="rounded-lg p-1.5 text-[#D1D5DB] hover:bg-app-panel"
                      >
                        <SkipBack className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPlaying((p) => !p)}
                        aria-label={playing ? 'Pause' : 'Play'}
                        className="rounded-lg bg-emerald p-1.5 text-white"
                      >
                        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        aria-label="Next track"
                        className="rounded-lg p-1.5 text-[#D1D5DB] hover:bg-app-panel"
                      >
                        <SkipForward className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-app-card">
                    <div
                      className="h-full rounded-full bg-emerald transition-all"
                      style={{ width: `${currentTrack.progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-[#9CA3AF]">Quick play via Spotify Connect:</span>
                    <div className="flex gap-1.5">
                      {['Starboy', 'After Hours'].map((song) => (
                        <button
                          key={song}
                          type="button"
                          onClick={() => {
                            setCurrentTrack({ title: song, artist: 'The Weeknd · Spotify Connect', progress: 18 });
                            setPlaying(true);
                          }}
                          className="rounded-md border border-app-border bg-app-card px-2 py-0.5 font-medium text-[#E5E7EB] hover:border-emerald"
                        >
                          ▶ {song}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'shelf' && (
                <div className="space-y-2">
                  {[
                    { name: 'launch-deck.pdf', meta: '2.4 MB · Survives restart', missing: false },
                    { name: 'beam-mark-b.svg', meta: '4 KB · Ready to drag', missing: false },
                    { name: 'old-export.zip', meta: 'Moved on disk', missing: true },
                  ].map((file) => (
                    <div
                      key={file.name}
                      className="flex items-center justify-between rounded-xl border border-app-border bg-app-card/80 px-2.5 py-2"
                    >
                      <div className="flex items-center gap-2">
                        <GripVertical className="h-3.5 w-3.5 text-[#6B7280]" />
                        <div>
                          <div className="text-[12px] font-medium text-[#F5F5F3]">{file.name}</div>
                          <div className="text-[10.5px] text-[#9CA3AF]">{file.meta}</div>
                        </div>
                      </div>
                      {file.missing ? (
                        <span className="rounded bg-[#E5A915]/20 px-1.5 py-0.5 text-[10px] font-semibold text-gold">
                          Missing
                        </span>
                      ) : (
                        <span className="text-[10.5px] text-[#6B7280]">Drag out</span>
                      )}
                    </div>
                  ))}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-[#9CA3AF]">0 MB duplicated on disk</span>
                    <button
                      type="button"
                      onClick={() => setCopiedAll(true)}
                      className="inline-flex items-center gap-1 rounded-lg bg-gold px-3 py-1 text-[11.5px] font-semibold text-[#111318]"
                    >
                      <Copy className="h-3 w-3" />
                      {copiedAll ? 'Copied 2 files (CF_HDROP)!' : 'Copy all in one go'}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'clipboard' && (
                <div className="space-y-1.5">
                  {sortedClips.map((item) => {
                    const isPinned = pinnedClipIds.includes(item.id);
                    const isPasted = pastedId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-app-border bg-app-card/80 px-2.5 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-[family-name:var(--font-mono)] text-[11.5px] text-[#F5F5F3]">
                            {item.text}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 text-[10.5px] text-[#9CA3AF]">
                            <span
                              className="inline-flex items-center gap-1 rounded px-1.5 py-0.2 font-medium text-white"
                              style={{ backgroundColor: `${item.color}33` }}
                            >
                              {item.app}
                            </span>
                            <span>{item.age} ago</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setPinnedClipIds((prev) =>
                                prev.includes(item.id)
                                  ? prev.filter((id) => id !== item.id)
                                  : [...prev, item.id]
                              )
                            }
                            aria-label="Pin entry"
                            className={`rounded-lg p-1.5 transition-colors ${
                              isPinned ? 'bg-[#F12B93]/20 text-pink' : 'text-[#6B7280] hover:text-white'
                            }`}
                          >
                            <Pin className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPastedId(item.id)}
                            className="rounded-lg bg-app-panel px-2 py-1 text-[10.5px] font-semibold text-[#F5F5F3] hover:bg-pink hover:text-white"
                          >
                            {isPasted ? 'Pasted!' : 'Paste'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === 'downloads' && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    { domain: 'github.com', color: '#286EF9', file: 'beam-setup-x64.exe', size: '68 MB' },
                    { domain: 'drive.google.com', color: '#10A760', file: 'q4-roadmap.pdf', size: '4.1 MB' },
                    { domain: 'discord.com', color: '#894EF0', file: 'ui-mockup.png', size: '1.8 MB' },
                    { domain: 'figma.com', color: '#F12B93', file: 'icons-export.zip', size: '920 KB' },
                  ].map((dl) => {
                    const added = sentToShelf.includes(dl.file);
                    return (
                      <div
                        key={dl.file}
                        className="rounded-xl border border-app-border bg-app-card/80 p-2.5"
                      >
                        <div className="flex items-center justify-between text-[10.5px]">
                          <span
                            className="inline-flex items-center gap-1.5 font-semibold"
                            style={{ color: dl.color }}
                          >
                            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: dl.color }} />
                            {dl.domain}
                          </span>
                          <span className="text-[#6B7280]">{dl.size}</span>
                        </div>
                        <div className="mt-1 truncate text-[12px] font-medium text-[#F5F5F3]">
                          {dl.file}
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-[10.5px] text-[#9CA3AF]">
                          <span className="inline-flex items-center gap-0.5 hover:text-white">
                            <ExternalLink className="h-3 w-3" /> Open
                          </span>
                          <span className="inline-flex items-center gap-0.5 hover:text-white">
                            <FolderOpen className="h-3 w-3" /> Reveal
                          </span>
                          <button
                            type="button"
                            onClick={() => setSentToShelf((prev) => [...prev, dl.file])}
                            className="ml-auto font-semibold text-gold hover:underline"
                          >
                            {added ? 'On Shelf ✓' : '+ Shelf'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Floating Bottom-Center Pill (12px above taskbar) */}
          <div className="mb-3 mt-3 flex items-center justify-center">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-app-border bg-app-panel/95 px-3 py-1.5 text-[12px] text-[#F5F5F3] shadow-[0_12px_32px_rgba(0,0,0,0.65)]">
              <StarLogo size={18} variant="b" />
              {activeTab === 'calendar' ? (
                <>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{ backgroundColor: `${activeAlert.color}28`, color: activeAlert.color }}
                  >
                    <Bell className="h-2.5 w-2.5" />
                    {activeAlert.badge}
                  </span>
                  <span className="max-w-[180px] truncate font-medium">{activeAlert.title}</span>
                  <button
                    type="button"
                    onClick={advanceAlert}
                    className="rounded-full bg-cobalt px-2 py-0.5 text-[10.5px] font-semibold text-white"
                  >
                    {activeAlert.cta}
                  </button>
                  <button
                    type="button"
                    onClick={advanceAlert}
                    title="Next queued alert"
                    className="rounded-full p-0.5 text-[#9CA3AF] hover:bg-app-card hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <span className="font-medium">{currentCfg.label}</span>
                  <span className="h-1 w-1 rounded-full bg-[#4B5563]" />
                  <span className="text-[11px] text-[#9CA3AF]">
                    {playing ? `${currentTrack.title} · Playing` : 'Paused'}
                  </span>
                  <span className="rounded-full bg-app-card px-2 py-0.5 text-[10.5px] font-semibold text-gold">
                    2 files
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Simulated Windows 11 Taskbar */}
        <div className="-mx-6 flex h-9 items-center justify-center gap-2.5 border-t border-white/10 bg-[#080A0F]/90 px-4">
          <div className="h-4 w-4 rounded-[3px] bg-cobalt/80" />
          <div className="h-4 w-4 rounded-full bg-[#2A3040]" />
          <div className="h-4 w-4 rounded-[4px] bg-[#2A3040]" />
          <div className="h-4 w-4 rounded-[4px] bg-[#2A3040]" />
          <div className="ml-2 flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-[#9CA3AF]">
            <Check className="h-2.5 w-2.5 text-emerald" />
            <span>12px above Windows 11 taskbar</span>
          </div>
        </div>
      </div>
    </div>
  );
}
