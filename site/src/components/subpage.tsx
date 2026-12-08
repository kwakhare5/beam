import { SiteFooter, SiteHeader } from './site-chrome';

export function Subpage({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main id="content" className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        {children}
      </main>

      <SiteFooter />
    </div>
  );
}
