import { StarLogo } from '@ui/components/brand';
import { Check } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Sits above your taskbar',
    detail: 'A small pill that hides during fullscreen apps and games.',
    kind: 'pill' as const,
  },
  {
    step: '02',
    title: 'Open with Alt+Space',
    detail: 'Click the pill or press Alt+Space over any window.',
    kind: 'shortcut' as const,
  },
  {
    step: '03',
    title: 'Act, then close',
    detail: 'Join a call, paste a clip, or pause a track. Press Esc to close.',
    kind: 'done' as const,
  },
];

function StepCue({ kind }: { kind: 'pill' | 'shortcut' | 'done' }) {
  if (kind === 'pill') {
    return (
      <span className="pill-rest inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-semibold text-white">
        <StarLogo size={13} />
        <span>beam</span>
      </span>
    );
  }
  if (kind === 'shortcut') {
    return (
      <span className="inline-flex items-center gap-1">
        <kbd className="keycap-press inline-flex h-7 cursor-default items-center rounded-lg border border-site-line bg-white px-2 font-mono text-[11px] font-medium text-site-ink">
          Alt
        </kbd>
        <span className="text-[11px] font-medium text-site-muted">+</span>
        <kbd className="keycap-press inline-flex h-7 cursor-default items-center rounded-lg border border-site-line bg-white px-2.5 font-mono text-[11px] font-medium text-site-ink">
          Space
        </kbd>
      </span>
    );
  }
  return (
    <span className="inline-flex h-7 cursor-default items-center gap-1.5 rounded-full border border-[#BBF7D0] bg-feature-music-bg px-2.5 font-mono text-[11px] font-medium text-[#15803D]">
      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
      <span>Esc</span>
    </span>
  );
}

export function HowItWorksStrip() {
  return (
    <section aria-label="How Beam works" className="border-y border-site-line bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 sm:py-12">
        <div className="surface-tray grid gap-1.5 rounded-[24px] p-1.5 md:grid-cols-3">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="surface-card flex flex-col justify-between gap-7 rounded-[18px] p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[12px] font-semibold tabular-nums text-site-muted">
                  {item.step}
                </span>
                <StepCue kind={item.kind} />
              </div>
              <div>
                <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-site-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-site-body">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
