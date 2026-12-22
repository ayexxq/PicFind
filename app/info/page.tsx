import Link from 'next/link';
import { isLiveSearchConfigured } from '@/lib/search';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Info and privacy · PicFind' };

export default function InfoPage() {
  const live = isLiveSearchConfigured();

  return (
    <main id="main" className="mx-auto max-w-2xl px-5 pb-24 pt-10 sm:pt-14">
      <h1 className="text-4xl font-black tracking-tight">Info</h1>

      <section aria-labelledby="mode" className="mt-10">
        <h2 id="mode" className="text-xl font-bold">Search mode</h2>
        <p className="mt-2 leading-relaxed text-muted">
          {live
            ? 'Live search is connected. Matches come from a search provider and may be approximate.'
            : 'Sample results only. No search provider is connected yet, so results are example products labeled as samples. They are not live shopping data.'}
        </p>
      </section>

      <section aria-labelledby="matches" className="mt-10">
        <h2 id="matches" className="text-xl font-bold">About matches</h2>
        <p className="mt-2 leading-relaxed text-muted">
          Matches are approximate. Visual search can confuse similar items, so a result marked “Likely exact match” can
          still differ in color, fit, or version. “Similar style” and “Low confidence” mean the result looks related, not
          that it is the same item. Prices and stock come from the store, and PicFind does not verify live availability.
        </p>
      </section>

      <section id="privacy" aria-labelledby="privacy-title" className="mt-10 scroll-mt-24">
        <h2 id="privacy-title" className="text-xl font-bold">Privacy</h2>
        <div className="mt-2 space-y-3 leading-relaxed text-muted">
          <p>
            When you search, your image is sent to the search step, used to look for matches, and returned with the
            results. PicFind does not save your uploaded image to disk or keep a copy in this app, and you do not need an
            account to use it.
          </p>
          <p>
            Saved items are stored only in this browser, using local storage. They stay on your device until you remove
            them or clear your browser data.
          </p>
          <p>
            If a search provider is connected, that provider handles the image under its own retention rules. Check those
            rules before you run PicFind with real users.
          </p>
          <p>Sample searches do not upload anything.</p>
        </div>
      </section>

      <section id="affiliate" aria-labelledby="affiliate-title" className="mt-10 scroll-mt-24">
        <h2 id="affiliate-title" className="text-xl font-bold">Affiliate disclosure</h2>
        <p className="mt-2 leading-relaxed text-muted">
          PicFind may earn a commission if you buy through some of the links on this site. The commission does not cost
          you extra.
        </p>
      </section>

      <p className="mt-14 text-sm text-muted">
        <Link href="/" className="font-semibold text-accent underline underline-offset-4">
          Back to search
        </Link>
      </p>
    </main>
  );
}
