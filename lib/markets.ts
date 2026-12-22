export interface Market {
  /** Two-letter country code used by SerpApi's Google Lens engine. */
  country: string;
  /** Currency that prices in this market are shown in. */
  currency: string;
  label: string;
}

export const MARKETS: readonly Market[] = [
  { country: 'us', currency: 'USD', label: 'United States (USD)' },
  { country: 'ca', currency: 'CAD', label: 'Canada (CAD)' },
  { country: 'gb', currency: 'GBP', label: 'United Kingdom (GBP)' },
  { country: 'se', currency: 'SEK', label: 'Sweden (SEK)' },
  { country: 'de', currency: 'EUR', label: 'Germany (EUR)' },
  { country: 'fr', currency: 'EUR', label: 'France (EUR)' },
  { country: 'es', currency: 'EUR', label: 'Spain (EUR)' },
  { country: 'it', currency: 'EUR', label: 'Italy (EUR)' },
  { country: 'nl', currency: 'EUR', label: 'Netherlands (EUR)' },
  { country: 'au', currency: 'AUD', label: 'Australia (AUD)' },
  { country: 'jp', currency: 'JPY', label: 'Japan (JPY)' },
  { country: 'in', currency: 'INR', label: 'India (INR)' },
];

export const DEFAULT_MARKET = 'us';

export function findMarket(country: string): Market | undefined {
  return MARKETS.find((market) => market.country === country);
}

const STORAGE_KEY = 'clipfind.market.v1';

/** Reads the last market the user picked. Runs in the browser only. */
export function loadMarket(): string {
  if (typeof window === 'undefined') return DEFAULT_MARKET;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved && findMarket(saved) ? saved : DEFAULT_MARKET;
  } catch {
    return DEFAULT_MARKET;
  }
}

export function saveMarket(country: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, country);
  } catch {
    // Storage is blocked. The choice still applies to this search.
  }
}
