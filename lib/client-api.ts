import { loadMarket } from './markets';
import { prepareForSearch } from './prepare-image';
import type { Category, SearchResult } from './search/types';

export interface SearchArgs {
  file: Blob | null;
  fileName: string;
  sampleId: string | null;
  category: Category;
  details: string;
}

function errorMessageFrom(data: unknown): string | null {
  if (typeof data === 'object' && data !== null && 'error' in data) {
    const message = (data as { error: unknown }).error;
    if (typeof message === 'string') return message;
  }
  return null;
}

export async function requestSearch(args: SearchArgs): Promise<SearchResult> {
  const form = new FormData();
  form.append('category', args.category);
  form.append('details', args.details);
  form.append('market', loadMarket());

  if (args.sampleId) {
    form.append('sampleId', args.sampleId);
  } else if (args.file) {
    const prepared = await prepareForSearch(args.file);
    form.append('image', prepared, 'search.jpg');
  } else {
    throw new Error('Choose an image first.');
  }

  let response: Response;
  try {
    response = await fetch('/api/search', { method: 'POST', body: form });
  } catch {
    throw new Error('No connection. Check your network and try again.');
  }

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(errorMessageFrom(data) ?? 'Search failed. Try again.');
  }
  return data as SearchResult;
}
