# Localize — Serverless Translation Management

Privacy-first translation workspace. All translation data stays in the browser. Projects are shared via URL fragments (`#data=...`) or downloaded share files, not server storage.

## Commands

- `npm run dev` — local development
- `npm run build` — production build
- `npm run test` — unit/integration tests (Vitest)
- `npm run test:codecs` — compare Brotli/deflate vs JSONCrush and json-url (LZMA) on share payloads
- `npm run test:e2e` — Playwright share workflow
- `npm run lint` — oxlint

## Supported formats (V1)

- JSON (`.json`)
- YAML (`.yaml`, `.yml`)

## URL sharing

1. JSON payload `SharePayloadV1` (version `1`, format `translation-project`)
2. Canonical JSON (sorted keys)
3. Optional SHA-256 checksum
4. Pick the shortest of **json-url (LZMA)** (`4.`), **JSONCrush** (`5.`), **Brotli** (`3.`), **deflate** (`2.`), or—for small payloads—**lz-string** (no prefix)
5. Decode order: `5.` → `4.` → `3.` → `2.` → lz-string legacy

Older `#data=` links still open. New links use whichever codec is shortest for that project.

### Size limits (`src/core/url-codec/limits.ts`)

| Tier | Encoded chars | Notes |
|------|---------------|--------|
| Chat-safe | &lt; 2,000 | Email/Slack friendly |
| Browser practical | up to ~32,000 | Modern browsers |
| Hard max | 100,000 | No link is created; the dialog offers a share file |

Max decompressed JSON: **10 MiB** (decompression bomb guard).

## Share files

`src/core/url-codec/shareFile.ts` writes the same `SharePayloadV1` as plain JSON in `<project>.localize.json`, up to **25 MB**. Dropping the file on the upload page saves it as a new workspace. The Compare page can load one as the second snapshot.

## Privacy

- No translation content sent to backend APIs
- Hash fragment not included in HTTP requests to origin
- Shared links are **not secret** — anyone with the URL can read embedded data

## Architecture

- **UI**: React 19, Vite, Tailwind 4, Radix/shadcn-style components
- **State**: Zustand + immer
- **Engine**: `src/core/*` (adapters, import, url-codec, compare, export) independent of UI

## Known limitations

- URL length limits practical project size for chat sharing; larger projects need a share file
- Each share link is a snapshot (no live sync)
- Non-string leaf values edited as JSON text when needed

## V2 ideas

- Merge UI on compare engine, PO/Gettext adapters, optional password-encrypted shares