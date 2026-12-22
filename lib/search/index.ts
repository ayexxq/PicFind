import { demoProducts } from './demo';
import { createHttpProvider } from './http-provider';
import { createSerpApiLensProvider } from './serpapi-lens';
import type { SearchInput, SearchProvider, SearchResult } from './types';

/**
 * Picks the live provider from server-side environment variables.
 * SERPAPI_KEY selects Google Lens through SerpApi. The generic pair (SEARCH_PROVIDER_URL and
 * SEARCH_PROVIDER_API_KEY) is used only when SERPAPI_KEY is not set.
 */
function configuredProvider(): SearchProvider | null {
  const serpApiKey = process.env.SERPAPI_KEY;
  if (serpApiKey) return createSerpApiLensProvider(serpApiKey);

  const url = process.env.SEARCH_PROVIDER_URL;
  const apiKey = process.env.SEARCH_PROVIDER_API_KEY;
  if (url && apiKey) return createHttpProvider(url, apiKey);

  return null;
}

export function isLiveSearchConfigured(): boolean {
  return configuredProvider() !== null;
}

/**
 * Sample searches always use demo data. Uploaded images use the live provider when one is set,
 * and fall back to labeled demo data otherwise.
 */
export async function runSearch(input: SearchInput): Promise<SearchResult> {
  const provider = (input.sampleId || !input.image) ? null : configuredProvider();
  if (!provider) {
    return { mode: 'demo', products: demoProducts(input.category) };
  }
  const products = await provider.search(input);
  return { mode: 'live', products };
}
