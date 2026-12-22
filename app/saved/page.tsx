'use client';

import Link from 'next/link';
import ResultCard from '@/components/ResultCard';
import { useSavedItems } from '@/lib/savedItems';

function formatSavedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `Saved ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

export default function SavedPage() {
  const { items, ready, remove } = useSavedItems();

  return (
    <main id="main" className="mx-auto max-w-5xl px-5 pb-24 pt-10 sm:pt-14">
      <h1 className="text-4xl font-black tracking-tight">Saved</h1>
      <p className="mt-3 max-w-prose leading-relaxed text-muted">
        Saved items are kept only in this browser. Prices and availability can change, and PicFind does not check
        whether an item is still in stock. Check the store before you buy.
      </p>

      {ready && items.length === 0 && (
        <div className="mt-10 max-w-xl rounded-3xl bg-surface p-8 ring-1 ring-line">
          <p className="text-lg font-bold">Nothing saved yet</p>
          <p className="mt-2 leading-relaxed text-muted">Save matches from a search and they will appear here.</p>
          <Link href="/" className="mt-6 inline-flex rounded-2xl bg-accent px-6 py-3 font-bold text-white">
            Start a search
          </Link>
        </div>
      )}

      {ready && items.length > 0 && (
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id}>
              <ResultCard
                product={item}
                mode={item.mode}
                saved
                removeMode
                meta={formatSavedDate(item.savedAt)}
                onToggleSave={() => remove(item.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
