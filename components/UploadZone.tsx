'use client';

import { useRef, useState, type DragEvent } from 'react';
import { validateImageMeta } from '@/lib/validate';

interface Props {
  onFile: (file: File) => void;
  onSample: () => void;
}

function ViewfinderCorners() {
  const base = 'absolute h-9 w-9 border-accent';
  return (
    <>
      <span aria-hidden="true" className={`${base} left-4 top-4 rounded-tl-xl border-l-4 border-t-4`} />
      <span aria-hidden="true" className={`${base} right-4 top-4 rounded-tr-xl border-r-4 border-t-4`} />
      <span aria-hidden="true" className={`${base} bottom-4 left-4 rounded-bl-xl border-b-4 border-l-4`} />
      <span aria-hidden="true" className={`${base} bottom-4 right-4 rounded-br-xl border-b-4 border-r-4`} />
    </>
  );
}

export default function UploadZone({ onFile, onSample }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  function accept(file: File | undefined) {
    if (!file) return;
    const problem = validateImageMeta(file.type, file.size);
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    onFile(file);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    accept(event.dataTransfer.files[0]);
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`relative rounded-3xl px-6 py-14 text-center ring-1 ring-line transition-colors sm:px-10 sm:py-20 ${
          dragging ? 'bg-accent/10' : 'bg-surface'
        }`}
      >
        <ViewfinderCorners />
        <p className="text-2xl font-extrabold tracking-tight">Drop a screenshot here</p>
        <p className="mx-auto mt-2 max-w-xs text-muted">
          JPG, PNG, or WebP up to 8 MB. On your phone, tap below to choose a photo.
        </p>
        <label className="mt-7 inline-flex cursor-pointer items-center rounded-2xl bg-accent px-7 py-4 text-base font-bold text-white focus-within:outline focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-accent">
          Choose an image
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => {
              accept(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={onSample}
        className="w-full rounded-2xl px-6 py-4 font-semibold ring-1 ring-ink transition-colors hover:bg-ink hover:text-paper"
      >
        Try a sample search
      </button>
      <p className="text-center text-sm text-muted">Start with a screenshot. Video-link search is coming later.</p>
    </div>
  );
}
