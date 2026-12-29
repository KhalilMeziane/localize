# Localize — Serverless Translation Management

Privacy-first translation workspace. All translation data stays in the browser. Projects are shared via URL fragments (`#data=...`), not server storage.

## Commands

- `npm run dev` — local development
- `npm run build` — production build
- `npm run test` — unit/integration tests (Vitest)
- `npm run test:e2e` — Playwright share workflow
- `npm run lint` — oxlint

## Supported formats (V1)

- JSON (`.json`)
- YAML (`.yaml`, `.yml`)

## URL sharing

1. JSON payload `SharePayloadV1` (version `1`, format `translation-project`)
2. Canonical JSON (sorted keys)
3. Optional SHA-256 checksum
4. `lz-string` `compressToEncodedURIComponent`
5. Fragment: `#data=<payload>`

### Size limits (`src/core/url-codec/limits.ts`)

| Tier | Encoded chars | Notes |
|------|---------------|--------|
| Chat-safe | &lt; 2,000 | Email/Slack friendly |
| Browser practical | up to ~32,000 | Modern browsers |
| Hard max | 100,000 | Share refused, no truncation |

Max decompressed JSON: **10 MiB** (decompression bomb guard).

## Privacy

- No translation content sent to backend APIs
- Hash fragment not included in HTTP requests to origin
- Shared links are **not secret** — anyone with the URL can read embedded data

## Architecture

- **UI**: React 19, Vite, Tailwind 4, Radix/shadcn-style components
- **State**: Zustand + immer
- **Engine**: `src/core/*` (adapters, import, url-codec, compare, export) independent of UI

## Known limitations

- URL length limits practical project size for chat sharing
- Each share link is a snapshot (no live sync)
- Non-string leaf values edited as JSON text when needed

## V2 ideas

- Merge UI on compare engine, PO/Gettext adapters, optional password-encrypted shares