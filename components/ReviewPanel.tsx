'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import CropEditor, { cropImage, type CropRect } from './CropEditor';
import { DEFAULT_MARKET, MARKETS, loadMarket, saveMarket } from '@/lib/markets';
import { MAX_DETAILS_LENGTH, validateImageMeta } from '@/lib/validate';
import type { Category } from '@/lib/search/types';

export interface FindRequest {
  category: Category;
  details: string;
  cropped: Blob | null;
}

const CATEGORY_OPTIONS: { value: Category; label: string }[] = [
  { value: 'clothing', label: 'Clothing' },
  { value: 'shoes', label: 'Shoes' },
  { value: 'bags', label: 'Bags' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'home', label: 'Home' },
  { value: 'beauty', label: 'Beauty' },
  { value: 'other', label: 'Other' },
];

interface Props {
  previewUrl: string;
  isSample: boolean;
  initialCategory: Category;
  initialDetails: string;
  onFile: (file: File) => void;
  onRemove: () => void;
  onFind: (request: FindRequest) => void;
}

export default function ReviewPanel({
  previewUrl,
  isSample,
  initialCategory,
  initialDetails,
  onFile,
  onRemove,
  onFind,
}: Props) {
  const [crop, setCrop] = useState<CropRect | null>(null);
  const [category, setCategory] = useState<Category>(initialCategory);
  const [details, setDetails] = useState(initialDetails);
  const [market, setMarket] = useState(DEFAULT_MARKET);
  const [error, setError] = useState('');
  const [cropping, setCropping] = useState(false);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  // Load the saved market after mount, so server and browser render the same first frame.
  useEffect(() => {
    setMarket(loadMarket());
  }, []);

  function chooseMarket(country: string) {
    setMarket(country);
    saveMarket(country);
  }

  function handleReplace(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const problem = validateImageMeta(file.type, file.size);
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setCrop(null);
    onFile(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    let cropped: Blob | null = null;
    if (crop && !isSample) {
      setCropping(true);
      try {
        cropped = await cropImage(previewUrl, crop);
      } catch {
        setCropping(false);
        setError('Could not crop this image. Reset the crop or try another image.');
        return;
      }
      setCropping(false);
    }
    onFind({ category, details: details.trim(), cropped });
  }

  const buttonLabel = cropping ? 'Preparing image…' : 'Find this item';

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start">
      <section aria-label="Image preview" className="space-y-4">
        <div className="rounded-3xl bg-surface p-3 ring-1 ring-line">
          {isSample ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Sample outfit illustration" className="mx-auto max-h-[70vh] w-auto rounded-2xl" />
          ) : (
            <CropEditor src={previewUrl} rect={crop} onChange={setCrop} />
          )}
        </div>
        <p className="text-sm leading-relaxed text-muted">
          {isSample
            ? 'Sample images cannot be cropped. Replace it with your own screenshot to crop around one item.'
            : 'Drag across the photo to crop around one item. Skip this step to search the whole image.'}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => replaceInputRef.current?.click()}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold ring-1 ring-ink hover:bg-ink hover:text-paper"
          >
            Replace image
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold ring-1 ring-line hover:ring-ink"
          >
            Remove image
          </button>
          {crop && !isSample && (
            <button
              type="button"
              onClick={() => setCrop(null)}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold ring-1 ring-line hover:ring-ink"
            >
              Reset crop
            </button>
          )}
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleReplace}
          />
        </div>
      </section>

      <form onSubmit={handleSubmit} className="space-y-7">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Country and currency</span>
          <select
            value={market}
            onChange={(event) => chooseMarket(event.target.value)}
            className="w-full rounded-xl bg-surface px-4 py-3.5 text-base text-ink ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {MARKETS.map((option) => (
              <option key={option.country} value={option.country}>
                {option.label}
              </option>
            ))}
          </select>
          <span className="mt-2 block text-xs text-muted">Prices and stores come from this country.</span>
        </label>

        <fieldset>
          <legend className="mb-3 text-sm font-semibold">What is it?</legend>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_OPTIONS.map((option) => {
              const selected = category === option.value;
              return (
                <label
                  key={option.value}
                  className={`cursor-pointer rounded-xl px-4 py-3 text-center text-sm font-semibold ring-1 transition-colors focus-within:ring-2 focus-within:ring-accent ${
                    selected ? 'bg-ink text-paper ring-ink' : 'bg-surface ring-line hover:ring-ink'
                  }`}
                >
                  <input
                    type="radio"
                    name="category"
                    value={option.value}
                    checked={selected}
                    onChange={() => setCategory(option.value)}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              );
            })}
          </div>
        </fieldset>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Any details?</span>
          <input
            type="text"
            value={details}
            maxLength={MAX_DETAILS_LENGTH}
            onChange={(event) => setDetails(event.target.value)}
            placeholder="e.g. red leather jacket"
            className="w-full rounded-xl bg-surface px-4 py-3.5 text-base text-ink ring-1 ring-line placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={cropping}
          className="w-full rounded-2xl bg-accent px-6 py-4 text-base font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {buttonLabel}
        </button>
      </form>
    </div>
  );
}
