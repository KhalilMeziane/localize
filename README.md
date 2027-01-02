# Localize

![Localize: Edit locale files. Keep them yours.](public/og.png)

**A browser-based JSON and YAML localization editor for developers.**

**Live app:** set `VITE_SITE_URL` (see `.env.example`)

**Docs:** Getting started (`/docs/getting-started`) · i18n best practices (`/docs/i18n-best-practices`) · i18n AI skill (`/docs/i18n-skill`) · llms.txt (`/llms.txt`)

**Agent skill:** copy from `/docs/i18n-skill`, or use `.cursor/skills/i18n-best-practices/`

Localize is a serverless, in-browser app for editing and comparing locale files. Locale data is not uploaded to a Localize backend. You can share project snapshots via URL fragments (`#data=...`) or downloadable `.localize.json` share files.

## What you can do

- Edit nested JSON and YAML locale files in a spreadsheet-style workspace
- See missing-key, modified, and completion statistics per language
- Compare two snapshots (second share URL or share file) on the Compare page
- Export individual locale files or a ZIP of the whole project
- Share snapshots by link (compressed in the URL hash) or as a share file for larger projects
- Keep multiple projects in this browser (IndexedDB); delete any workspace at any time
- Install as a Progressive Web App (offline-capable app shell; locale data stays on the device)

## Quick start (development)

**Prerequisites:** Node.js (LTS recommended), npm

Copy `.env.example` to `.env` and set `VITE_SITE_URL` to your public origin, then:

```bash
npm install
npm run dev
```

Other scripts:

| Command | Purpose |
|---------|---------|
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run test` | Unit/integration tests (Vitest) |
| `npm run test:codecs` | Compare Brotli/deflate vs JSONCrush and json-url (LZMA) on share payloads |
| `npm run test:e2e` | Playwright share workflow |
| `npm run lint` | oxlint |

## Supported formats (V1)

| Extension | Format |
|-----------|--------|
| `.json` | JSON |
| `.yaml`, `.yml` | YAML |

## Typical workflow

1. **Upload:** Drop or choose `.json`, `.yaml`, or `.yml` files; language codes are inferred from filenames when possible.
2. **Workspace:** Name the project, confirm files are ready, then edit keys and values with search and filters.
3. **Export or share:** Download files or a ZIP, or create a share URL / `.localize.json` file for collaborators.
4. **Compare:** Load another snapshot to diff against the current project.

## URL sharing

Share links embed a compressed `SharePayloadV1` snapshot (`version` `1`, format `translation-project`):

1. Canonical JSON (sorted keys)
2. Optional SHA-256 checksum
3. Shortest encoding among **json-url (LZMA)** (`4.`), **JSONCrush** (`5.`), **Brotli** (`3.`), **deflate** (`2.`), or, for small payloads, **lz-string** (no prefix)

Decode order: `5.` → `4.` → `3.` → `2.` → lz-string (legacy). Older `#data=` links still open; new links pick whichever codec is shortest for that project.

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

- Locale file contents are not uploaded to a Localize backend; there is no account and no server copy of your strings
- The URL hash (`#data=...`) is not sent to the origin on HTTP requests
- Share links and share files are **not secret**: anyone with the link or file can read the snapshot
- Workspaces persist in this browser via IndexedDB until you delete them
- Optional Google Analytics (when configured) records page views and feature events only, excluding file contents, project names, and share hashes. See the in-app Privacy notice for details

## Architecture

- **UI:** React 19, Vite, Tailwind 4, Radix/shadcn-style components
- **State:** Zustand + immer
- **Engine:** `src/core/*` (adapters, import, url-codec, compare, export), independent of the UI layer
- **PWA:** Vite PWA plugin; service worker caches the app shell, not translation payloads

## Known limitations

- URL length caps practical project size for chat sharing; larger projects need a share file
- Each share link or file is a point-in-time snapshot (no live sync)
- Non-string leaf values are edited as JSON text when needed

## Roadmap (V2 ideas)

- Merge UI on the compare engine
- PO/Gettext adapters
- Optional password-encrypted shares