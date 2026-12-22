import { NextResponse } from 'next/server';
import { runSearch } from '@/lib/search';
import { DEFAULT_MARKET, findMarket } from '@/lib/markets';
import type { Category } from '@/lib/search/types';
import { MAX_DETAILS_LENGTH, MAX_IMAGE_BYTES, hasImageSignature, validateImageMeta } from '@/lib/validate';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CATEGORIES: readonly Category[] = ['clothing', 'shoes', 'bags', 'electronics', 'home', 'beauty', 'other'];
const SAMPLE_IDS: readonly string[] = ['sample-outfit'];
const NO_STORE = { 'Cache-Control': 'no-store' };

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers: NO_STORE });
}

/**
 * Receives an image plus optional details and market. The image is held in memory only for this
 * request and is never written to disk or logged.
 */
export async function POST(request: Request) {
  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > MAX_IMAGE_BYTES + 512 * 1024) {
    return fail('That upload is too large. Choose an image under 8 MB.', 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail('The search request must be sent as a form upload.', 400);
  }

  const categoryValue = String(form.get('category') ?? '');
  if (!CATEGORIES.includes(categoryValue as Category)) {
    return fail('Choose a category from the list.', 400);
  }
  const category = categoryValue as Category;
  const details = String(form.get('details') ?? '').trim().slice(0, MAX_DETAILS_LENGTH);

  const marketValue = String(form.get('market') ?? DEFAULT_MARKET);
  if (!findMarket(marketValue)) {
    return fail('Choose a country and currency from the list.', 400);
  }

  const sampleId = form.get('sampleId');
  if (typeof sampleId === 'string' && sampleId.length > 0) {
    if (!SAMPLE_IDS.includes(sampleId)) {
      return fail('That sample is not available.', 400);
    }
    const result = await runSearch({ image: null, mimeType: null, category, details, sampleId, market: marketValue });
    return NextResponse.json(result, { headers: NO_STORE });
  }

  const file = form.get('image');
  if (!(file instanceof File)) {
    return fail('Choose an image to search.', 400);
  }
  const metaError = validateImageMeta(file.type, file.size);
  if (metaError) {
    return fail(metaError, 400);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!hasImageSignature(bytes, file.type)) {
    return fail('That file does not look like a JPG, PNG, or WebP image.', 400);
  }

  try {
    const result = await runSearch({
      image: bytes,
      mimeType: file.type,
      category,
      details,
      sampleId: null,
      market: marketValue,
    });
    return NextResponse.json(result, { headers: NO_STORE });
  } catch (error) {
    // Log the reason only. Never log the image or the request body.
    console.error('Search provider failed:', error instanceof Error ? error.message : 'unknown error');
    return fail('Search is unavailable right now. Try again in a moment.', 502);
  }
}
