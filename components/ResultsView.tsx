'use client';

import { useMemo, useState } from 'react';
import ResultCard from './ResultCard';
import { useSavedItems } from '@/lib/savedItems';
import type { MatchType, Product, SearchMode } from '@/lib/search/types';

const MATCH_RANK: Record<MatchType, number> = { exact: 0, similar: 1, low: 2 };

function byPrice(a: Product, b: Product): number {
  if (a.price === null && b.price === null) return 0;
  if (a.price === null) return 1;
  if (b.price === null) return -1;
  return a.price - b.price;
}

interface Props {
  products: Product[];
  mode: SearchMode;
  previewUrl: string;
  onSearchAgain: () => void;
  onNewImage: () => void;
}

export default function ResultsView({ products, mode, previewUrl, onSearchAgain, onNewImage }: Props) {
  const { isSaved, save, remove } = useSavedItems();
  const [sort, setSort] = useState<'best' | 'price'>('best');
  const [notice, setNotice] = useState('');

  const hasPrices = products.some((product) => product.price !== null);
  const activeSort = sort === 'price' && hasPrices ? 'price' : 'best';

  const sorted = useMemo(() => {
    const list = [...products];
    return activeSort === 'price'
      ? list.sort(byPrice)
      : list.sort((a, b) => MATCH_RANK[a.matchType] - MATCH_RANK[b.matchType]);
  }, [products, activeSort]);

  function toggleSave(product: Product) {
    if (isSaved(product.id)) {
      remove(product.id);
      setNotice('');
      return;
    }
    const ok = save(product, mode);
    setNotice(ok ? '' : 'Could not save this item. Your browser may be blocking local storage.');
  }

  const count = products.length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="The image you searched" className="h-20 w-16 shrink-0 rounded-xl object-cover ring-1 ring-line" />
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Matches</h1>
            <p className="mt-1 text-sm text-muted">
              {count === 0 ? 'No matches for this image' : `${count} ${count === 1 ? 'result' : 'results'}`}
            </p>
          </div>
        </div>

        {count > 0 && (
          <div className="flex flex-col gap-1">
            <label htmlFor="sort" className="text-sm font-semibold">
              Sort by
            </label>
            <select
              id="sort"
              value={activeSort}
              onChange={(event) => setSort(event.target.value as 'best' | 'price')}
              className="rounded-xl bg-surface px-4 py-2.5 text-sm font-semibold ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="best">Best match</option>
              <option value="price" disabled={!hasPrices}>
                Lowest price
              </option>
            </select>
            {!hasPrices && <p className="text-xs text-muted">Price sorting appears when results include prices.</p>}
          </div>
        )}
      </div>

      {mode === 'demo' && (
        <p role="status" className="rounded-2xl bg-line px-5 py-4 text-sm leading-relaxed">
          <span className="font-bold">Sample results.</span> These example products are not live shopping data. “View at
          store” opens a shopping search for the item.
        </p>
      )}

      {notice && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200">
          {notice}
        </p>
      )}

      {count === 0 ? (
        <div className="rounded-3xl bg-surface p-8 ring-1 ring-line sm:p-10">
          <h2 className="text-xl font-bold">No matches found</h2>
          <p className="mt-2 max-w-prose leading-relaxed text-muted">
            Try a tighter crop around the item, add a detail like color or material, or pick a different category.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={onSearchAgain} className="rounded-xl bg-accent px-5 py-3 font-bold text-white">
              Search again
            </button>
            <button type="button" onClick={onNewImage} className="rounded-xl px-5 py-3 font-semibold ring-1 ring-ink">
              Use a new image
            </button>
          </div>
        </div>
      ) : (
        <>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((product) => (
              <li key={product.id}>
                <ResultCard
                  product={product}
                  mode={mode}
                  saved={isSaved(product.id)}
                  onToggleSave={() => toggleSave(product)}
                />
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3 border-t border-line pt-8">
            <button type="button" onClick={onSearchAgain} className="rounded-xl bg-ink px-5 py-3 font-bold text-paper">
              Search again
            </button>
            <button type="button" onClick={onNewImage} className="rounded-xl px-5 py-3 font-semibold ring-1 ring-ink">
              Use a new image
            </button>
          </div>
        </>
      )}
    </div>
  );
}
