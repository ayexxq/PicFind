import type { Category, MatchType, Product } from './types';

type IconName =
  | 'jacket' | 'shoe' | 'bag' | 'usb' | 'earbuds' | 'charger' | 'lamp'
  | 'mug' | 'pot' | 'lipbalm' | 'jar' | 'beanie' | 'belt' | 'bottle';

interface CatalogEntry {
  title: string;
  matchType: MatchType;
  price: number;
  background: string;
  icon: IconName;
}

const INK = '#1F1D1A';
const PAPER = '#F6F2EB';

// Simple drawn icons, not photos. Real product photos come from a search provider.
const ICONS: Record<IconName, string> = {
  jacket: `<path d="M150 150 L178 128 L222 128 L250 150 L304 196 L282 252 L262 242 L262 372 L138 372 L138 242 L118 252 L96 196 Z" fill="${INK}" fill-opacity="0.82"/><path d="M200 134 L200 372" stroke="${PAPER}" stroke-width="4" stroke-opacity="0.5"/>`,
  shoe: `<path d="M110 300 L110 215 Q115 195 140 200 L200 235 Q230 245 250 260 L300 275 Q320 282 318 300 L318 320 L110 320 Z" fill="${INK}" fill-opacity="0.82"/><rect x="108" y="318" width="212" height="14" rx="6" fill="${PAPER}" fill-opacity="0.7"/>`,
  bag: `<rect x="130" y="210" width="140" height="150" rx="14" fill="${INK}" fill-opacity="0.82"/><path d="M160 214 Q160 162 200 162 Q240 162 240 214" fill="none" stroke="${INK}" stroke-width="12" stroke-opacity="0.82"/>`,
  usb: `<rect x="130" y="218" width="110" height="64" rx="10" fill="${INK}" fill-opacity="0.82"/><rect x="240" y="232" width="50" height="36" rx="4" fill="${INK}" fill-opacity="0.5"/>`,
  earbuds: `<circle cx="150" cy="260" r="40" fill="${INK}" fill-opacity="0.82"/><circle cx="250" cy="260" r="40" fill="${INK}" fill-opacity="0.82"/>`,
  charger: `<rect x="140" y="200" width="120" height="120" rx="22" fill="${INK}" fill-opacity="0.82"/><rect x="170" y="158" width="10" height="44" rx="3" fill="${INK}" fill-opacity="0.6"/><rect x="220" y="158" width="10" height="44" rx="3" fill="${INK}" fill-opacity="0.6"/>`,
  lamp: `<ellipse cx="200" cy="352" rx="60" ry="10" fill="${INK}" fill-opacity="0.6"/><rect x="196" y="230" width="8" height="122" fill="${INK}" fill-opacity="0.6"/><path d="M150 230 L250 230 L226 172 L174 172 Z" fill="${INK}" fill-opacity="0.82"/>`,
  mug: `<rect x="130" y="200" width="110" height="136" rx="12" fill="${INK}" fill-opacity="0.82"/><path d="M240 225 Q278 225 278 262 Q278 298 240 298" fill="none" stroke="${INK}" stroke-width="14" stroke-opacity="0.82"/>`,
  pot: `<rect x="130" y="192" width="140" height="28" rx="7" fill="${INK}" fill-opacity="0.82"/><path d="M145 220 L255 220 L240 345 L160 345 Z" fill="${INK}" fill-opacity="0.82"/>`,
  lipbalm: `<rect x="172" y="212" width="56" height="112" rx="10" fill="${INK}" fill-opacity="0.82"/><rect x="172" y="168" width="56" height="48" rx="8" fill="${INK}" fill-opacity="0.5"/>`,
  jar: `<rect x="130" y="262" width="140" height="84" rx="18" fill="${INK}" fill-opacity="0.82"/><rect x="146" y="226" width="108" height="42" rx="10" fill="${INK}" fill-opacity="0.5"/>`,
  beanie: `<path d="M118 300 Q118 168 200 168 Q282 168 282 300 Z" fill="${INK}" fill-opacity="0.82"/><rect x="112" y="290" width="176" height="32" rx="12" fill="${INK}" fill-opacity="0.5"/>`,
  belt: `<rect x="86" y="240" width="228" height="38" rx="8" fill="${INK}" fill-opacity="0.82"/><rect x="196" y="224" width="48" height="70" rx="7" fill="${PAPER}" fill-opacity="0.35" stroke="${INK}" stroke-width="5" stroke-opacity="0.82"/>`,
  bottle: `<rect x="168" y="212" width="64" height="134" rx="20" fill="${INK}" fill-opacity="0.82"/><rect x="180" y="180" width="40" height="36" rx="6" fill="${INK}" fill-opacity="0.5"/>`,
};

// Every entry is fictional and labeled "Sample". Nothing here is live inventory.
const CATALOG: Record<Category, CatalogEntry[]> = {
  clothing: [
    { title: 'Sample relaxed denim jacket', matchType: 'exact', price: 68, background: '#C9D6E8', icon: 'jacket' },
    { title: 'Sample cropped knit cardigan', matchType: 'similar', price: 54, background: '#E8D5C4', icon: 'jacket' },
    { title: 'Sample utility overshirt', matchType: 'low', price: 45, background: '#D4DCC8', icon: 'jacket' },
  ],
  shoes: [
    { title: 'Sample low-top leather sneakers', matchType: 'exact', price: 90, background: '#E8E1D2', icon: 'shoe' },
    { title: 'Sample chunky running sneakers', matchType: 'similar', price: 110, background: '#D2DCE6', icon: 'shoe' },
    { title: 'Sample canvas slip-ons', matchType: 'low', price: 40, background: '#E6D6D6', icon: 'shoe' },
  ],
  bags: [
    { title: 'Sample canvas tote bag', matchType: 'exact', price: 32, background: '#E3DCCB', icon: 'bag' },
    { title: 'Sample leather crossbody', matchType: 'similar', price: 78, background: '#DCCDBB', icon: 'bag' },
    { title: 'Sample daypack backpack', matchType: 'low', price: 60, background: '#D4D8DE', icon: 'bag' },
  ],
  electronics: [
    { title: 'Sample 64 GB USB flash drive', matchType: 'exact', price: 12, background: '#D5DDE6', icon: 'usb' },
    { title: 'Sample wireless earbuds', matchType: 'similar', price: 49, background: '#E2E2E8', icon: 'earbuds' },
    { title: 'Sample 20W USB-C charger', matchType: 'low', price: 19, background: '#DDE5D8', icon: 'charger' },
  ],
  home: [
    { title: 'Sample desk lamp', matchType: 'exact', price: 36, background: '#EDE3CF', icon: 'lamp' },
    { title: 'Sample ceramic mug', matchType: 'similar', price: 18, background: '#E5DCD3', icon: 'mug' },
    { title: 'Sample terracotta plant pot', matchType: 'low', price: 22, background: '#E8CFC0', icon: 'pot' },
  ],
  beauty: [
    { title: 'Sample tinted lip balm', matchType: 'exact', price: 9, background: '#F0D6DA', icon: 'lipbalm' },
    { title: 'Sample hydrating face cream', matchType: 'similar', price: 28, background: '#E6E0EE', icon: 'jar' },
  ],
  other: [
    { title: 'Sample knit beanie', matchType: 'low', price: 22, background: '#D9D3E3', icon: 'beanie' },
    { title: 'Sample leather belt', matchType: 'similar', price: 48, background: '#DCCDBB', icon: 'belt' },
    { title: 'Sample insulated water bottle', matchType: 'similar', price: 26, background: '#D2E4E2', icon: 'bottle' },
  ],
};

function placeholderImage(entry: CatalogEntry): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">` +
    `<rect width="400" height="500" fill="${entry.background}"/>` +
    ICONS[entry.icon] +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Demo results. Links open a real shopping search for the item, not a fabricated product page. */
export function demoProducts(category: Category): Product[] {
  return CATALOG[category].map((entry, index) => {
    const query = entry.title.replace(/^Sample /, '');
    return {
      id: `demo-${category}-${index + 1}`,
      title: entry.title,
      store: 'Google Shopping search',
      url: `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(query)}`,
      imageUrl: placeholderImage(entry),
      price: entry.price,
      currency: 'USD',
      matchType: entry.matchType,
    };
  });
}
