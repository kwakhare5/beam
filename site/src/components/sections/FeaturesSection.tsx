import { CalendarDays, Clipboard, Clock3, Files, Music2 } from 'lucide-react';
import { FEATURE_WALKTHROUGHS } from '../../content/site';

const visuals = [
  { icon: Clock3, chip: 'bg-feature-today-bg text-feature-today', badge: 'bg-feature-today-bg text-feature-today', label: 'Timer', example: '25:00' },
  { icon: CalendarDays, chip: 'bg-feature-calendar-bg text-feature-calendar', badge: 'bg-feature-calendar-bg text-feature-calendar', label: 'Up next', example: 'Project catch-up · 2:30 PM' },
  { icon: Files, chip: 'bg-feature-files-bg text-feature-files', badge: 'bg-feature-files-bg text-feature-files', label: 'Downloads', example: 'Project brief.pdf' },
  { icon: Clipboard, chip: 'bg-feature-clipboard-bg text-feature-clipboard', badge: 'bg-feature-clipboard-bg text-feature-clipboard', label: 'Latest clip', example: 'Meeting notes' },
  { icon: Music2, chip: 'bg-feature-music-bg text-feature-music', badge: 'bg-feature-music-bg text-feature-music', label: 'Playing', example: 'Morning playlist' },
];

export function FeaturesSection() {
  return (
    <section id="features" className="bg-paper px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-[1160px]">
        <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-ink sm:text-[34px]">
          Five tools in one small bar.
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-6">
          {FEATURE_WALKTHROUGHS.map((feature, index) => {
            const visual = visuals[index];
            const Icon = visual.icon;
            return (
              <article
                key={feature.id}
                className={`card-elevated flex flex-col justify-between bg-surface p-5 sm:p-6 ${index < 2 ? 'md:col-span-3' : 'md:col-span-2'}`}
              >
                <div>
                  <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${visual.chip}`}>
                    <Icon aria-hidden="true" className="h-4.5 w-4.5" strokeWidth={1.85} />
                  </span>
                  <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em] text-ink">{feature.title}</h3>
                  <p className="mt-1 text-[14.5px] leading-relaxed text-primary">{feature.summary}</p>
                </div>
                <div className="mt-5 flex items-center justify-between gap-2 rounded-xl bg-paper px-3.5 py-2.5 ring-1 ring-black/[0.04]">
                  <span className="truncate text-[13.5px] font-semibold text-ink timer-digits">{visual.example}</span>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-medium ${visual.badge}`}>
                    {visual.label}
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
