'use client';

import Link from 'next/link';
import { useState } from 'react';
import LoadingView from '@/components/LoadingView';
import ResultsView from '@/components/ResultsView';
import ReviewPanel, { type FindRequest } from '@/components/ReviewPanel';
import UploadZone from '@/components/UploadZone';
import { requestSearch } from '@/lib/client-api';
import type { Category, SearchResult } from '@/lib/search/types';

type Step = 'home' | 'review' | 'loading' | 'results' | 'error';

interface Source {
  file: Blob | null;
  fileName: string;
  previewUrl: string;
  sampleId: string | null;
}

const SAMPLE_ID = 'sample-outfit';
const SAMPLE_URL = '/samples/sample-outfit.svg';

export default function HomePage() {
  const [step, setStep] = useState<Step>('home');
  const [source, setSource] = useState<Source | null>(null);
  const [lastCategory, setLastCategory] = useState<Category>('clothing');
  const [lastDetails, setLastDetails] = useState('');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  function replaceSource(next: Source | null) {
    if (source && source.sampleId === null) {
      URL.revokeObjectURL(source.previewUrl);
    }
    setSource(next);
  }

  function handleFile(file: File) {
    replaceSource({ file, fileName: file.name, previewUrl: URL.createObjectURL(file), sampleId: null });
    setStep('review');
  }

  function handleSample() {
    replaceSource({ file: null, fileName: '', previewUrl: SAMPLE_URL, sampleId: SAMPLE_ID });
    setStep('review');
  }

  function handleStartOver() {
    replaceSource(null);
    setResult(null);
    setErrorMessage('');
    setStep('home');
  }

  async function handleFind(request: FindRequest) {
    if (!source) return;
    setLastCategory(request.category);
    setLastDetails(request.details);
    setStep('loading');
    try {
      const data = await requestSearch({
        file: request.cropped ?? source.file,
        fileName: request.cropped ? 'crop.jpg' : source.fileName,
        sampleId: source.sampleId,
        category: request.category,
        details: request.details,
      });
      setResult(data);
      setStep('results');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Search failed. Try again.');
      setStep('error');
    }
  }

  return (
    <main id="main" className="mx-auto max-w-5xl px-5 pb-24 pt-10 sm:pt-16">
      {step === 'home' && (
        <>
          <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div>
              <h1 className="text-[3.4rem] font-black leading-[0.92] tracking-[-0.045em] sm:text-7xl">
                <span className="block">See it.</span>
                <span className="block text-accent">Find it.</span>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
                Upload a screenshot and find anything you want to buy in it.
              </p>
            </div>
            <UploadZone onFile={handleFile} onSample={handleSample} />
          </div>
          <p className="mt-14 text-sm text-muted">
            <Link href="/info#privacy" className="font-semibold text-ink underline underline-offset-4">
              Privacy note
            </Link>{' '}
            and{' '}
            <Link href="/info#affiliate" className="font-semibold text-ink underline underline-offset-4">
              affiliate disclosure
            </Link>
          </p>
        </>
      )}

      {step === 'review' && source && (
        <section aria-labelledby="review-title" className="space-y-8">
          <h1 id="review-title" className="text-3xl font-black tracking-tight sm:text-4xl">
            Check your image
          </h1>
          <ReviewPanel
            previewUrl={source.previewUrl}
            isSample={source.sampleId !== null}
            initialCategory={lastCategory}
            initialDetails={lastDetails}
            onFile={handleFile}
            onRemove={handleStartOver}
            onFind={handleFind}
          />
        </section>
      )}

      {step === 'loading' && <LoadingView />}

      {step === 'results' && result && source && (
        <ResultsView
          products={result.products}
          mode={result.mode}
          previewUrl={source.previewUrl}
          onSearchAgain={() => setStep('review')}
          onNewImage={handleStartOver}
        />
      )}

      {step === 'error' && (
        <section role="alert" className="max-w-xl space-y-5 rounded-3xl bg-surface p-8 ring-1 ring-line">
          <h1 className="text-2xl font-black tracking-tight">Search did not finish</h1>
          <p className="leading-relaxed text-muted">{errorMessage}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => setStep('review')} className="rounded-xl bg-accent px-5 py-3 font-bold text-white">
              Try again
            </button>
            <button type="button" onClick={handleStartOver} className="rounded-xl px-5 py-3 font-semibold ring-1 ring-ink">
              Use a new image
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
