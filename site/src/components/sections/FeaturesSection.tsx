import { CalendarDays, Clipboard, Clock3, Files, Music2 } from 'lucide-react';
import { FEATURE_WALKTHROUGHS } from '../../content/site';

const visuals = [
  { icon: Clock3, color: 'bg-[#f8e4d5]', example: '25:00 - Focus time' },
  { icon: CalendarDays, color: 'bg-[#dcecf7]', example: '2:30 PM - Project catch-up' },
  { icon: Files, color: 'bg-[#e7edcf]', example: 'Project brief.pdf - Downloads' },
  { icon: Clipboard, color: 'bg-[#f8e4e5]', example: 'Meeting notes - Copied today' },
  { icon: Music2, color: 'bg-[#e9e2f4]', example: 'Morning playlist - Playing' },
];

export function FeaturesSection() {
  return (
    <section id="features" className="bg-[#fbfbfc] px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold text-[#b43b1d]">A little space for your day</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink sm:text-5xl">The things you reach for, within reach.</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-6">
          {FEATURE_WALKTHROUGHS.map((feature, index) => {
            const visual = visuals[index];
            const Icon = visual.icon;
            return <article key={feature.id} className={`rounded-2xl p-6 sm:p-8 ${visual.color} ${index < 2 ? 'md:col-span-3' : 'md:col-span-2'}`}>
              <Icon aria-hidden="true" className="h-6 w-6 text-ink" />
              <h3 className="mt-8 text-xl font-semibold text-ink">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink">{feature.summary}</p>
              <div className="mt-6 flex min-h-28 items-center gap-4 rounded-xl bg-white/75 p-4 text-sm font-medium text-ink"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm"><Icon aria-hidden="true" className="h-7 w-7" /></span><span><span className="block text-xs font-normal text-muted">Sample</span>{visual.example}</span></div>
            </article>;
          })}
        </div>
      </div>
    </section>
  );
}
