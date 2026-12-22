'use client';

import { useState } from 'react';
import type { MatchType, Product, SearchMode } from '@/lib/search/types';

const MATCH_LABEL: Record<MatchType, string> = {
  exact: 'Likely exact match',
  similar: 'Similar style',
  low: 'Low confidence',
};

const MATCH_STYLE: Record<MatchType, string> = {
  exact: 'bg-accent text-white',
  similar: 'bg-accent/10 text-accent',
  low: 'bg-line text-muted',
};

export function formatPrice(price: number, currency: string | null): string {
  if (!currency) return price.toFixed(2);
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(price);
  } catch {
    return `${price.toFixed(2)} ${currency}`;
  }
}

interface Props {
  product: Product;
  mode: SearchMode;
  saved: boolean;
  /** On the Saved page the button removes the item, so it reads "Remove". */
  removeMode?: boolean;
  meta?: string;
  onToggleSave: () => void;
}

export default function ResultCard({ product, mode, saved, removeMode = false, meta, onToggleSave }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const isSample = mode === 'demo';
  const saveLabel = removeMode ? 'Remove' : saved ? 'Saved' : 'Save';

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-surface ring-1 ring-line">
      <div className="relative aspect-[4/5] bg-line">
        {product.imageUrl && !imageFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={`${product.title} from ${product.store}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">No image available</div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="space-y-2">
          <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${MATCH_STYLE[product.matchType]}`}>
            {MATCH_LABEL[product.matchType]}
          </span>
          <h3 className="text-base font-bold leading-snug">{product.title}</h3>
          <p className="text-sm text-muted">
            {product.store}
            {isSample ? ' (sample)' : ''}
          </p>
          {product.price !== null && (
            <p className="text-sm font-semibold">
              {formatPrice(product.price, product.currency)}
              {isSample && <span className="font-normal text-muted"> sample price</span>}
            </p>
          )}
          {meta && <p className="text-xs text-muted">{meta}</p>}
        </div>

        <div className="mt-auto flex gap-2 pt-2">
          <a
            href={product.url}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="flex flex-1 items-center justify-center rounded-xl bg-ink px-4 py-3 text-center text-sm font-semibold text-paper transition-opacity hover:opacity-90"
          >
            View at store
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <button
            type="button"
            onClick={onToggleSave}
            aria-pressed={removeMode ? undefined : saved}
            aria-label={removeMode ? `Remove ${product.title}` : `${saveLabel} ${product.title}`}
            className={`rounded-xl px-4 py-3 text-sm font-semibold ring-1 transition-colors ${
              saved && !removeMode ? 'bg-accent text-white ring-accent' : 'ring-ink hover:bg-ink hover:text-paper'
            }`}
          >
            {saveLabel}
          </button>
        </div>
      </div>
    </article>
  );
}
