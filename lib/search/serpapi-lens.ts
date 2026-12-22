import { findMarket } from '../markets';
import type { MatchType, Product, SearchInput, SearchProvider } from './types';

/**
 * SerpApi Google Lens adapter. Uploads the image to SerpApi's Image API, then asks the Lens
 * engine for visual matches in the chosen country. Runs on the server only.
 */
const BASE_URL = 'https://serpapi.com';
const TIMEOUT_MS = 30_000;
const MAX_PRODUCTS = 24;
const MAX_UPLOAD_BYTES = 500 * 1024;

// Lens does not report how close each match is, so every result is labeled "similar".
const MATCH_TYPE: MatchType = 'similar';

type Json = Record<string, unknown>;

function isRecord(value: unknown): value is Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isHttps(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Handles a price object, a number, or a formatted string. Results come back in the chosen
 * market's currency, so that currency is used when the response doesn't give a valid code.
 */
function parsePrice(raw: unknown, marketCurrency: string): { price: number | null; currency: string | null } {
  if (isRecord(raw)) {
    const value = typeof raw.extracted_value === 'number' ? raw.extracted_value : null;
    if (value === null || value < 0) return { price: null, currency: null };
    const code = typeof raw.currency === 'string' && /^[A-Z]{3}$/.test(raw.currency) ? raw.currency : marketCurrency;
    return { price: value, currency: code };
  }
  if (typeof raw === 'number') {
    return raw >= 0 ? { price: raw, currency: marketCurrency } : { price: null, currency: null };
  }
  if (typeof raw === 'string') {
    const digits = raw.replace(/[^\d.,]/g, '');
    if (!digits) return { price: null, currency: null };
    const lastComma = digits.lastIndexOf(',');
    const lastDot = digits.lastIndexOf('.');
    const normalized =
      lastComma > lastDot ? digits.replace(/\./g, '').replace(',', '.') : digits.replace(/,/g, '');
    const value = Number(normalized);
    if (!Number.isFinite(value) || value < 0) return { price: null, currency: null };
    return { price: value, currency: marketCurrency };
  }
  return { price: null, currency: null };
}

async function uploadImage(image: Uint8Array, mimeType: string, apiKey: string): Promise<string> {
  if (image.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error('This image is too large for the search service. Crop it to one item and try again.');
  }
  const form = new FormData();
  form.append('api_key', apiKey);
  form.append('image', new Blob([image], { type: mimeType }), 'search.jpg');

  const response = await fetch(`${BASE_URL}/image`, {
    method: 'POST',
    body: form,
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok || !isRecord(data) || typeof data.image_id !== 'string') {
    throw new Error(`Image upload to SerpApi failed (status ${response.status}).`);
  }
  return data.image_id;
}

async function fetchLensItems(imageId: string, apiKey: string, country: string): Promise<unknown[]> {
  const params = new URLSearchParams({
    engine: 'google_lens',
    type: 'visual_matches',
    image_id: imageId,
    country,
    api_key: apiKey,
  });
  const response = await fetch(`${BASE_URL}/search.json?${params.toString()}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data: unknown = await response.json().catch(() => null);
  if (!isRecord(data)) {
    throw new Error(`SerpApi returned an unexpected response (status ${response.status}).`);
  }
  if (typeof data.error === 'string') {
    throw new Error(`SerpApi error: ${data.error}`);
  }
  if (!response.ok) {
    throw new Error(`SerpApi returned status ${response.status}.`);
  }
  if (Array.isArray(data.visual_matches)) return data.visual_matches;
  if (Array.isArray(data.products)) return data.products;
  return [];
}

/** Keeps only results with a title and an https link. Missing prices stay null, never invented. */
function toProducts(items: unknown[], marketCurrency: string): Product[] {
  const products: Product[] = [];
  items.forEach((item, index) => {
    if (products.length >= MAX_PRODUCTS || !isRecord(item)) return;
    const { title, link, source, thumbnail, price } = item;
    if (typeof title !== 'string' || !title.trim() || !isHttps(link)) return;
    const parsed = parsePrice(price, marketCurrency);
    const store = typeof source === 'string' && source.trim() ? source.trim() : new URL(link).hostname;
    products.push({
      id: `lens-${index}`,
      title: title.trim(),
      store,
      url: link,
      imageUrl: isHttps(thumbnail) ? thumbnail : null,
      price: parsed.price,
      currency: parsed.currency,
      matchType: MATCH_TYPE,
    });
  });
  return products;
}

export function createSerpApiLensProvider(apiKey: string): SearchProvider {
  return {
    name: 'serpapi-google-lens',
    async search(input: SearchInput): Promise<Product[]> {
      if (!input.image || !input.mimeType) {
        throw new Error('An image is required for a live search.');
      }
      const market = findMarket(input.market);
      if (!market) {
        throw new Error('Unsupported country.');
      }
      const imageId = await uploadImage(input.image, input.mimeType, apiKey);
      const items = await fetchLensItems(imageId, apiKey, market.country);
      return toProducts(items, market.currency);
    },
  };
}
