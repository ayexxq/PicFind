import { useCallback, useEffect, useState } from 'react';
import type { Product, SearchMode } from './search/types';

export interface SavedItem extends Product {
  savedAt: string;
  mode: SearchMode;
}

const STORAGE_KEY = 'clipfind.saved.v1';
const CHANGE_EVENT = 'clipfind:saved-changed';

function isSavedItem(value: unknown): value is SavedItem {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  const textFields = ['id', 'title', 'store', 'url', 'savedAt', 'mode', 'matchType'];
  return (
    textFields.every((key) => typeof v[key] === 'string') &&
    (v.imageUrl === null || typeof v.imageUrl === 'string') &&
    (v.price === null || typeof v.price === 'number') &&
    (v.currency === null || typeof v.currency === 'string')
  );
}

function readStorage(): SavedItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isSavedItem) : [];
  } catch {
    return [];
  }
}

function writeStorage(items: SavedItem[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}

/** Saved results in localStorage. No account needed. Every component stays in sync. */
export function useSavedItems() {
  const [items, setItems] = useState<SavedItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setItems(readStorage());
    sync();
    setReady(true);
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isSaved = useCallback((id: string) => items.some((item) => item.id === id), [items]);

  const save = useCallback((product: Product, mode: SearchMode): boolean => {
    const current = readStorage();
    if (current.some((item) => item.id === product.id)) return true;
    const next: SavedItem[] = [{ ...product, mode, savedAt: new Date().toISOString() }, ...current];
    return writeStorage(next);
  }, []);

  const remove = useCallback((id: string): boolean => {
    return writeStorage(readStorage().filter((item) => item.id !== id));
  }, []);

  return { items, ready, isSaved, save, remove };
}
