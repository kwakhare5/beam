import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../../content/site';

export function FaqSection() {
  return (
    <section id="faq" className="border-t border-hairline bg-white px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-cobalt">
            03 / Questions
          </div>
          <h2 className="mt-2.5 text-[28px] font-semibold leading-[1.12] tracking-[-0.028em] text-ink sm:text-[34px]">
            Questions. <span className="text-muted">Answered.</span>
          </h2>
          <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
            How Beam works on Windows 11.
          </p>
        </div>

        <div className="lg:col-span-8">
          <div className="divide-y divide-hairline border-t border-hairline">
            {FAQ_ITEMS.map((item) => (
              <details key={item.q} className="group">
                <summary className="group/summary flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 rounded-md py-4 text-[15px] font-semibold text-ink transition-colors duration-150 hover:text-cobalt focus-visible:text-cobalt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt/35 group-open:text-cobalt sm:text-[15.5px] [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <Plus
                    className="h-4 w-4 shrink-0 text-muted transition-all duration-200 group-hover/summary:scale-110 group-hover/summary:text-cobalt group-open:rotate-45 group-open:text-cobalt"
                    strokeWidth={1.75}
                  />
                </summary>
                <p className="pb-5 pr-8 text-[14px] leading-relaxed text-muted sm:text-[14.5px]">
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
