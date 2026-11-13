import { CalendarDays, Clipboard, Clock3, Files, Music2 } from 'lucide-react';
import { FEATURE_WALKTHROUGHS } from '../../content/site';

const visuals = [
  { icon: Clock3, tint: 'bg-surface', label: 'Focus timer', example: '25:00', meta: 'Survives sleep & restart' },
  { icon: CalendarDays, tint: 'bg-gradient-to-br from-[#F3F8FC] to-surface', label: 'Up next', example: 'Project catch-up · 2:30 PM', meta: 'One-click Join' },
  { icon: Files, tint: 'bg-surface', label: 'Downloads', example: 'Project brief.pdf', meta: 'Shelf references only' },
  { icon: Clipboard, tint: 'bg-surface', label: 'Latest clip', example: 'Meeting notes', meta: 'Paste or Copy' },
  { icon: Music2, tint: 'bg-surface', label: 'Now playing', example: 'Morning playlist', meta: 'Windows & Spotify' },
];

export function FeaturesSection() {
  return (
    <section id="features" className="bg-paper px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1200px]">
        <p className="text-[13px] font-medium text-muted">A calm space for your day</p>
        <h2 className="mt-2.5 max-w-2xl text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-ink">
          The things you reach for, always one shortcut away.
        </h2>
        <div className="mt-12 grid gap-4 md:grid-cols-6">
          {FEATURE_WALKTHROUGHS.map((feature, index) => {
            const visual = visuals[index];
            const Icon = visual.icon;
            return (
              <article
                key={feature.id}
                className={`card-elevated flex flex-col justify-between p-6 sm:p-7 ${visual.tint} ${index < 2 ? 'md:col-span-3' : 'md:col-span-2'}`}
              >
                <div>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-paper text-ink ring-1 ring-black/[0.05]">
                    <Icon aria-hidden="true" className="h-4.5 w-4.5" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-6 text-[18px] font-semibold tracking-[-0.02em] text-ink">{feature.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-primary">{feature.summary}</p>
                </div>
                <div className="mt-6 flex items-center justify-between gap-3 rounded-xl bg-paper px-3.5 py-3 ring-1 ring-black/[0.04]">
                  <div className="min-w-0">
                    <span className="block text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted">{visual.label}</span>
                    <span className="mt-0.5 block truncate text-[13.5px] font-semibold text-ink timer-digits">{visual.example}</span>
                  </div>
                  <span className="shrink-0 rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-muted ring-1 ring-black/[0.05]">
                    {visual.meta}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
