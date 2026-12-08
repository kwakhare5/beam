import Link from 'next/link';
import { StarLogo } from '../components/brand';
import { SiteFooter, SiteHeader } from '../components/site-chrome';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="content" className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 py-20 sm:px-8">
        <StarLogo size={48} />
        <h1 className="mt-6 text-[clamp(2.2rem,5.6vw,3.9rem)] font-semibold leading-[1]">nothing here.</h1>
        <p className="mt-3 text-[15px] text-muted">Page not found.</p>
        <Link
          href="/"
          prefetch={false}
          className="mt-8 inline-flex w-fit items-center rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black"
        >
          Back to beam
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
