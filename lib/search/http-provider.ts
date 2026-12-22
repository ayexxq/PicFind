import type { MatchType, Product, SearchInput, SearchProvider } from './types';

const MATCH_TYPES: readonly MatchType[] = ['exact', 'similar', 'low'];
const MAX_PRODUCTS = 24;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Accepts only the documented response shape and drops anything malformed.
 * Prices are kept only when the provider sends a number, so none are invented.
 */
function parseProducts(data: unknown): Product[] {
  if (!isRecord(data) || !Array.isArray(data.products)) {
    throw new Error('Search provider returned an unexpected response.');
  }
  const products: Product[] = [];
  for (const raw of data.products) {
    if (!isRecord(raw)) continue;
    const { id, title, store, url, imageUrl, price, currency, matchType } = raw;
    if (typeof id !== 'string' || typeof title !== 'string' || typeof store !== 'string') continue;
    if (!isHttpsUrl(url)) continue;
    products.push({
      id,
      title,
      store,
      url,
      imageUrl: isHttpsUrl(imageUrl) ? imageUrl : null,
      price: typeof price === 'number' && Number.isFinite(price) && price >= 0 ? price : null,
      currency: typeof currency === 'string' && /^[A-Z]{3}$/.test(currency) ? currency : null,
      matchType: MATCH_TYPES.includes(matchType as MatchType) ? (matchType as MatchType) : 'low',
    });
  }
  return products.slice(0, MAX_PRODUCTS);
}

/**
 * Generic adapter for a visual-search provider. It POSTs the image as multipart form data
 * with a Bearer key and expects { products: [...] } (see README). Adapt the body and
 * parsing here when you connect a specific vendor. Runs on the server only.
 */
export function createHttpProvider(url: string, apiKey: string): SearchProvider {
  return {
    name: 'http',
    async search(input: SearchInput): Promise<Product[]> {
      if (!input.image || !input.mimeType) {
        throw new Error('An image is required for a live search.');
      }
      const form = new FormData();
      form.append('image', new Blob([input.image], { type: input.mimeType }), 'item');
      form.append('category', input.category);
      form.append('details', input.details);

      const response = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: form,
        cache: 'no-store',
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) {
        throw new Error(`Search provider returned status ${response.status}.`);
      }
      const data: unknown = await response.json();
      return parseProducts(data);
    },
  };
}
