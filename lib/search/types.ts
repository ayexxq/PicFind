export type Category = 'clothing' | 'shoes' | 'bags' | 'electronics' | 'home' | 'beauty' | 'other';
export type MatchType = 'exact' | 'similar' | 'low';
export type SearchMode = 'live' | 'demo';

export interface Product {
  id: string;
  title: string;
  store: string;
  /** Link to the store page or a store search. Always https. */
  url: string;
  imageUrl: string | null;
  /** Only set when the data source provides a price. Never invented for live results. */
  price: number | null;
  currency: string | null;
  matchType: MatchType;
}

export interface SearchInput {
  image: Uint8Array | null;
  mimeType: string | null;
  category: Category;
  details: string;
  sampleId: string | null;
  /** Two-letter country code, for example "us" or "se". */
  market: string;
}

export interface SearchResult {
  mode: SearchMode;
  products: Product[];
}

export interface SearchProvider {
  readonly name: string;
  search(input: SearchInput): Promise<Product[]>;
}
