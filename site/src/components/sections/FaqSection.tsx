import { Plus } from 'lucide-react';
import { FAQ_ITEMS, SUPPORT_URL } from '../../content/site';

export function FaqSection() {
  return (
    <section id="faq" className="bg-site-canvas px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-site-muted">
            FAQ
          </p>
          <h2 className="mt-2 text-[30px] font-semibold leading-[1.1] tracking-[-0.035em] text-site-ink sm:text-[36px]">
            Questions before you install.
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-site-muted">
            How Beam stays fast, quiet, and local on Windows 11.
          </p>
          <a
            href={SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex text-[14px] font-semibold text-feature-calendar underline decoration-blue-light underline-offset-4 transition-colors hover:decoration-feature-calendar"
          >
            Ask a question on GitHub
          </a>
        </div>

        <div className="lg:col-span-8">
          <div className="surface-tray rounded-[24px] p-1.5">
            <div className="surface-card divide-y divide-site-line/80 rounded-[18px] px-5 sm:px-7">
              {FAQ_ITEMS.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex min-h-[62px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15.5px] font-semibold text-site-ink transition-colors hover:text-feature-calendar [&::-webkit-details-marker]:hidden">
                    <span>{item.q}</span>
                    <Plus
                      className="h-4 w-4 shrink-0 text-site-muted transition-transform duration-200 group-open:rotate-45 group-open:text-feature-calendar"
                      strokeWidth={1.85}
                    />
                  </summary>
                  <p className="faq-answer pb-5 pr-8 text-[14.5px] leading-relaxed text-site-body">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
