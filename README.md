# PicFind

PicFind helps people find clothing and sneakers they see in short-form videos. Upload a screenshot or product image,
crop around one item, and get matching or visually similar products with store links.

Version one works from images only. It does not read TikTok, Instagram, or YouTube links. Video-link search is planned
for later and is not active.

## Quick start

Requirements: Node.js 18.18 or later (20 LTS recommended).

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck    # TypeScript check
npm run build        # production build
npm start            # serve the production build
```

With no configuration, PicFind runs in **Demo mode**. Search returns clearly labeled sample products. Prices and
products are examples, not live shopping data.

## Pages

| Route     | What it does                                                              |
| --------- | ------------------------------------------------------------------------- |
| `/`       | Upload or pick a sample, review and crop, search, view results            |
| `/saved`  | Saved results (stored in this browser only)                               |
| `/info`   | Search mode, match explanation, privacy note, affiliate disclosure        |

The search flow runs as steps on `/`: home → review → loading → results (or error).

## Connecting a real search provider

Search lives in one place: `lib/search/`.

- `lib/search/index.ts` decides between live and demo results. It is the only entry point the API route uses.
- `lib/search/http-provider.ts` is a generic adapter for a visual-search API. Replace or extend it for a specific vendor.
- `lib/search/demo.ts` holds the sample catalog used in Demo mode.
- `app/api/search/route.ts` validates uploads and calls the search service. It runs on the server only.

Set these environment variables (copy `.env.example` to `.env.local`):

| Variable                  | Required for live search | Description                                                  |
| ------------------------- | ------------------------ | ------------------------------------------------------------ |
| `SEARCH_PROVIDER_URL`     | Yes                      | HTTPS endpoint of your visual-search provider                |
| `SEARCH_PROVIDER_API_KEY` | Yes                      | Secret key. Server-side only. Never prefix with `NEXT_PUBLIC_` |

Both must be set. If either is missing, the app stays in Demo mode.

### Provider contract used by the generic adapter

PicFind sends a `POST` with `multipart/form-data` and an `Authorization: Bearer <key>` header:

- `image`: the cropped or full image (JPEG, PNG, or WebP)
- `category`: `clothing`, `sneakers`, or `other`
- `details`: optional text, up to 120 characters

The provider must respond with JSON in this shape:

```json
{
  "products": [
    {
      "id": "abc123",
      "title": "Relaxed denim jacket",
      "store": "Example Store",
      "url": "https://store.example.com/p/abc123",
      "imageUrl": "https://cdn.example.com/abc123.jpg",
      "price": 68.0,
      "currency": "USD",
      "matchType": "exact"
    }
  ]
}
```

- `url` must be `https`. Products with a missing or non-HTTPS `url` are dropped.
- `matchType` must be `exact`, `similar`, or `low`. Any other value is treated as `low`.
- `price` and `currency` may be `null`. PicFind never fills in a price the provider did not send.
- Up to 24 products are shown.

Keep the provider's terms of service in mind. Confirm you are allowed to display its product images, titles, and
prices, and to link to retailers.

## Privacy and image handling

- Uploaded images are held in memory for the duration of the search request and are not written to disk or logged.
- If a provider is connected, the provider receives the image and handles it under its own retention rules. Check those
  rules before launch and update `/info` to match.
- Saved items live in the browser's `localStorage`. Nothing is sent to a server.
- There are no accounts.

## Known limits

- Uploads are checked by declared type, size (8 MB), and file signature. HEIC is not supported.
- Hosting platforms set their own request body limits. Some serverless hosts cap request bodies at a few MB, which can
  reject large screenshots. Resize images or raise the limit with your host.
- Crops are exported as JPEG and scaled to at most 1600 px on the longest side.
- Demo results use placeholder images and fictional items. Their "View at store" links open a Google Shopping search for
  the item name.
- Saved items do not confirm stock. The UI says so.

## Project structure

```
app/
  api/search/route.ts   Search API (server)
  info/page.tsx         Info, privacy, affiliate disclosure
  saved/page.tsx        Saved items
  page.tsx              Home and search flow
  layout.tsx, globals.css
components/             UI pieces (upload, crop, review, results, cards)
lib/
  search/               Search service, demo catalog, provider adapter
  client-api.ts         Browser → API calls
  savedItems.ts         localStorage hook
  validate.ts           Shared upload checks
public/samples/         Sample illustration
```

## Out of scope for version one

Social profiles, in-app checkout, downloading or scraping videos from social platforms, accounts, subscriptions, and
recommendation feeds.
