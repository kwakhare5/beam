import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../../content/site';

export function FaqSection() {
  return (
    <section id="faq" className="border-t border-hairline bg-surface px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto grid max-w-[1160px] grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-ink sm:text-[32px]">
            FAQ
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
            Common questions about Beam.
          </p>
        </div>

        <div className="lg:col-span-8">
          <div className="divide-y divide-hairline border-t border-hairline">
            {FAQ_ITEMS.map((item) => (
              <details key={item.q} className="group">
                <summary className="flex min-h-[54px] cursor-pointer list-none items-center justify-between gap-4 rounded-md py-3.5 text-[15px] font-semibold text-ink transition-colors hover:text-feature-calendar [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <Plus
                    className="h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-45 group-open:text-feature-calendar"
                    strokeWidth={1.75}
                  />
                </summary>
                <p className="pb-4 pr-8 text-[14.5px] leading-relaxed text-primary">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
