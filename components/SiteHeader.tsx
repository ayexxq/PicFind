'use client';

import Link from 'next/link';
import { useSavedItems } from '@/lib/savedItems';

export default function SiteHeader() {
  const { items, ready } = useSavedItems();
  const count = ready && items.length > 0 ? ` (${items.length})` : '';

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <Link href="/" className="text-xl font-black tracking-tight">
          PicFind
        </Link>
        <nav aria-label="Main" className="flex items-center gap-6 text-sm font-semibold">
          <Link href="/saved" className="hover:text-accent">
            Saved{count}
          </Link>
          <Link href="/info" className="hover:text-accent">
            Info
          </Link>
        </nav>
      </div>
    </header>
  );
}
