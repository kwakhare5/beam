import { StarLogo } from '@ui/components/brand';
import { Check } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Rests above your taskbar',
    detail: 'Small pill stays out of the way and hides during fullscreen apps.',
    kind: 'pill' as const,
  },
  {
    step: '02',
    title: 'Open from anywhere',
    detail: 'Click the pill or press Alt+Space to check meetings, clips, files, or music.',
    kind: 'shortcut' as const,
  },
  {
    step: '03',
    title: 'Right back to work',
    detail: 'Paste a clip, join a call, or start a timer — then press Esc to tuck it away.',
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
        <kbd className="keycap-press inline-flex h-7 cursor-default items-center rounded-lg border border-site-line bg-site-canvas px-2 font-sans text-[11.5px] font-semibold text-site-ink">
          Alt
        </kbd>
        <span className="text-[11px] font-medium text-site-muted">+</span>
        <kbd className="keycap-press inline-flex h-7 cursor-default items-center rounded-lg border border-site-line bg-site-canvas px-2.5 font-sans text-[11.5px] font-semibold text-site-ink">
          Space
        </kbd>
      </span>
    );
  }
  return (
    <span className="keycap-press inline-flex h-7 cursor-default items-center gap-1.5 rounded-full border border-[#BBF7D0] bg-feature-music-bg px-2.5 text-[11.5px] font-semibold text-[#15803D]">
      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
      <span>Esc to close</span>
    </span>
  );
}

export function HowItWorksStrip() {
  return (
    <section aria-label="How Beam works" className="border-y border-site-line bg-surface">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="grid divide-y divide-site-line md:grid-cols-3 md:divide-x md:divide-y-0">
          {STEPS.map((item) => (
            <div key={item.step} className="flex flex-col justify-between gap-6 py-8 md:px-7 md:py-10 md:first:pl-0 md:last:pr-0">
              <div className="flex items-center justify-between gap-3">
                <span className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-[#CBD5E1]">
                  {item.step}
                </span>
                <StepCue kind={item.kind} />
              </div>
              <div>
                <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-site-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-site-body">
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
