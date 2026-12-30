import { SHARE_LIMITS } from '../facts.ts'
import type { ContentBlock } from '../blocks.ts'

export const DOCS_INDEX_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'This documentation describes the current Localize web app: a browser-based JSON and YAML localization editor for developers. It is not a TMS and it does not call translation APIs.',
  },
  {
    type: 'h2',
    id: 'start-here',
    text: 'Start here',
  },
  {
    type: 'ul',
    items: [
      '[Getting started](/docs/getting-started): import files, open a workspace, export.',
      '[JSON translation files](/docs/json-translation-files): root shape, nesting, non-string leaves.',
      '[YAML translation files](/docs/yaml-translation-files): mappings, extensions, export.',
      '[Comparing translations](/docs/comparing-translations): missing keys vs snapshot diff.',
      '[Sharing projects](/docs/sharing-projects): URL fragments, codecs, share files, size limits.',
      '[Privacy](/docs/privacy): what stays in the browser and what optional analytics sends.',
    ],
  },
  {
    type: 'h2',
    id: 'product-pages',
    text: 'Product pages',
  },
  {
    type: 'ul',
    items: [
      '[JSON translation editor](/json-translation-editor)',
      '[YAML translation editor](/yaml-translation-editor)',
      '[Compare translation files](/compare-translations)',
      '[Privacy-first localization](/privacy-first-localization)',
      '[Share translation files](/share-translation-files)',
      '[Privacy notice](/privacy)',
    ],
  },
]

export const DOCS_GETTING_STARTED_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'Use Localize in the browser. There is no install step beyond an optional PWA, and no account.',
  },
  {
    type: 'h2',
    id: 'import-files',
    text: '1. Import translation files',
  },
  {
    type: 'p',
    text: 'On the homepage, drop .json, .yaml, or .yml files, click to browse, or use Upload folder. Folder import skips node_modules, .git-style hidden directories, and config files such as package.json. Language codes are inferred from the filename or parent folder when they look like language tags (en, en-US, fr). If two files share a language or a language is blank, fix it in the preview before continuing.',
  },
  {
    type: 'p',
    text: 'A .localize.json share file must be opened on its own, not mixed with other locale files.',
  },
  {
    type: 'h2',
    id: 'open-workspace',
    text: '2. Open a workspace',
  },
  {
    type: 'p',
    text: 'Set a project name and choose Open workspace. The project is saved in IndexedDB in this browser (unless you opened a share and have not saved it yet). You can keep several workspaces and switch them from the header.',
  },
  {
    type: 'h2',
    id: 'edit',
    text: '3. Edit translations',
  },
  {
    type: 'ul',
    items: [
      'Table view: keys as rows, languages as columns.',
      'Outline view: nested tree; add, rename, or remove keys here.',
      'Search keys or values; filter by language, Missing only, or Modified only (modified vs the snapshot you opened).',
      'RTL languages (for example ar, he, fa, ur) set dir on value cells from the language code.',
    ],
  },
  {
    type: 'h2',
    id: 'export-share',
    text: '4. Export or share',
  },
  {
    type: 'p',
    text: 'Export downloads each file in its original JSON or YAML format, or a ZIP of the project. Share creates a URL hash or a share file. Compare loads a second snapshot for a read-only diff.',
  },
  {
    type: 'h2',
    id: 'requirements',
    text: 'Requirements',
  },
  {
    type: 'ul',
    items: [
      'A modern browser with JavaScript enabled.',
      'IndexedDB if you want saved workspaces.',
      'HTTPS for PWA install and offline app-shell caching.',
    ],
  },
]

export const DOCS_JSON_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'JSON locale files in Localize are objects. This page is the technical reference for that format.',
  },
  {
    type: 'h2',
    id: 'root',
    text: 'Root value',
  },
  {
    type: 'p',
    text: 'The parsed JSON root must be a non-null object. A JSON array at the root fails validation with “JSON root must be an object.”',
  },
  {
    type: 'h2',
    id: 'nesting',
    text: 'Nesting and keys',
  },
  {
    type: 'p',
    text: 'Plain objects are expanded. Leaf paths are the keys you edit (shown with dotted notation such as nav.home). Duplicate keys in JSON follow normal JSON.parse behavior (last value wins) before Localize walks the tree.',
  },
  {
    type: 'h2',
    id: 'leaves',
    text: 'Leaves',
  },
  {
    type: 'ul',
    items: [
      'Strings are edited as text. Whitespace-only strings count as missing.',
      'Numbers, booleans, and null are converted to an editable string and parsed back.',
      'Arrays are not expanded; the cell holds JSON text for the whole array.',
      'undefined (a key missing on that language) is missing for stats.',
    ],
  },
  {
    type: 'h2',
    id: 'language-from-filename',
    text: 'Language from filename',
  },
  {
    type: 'p',
    text: 'Examples that usually detect: en.json, fr-CA.json, locales/de/translation.json. Generic names such as translations.json in several folders may need a manual language in the preview table.',
  },
  {
    type: 'h2',
    id: 'export-json',
    text: 'Export',
  },
  {
    type: 'p',
    text: 'JSON export is pretty-printed with 2-space indentation. The dialog uses each file’s original format, so a JSON file is not rewritten as YAML.',
  },
]

export const DOCS_YAML_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'YAML locale files use the same in-memory tree as JSON after parse. This page covers YAML-specific rules.',
  },
  {
    type: 'h2',
    id: 'extensions',
    text: 'Extensions',
  },
  {
    type: 'p',
    text: 'Files ending in .yaml or .yml are parsed as YAML. Mixed projects (some JSON, some YAML) are allowed; each file keeps its format on export.',
  },
  {
    type: 'h2',
    id: 'root-mapping',
    text: 'Root mapping',
  },
  {
    type: 'p',
    text: 'The root must be a mapping. null or undefined YAML documents become an empty object. A sequence (array) at the root fails with “YAML root must be a mapping (object).”',
  },
  {
    type: 'h2',
    id: 'features-not-special-cased',
    text: 'What is not special-cased',
  },
  {
    type: 'ul',
    items: [
      'YAML merge keys and custom tags are not a Localize feature; they behave as the YAML parser leaves them.',
      'ICU / plural CLDR rules are not interpreted. A plural object is just nested keys.',
      'Anchors and aliases, if present, are resolved by the parser before the tree walk.',
    ],
  },
  {
    type: 'h2',
    id: 'export-yaml',
    text: 'Export',
  },
  {
    type: 'p',
    text: 'YAML is serialized with indent 2. Comments from the original file are not preserved, because the editor works on the data tree, not the source buffer.',
  },
]

export const DOCS_COMPARE_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'Localize has two related but different “compare” behaviors. Do not confuse the workspace missing-key filter with the Compare route.',
  },
  {
    type: 'h2',
    id: 'in-workspace',
    text: 'In-workspace: languages in one project',
  },
  {
    type: 'p',
    text: 'The workspace unions leaf keys across all files you imported. Per-language completion uses isMissingValue: undefined or blank string. Modified only compares against the baseline taken when that workspace or share was opened, not against another file on disk.',
  },
  {
    type: 'h2',
    id: 'compare-route',
    text: 'Compare route: two snapshots',
  },
  {
    type: 'ul',
    items: [
      'A is the current in-memory project.',
      'B is decoded from a #data= URL or a .localize.json share file.',
      'Every leaf path from A or B becomes a row.',
      'Columns are language keys; duplicate languages add the filename to the header.',
      'Cell state is added / removed / modified / unchanged from string equality of the editable value.',
      'The UI lists at most 500 rows.',
    ],
  },
  {
    type: 'h2',
    id: 'not-implemented',
    text: 'Not implemented',
  },
  {
    type: 'p',
    text: 'There is no merge, no apply-to-A, and no three-way git merge. /compare is an application shell: it is omitted from the sitemap because it is empty without a project. For an indexable explanation, use this page or /compare-translations.',
  },
]

export const DOCS_SHARING_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'Sharing never uploads locale text to a Localize API. It either writes a URL fragment or a file on disk.',
  },
  {
    type: 'h2',
    id: 'payload',
    text: 'Payload',
  },
  {
    type: 'p',
    text: 'SharePayloadV1 includes version: 1, format: "translation-project", the project, and an optional SHA-256 checksum of the canonical JSON.',
  },
  {
    type: 'h2',
    id: 'url-fragment',
    text: 'URL fragment',
  },
  {
    type: 'p',
    text: 'Encoded data is assigned to location.hash as #data=<payload>. New links pick the shortest available codec (JSONCrush, json-url LZMA, Brotli, deflate, or lz-string). Decode order is 5., 4., 3., 2., then unprefixed lz-string so historical links keep working.',
  },
  {
    type: 'h2',
    id: 'limits',
    text: 'Size limits',
  },
  {
    type: 'ul',
    items: SHARE_LIMITS.map((row) => `**${row.tier}:** ${row.detail}`),
  },
  {
    type: 'h2',
    id: 'share-file-format',
    text: 'Share file',
  },
  {
    type: 'p',
    text: 'The file is JSON, typically named <project>.localize.json. Max 25 MB. Opening it on the homepage creates a workspace. Opening it on Compare uses it as snapshot B only.',
  },
  {
    type: 'h2',
    id: 'security',
    text: 'Secrecy',
  },
  {
    type: 'p',
    text: 'Neither format is encrypted. Do not share files that contain secrets. Checksums detect accidental corruption; they are not an access control.',
  },
]

export const DOCS_PRIVACY_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'Short technical answers. The [Privacy notice](/privacy) is the full text.',
  },
  {
    type: 'h2',
    id: 'backend',
    text: 'Does Localize upload my translation files?',
  },
  {
    type: 'p',
    text: 'No Localize backend receives file contents. The app is static hosting plus client-side code. Optional Google Analytics, when configured, receives page views and feature events without translation text, project names, or share hashes.',
  },
  {
    type: 'h2',
    id: 'account',
    text: 'Does Localize require an account?',
  },
  {
    type: 'p',
    text: 'No. There is no registration and no sign-in.',
  },
  {
    type: 'h2',
    id: 'indexeddb',
    text: 'IndexedDB',
  },
  {
    type: 'p',
    text: 'Workspaces are stored in this browser under the Localize origin. Clearing site data or deleting a workspace removes them. Another device does not see them.',
  },
  {
    type: 'h2',
    id: 'pwa',
    text: 'Service worker',
  },
  {
    type: 'p',
    text: 'The PWA caches the app shell. It does not cache translation payloads as network resources; your strings live in memory and IndexedDB.',
  },
  {
    type: 'h2',
    id: 'hash',
    text: 'Why the share hash is not “on the server”',
  },
  {
    type: 'p',
    text: 'Browsers omit the fragment from the Request-URI. The host log of GET / does not contain #data=.... Copies of the full URL in chat logs, browser history, and referrer-unaware paste bins still contain the snapshot.',
  },
]
