import { SHARE_LIMITS } from '../facts.ts'
import type { ContentBlock } from '../blocks.ts'

const limitsList = SHARE_LIMITS.map((row) => `**${row.tier}:** ${row.detail}`)

export const JSON_EDITOR_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'A JSON translation editor is a tool for opening locale files whose messages live in nested JSON objects, editing string values (and other leaves) without breaking the tree, and writing the same structure back out. Localize is a browser-based JSON and YAML localization editor for developers that does this in the tab, without a Localize account or a translation backend.',
  },
  {
    type: 'h2',
    id: 'what-is-a-json-translation-editor',
    text: 'What a JSON translation editor is',
  },
  {
    type: 'p',
    text: 'Most JavaScript and TypeScript apps store UI copy as JSON: a root object, nested objects for namespaces, and string leaves for messages. A JSON translation editor lets you see every key across languages, fill blanks, and keep the file valid. It is not a machine translator and it is not a TMS with seats, jobs, and workflows.',
  },
  {
    type: 'h2',
    id: 'common-workflows',
    text: 'Common JSON localization workflows',
  },
  {
    type: 'ol',
    items: [
      'Keep one file per language, such as en.json, fr.json, and de.json, often next to the app or under public/locales.',
      'Add a key in the source language, then copy that key into the other files.',
      'Search for empty values before a release.',
      'Commit the JSON files in git rather than editing copy only in a hosted TMS.',
    ],
  },
  {
    type: 'p',
    text: 'Localize is built for that file-based loop: import, edit, export, commit.',
  },
  {
    type: 'h2',
    id: 'how-localize-helps',
    text: 'How Localize helps developers edit JSON translation files',
  },
  {
    type: 'ul',
    items: [
      'Drop one or more .json files (or a folder) on the homepage. Language codes are inferred from filenames or parent folders when they look like BCP 47 tags.',
      'Open a workspace table with every language as a column, or an outline of nested keys.',
      'Filter to missing keys, search keys or values, and add or rename keys from the outline.',
      'Export pretty-printed JSON (2-space indent) per file or as a ZIP, then put the files back in the repo.',
    ],
  },
  {
    type: 'img',
    src: '/images/workspace-editor.png',
    alt: 'Localize workspace table showing nested JSON translation keys with English, French, and other language columns',
    caption: 'Workspace table: nested keys as rows, locale files as columns.',
  },
  {
    type: 'h2',
    id: 'supported-json-structures',
    text: 'Supported JSON structures',
  },
  {
    type: 'p',
    text: 'The JSON root must be a non-null object. Arrays at the root are rejected. Nested plain objects are walked into dotted paths such as auth.login.title. Array values are a single leaf: you edit them as JSON text, not as indexed children. Numbers, booleans, and null can be edited; empty or whitespace-only strings count as missing for stats and filters, while null does not.',
  },
  {
    type: 'pre',
    text: `{
  "auth": {
    "login": {
      "title": "Sign in",
      "submit": "Continue"
    }
  },
  "home": {
    "welcome": "Hello"
  }
}`,
  },
  {
    type: 'h2',
    id: 'how-to-edit-json',
    text: 'How to edit JSON translation files in Localize',
  },
  {
    type: 'ol',
    items: [
      'Open the Localize homepage and drop your .json locale files, or choose them with the file picker.',
      'Fix any missing or duplicate language codes in the preview table, then name the project and open the workspace.',
      'Use search and the Missing only filter to fill gaps. Add keys from the outline if the source language gained new messages.',
      'Export the JSON files or a ZIP, or share a snapshot with a URL / share file if a teammate should review the same tree.',
    ],
  },
  {
    type: 'callout',
    text: 'JSON files never leave the browser for storage on a Localize server. Optional analytics, when enabled, records that an upload happened, not the file contents.',
  },
]

export const YAML_EDITOR_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'YAML is a common format for locale catalogs, especially in Ruby, Python, and some JavaScript toolchains. A YAML translation editor needs to parse a mapping, expose nested keys, and write YAML back without turning the file into JSON. Localize treats .yaml and .yml the same as JSON once the tree is in memory, and exports YAML with 2-space indentation when the file arrived as YAML.',
  },
  {
    type: 'h2',
    id: 'yaml-localization',
    text: 'YAML localization explained',
  },
  {
    type: 'p',
    text: 'A YAML locale file is usually a mapping whose nested keys group messages. Indentation is significant. Editors that only pretty-print JSON will change the format your build expects. Localize keeps each file’s original format on export, so a .yml file stays YAML.',
  },
  {
    type: 'h2',
    id: 'editing-yaml',
    text: 'Editing and managing YAML translations',
  },
  {
    type: 'p',
    text: 'Import YAML the same way as JSON: drop files or a folder on the homepage. Language detection still uses the filename and parent folder (for example de/messages.yml). In the workspace you search, filter missing keys, and edit values. Non-string leaves can be edited as JSON text when the stored type is not a plain string.',
  },
  {
    type: 'img',
    src: '/images/workspace-editor.png',
    alt: 'Localize workspace editing nested translation keys that can originate from YAML or JSON locale files',
    caption: 'The workspace is format-agnostic after import; export writes YAML or JSON per file.',
  },
  {
    type: 'h2',
    id: 'supported-yaml',
    text: 'Supported file formats',
  },
  {
    type: 'ul',
    items: [
      '.yaml and .yml: YAML mappings',
      '.json: JSON objects, if you mix catalogs in one project',
      'Root must be a mapping. null or empty YAML becomes {}.',
      'A YAML sequence at the root is rejected. Nested sequences are one leaf.',
    ],
  },
  {
    type: 'h2',
    id: 'yaml-example',
    text: 'Practical developer example',
  },
  {
    type: 'pre',
    text: `auth:
  login:
    title: Sign in
    submit: Continue
home:
  welcome: Hello`,
  },
  {
    type: 'p',
    text: 'After import, those keys appear as auth.login.title and home.welcome. You can add a second language file, fill missing strings, and export both YAML documents.',
  },
  {
    type: 'h2',
    id: 'how-to-yaml',
    text: 'How to use Localize with YAML translation files',
  },
  {
    type: 'ol',
    items: [
      'Drop .yaml or .yml files on the homepage, or upload a folder whose names encode language codes.',
      'Confirm each row is Ready in the preview, then open the workspace.',
      'Edit in the table or outline. Missing-only view highlights empty strings.',
      'Export to download YAML for each file, or a ZIP if you imported several locales.',
    ],
  },
  {
    type: 'callout',
    text: 'Localize does not implement ICU plural rules or YAML merge keys as a separate feature. What you see is the mapping tree after a standard YAML parse.',
  },
]

export const COMPARE_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'Comparing translation files is how you catch drift: a key added in English but missing in French, a string that changed in one snapshot, or a language file that lagged behind a release. Localize can show missing keys in the live workspace and can diff two full snapshots on the Compare page.',
  },
  {
    type: 'h2',
    id: 'why-compare',
    text: 'Why comparing translation files matters',
  },
  {
    type: 'p',
    text: 'Locale files drift because people edit them at different times. A source-language key lands in git; other languages stay empty or keep an old value. Side-by-side comparison makes that visible before you ship. Localize does this in the browser from files you already have. It does not fetch catalogs from a TMS.',
  },
  {
    type: 'h2',
    id: 'missing-keys',
    text: 'Finding missing translation keys',
  },
  {
    type: 'p',
    text: 'In the workspace, completion statistics count keys that are undefined or empty/whitespace strings as missing. Filter to Missing only to work down the list per language. Null is not treated as missing. That in-workspace view compares languages in the current project, not two versions of history.',
  },
  {
    type: 'h2',
    id: 'multiple-languages',
    text: 'Comparing multiple languages and two snapshots',
  },
  {
    type: 'p',
    text: 'The Compare page takes snapshot A from the current workspace (or a share you just opened) and snapshot B from another share URL or a .localize.json file. It unions leaf paths from both projects, lines up columns by language code (and filename when the same language appears twice), and marks each cell added, removed, modified, or unchanged. Unchanged rows are hidden when you look at All changes. The table shows the first 500 changed rows.',
  },
  {
    type: 'img',
    src: '/images/compare-translations.png',
    alt: 'Localize compare view listing translation keys with added, removed, and modified values across languages',
    caption: 'Compare is a read-only diff of two snapshots. There is no merge or apply action.',
  },
  {
    type: 'h2',
    id: 'consistency',
    text: 'Maintaining translation consistency',
  },
  {
    type: 'ul',
    items: [
      'Use the workspace missing filter before export so every language has a string for new keys.',
      'Use Compare when a teammate sends a share URL or share file that might have diverged from yours.',
      'Export files and let git show line-level history; Localize snapshots are point-in-time, not a live branch.',
    ],
  },
  {
    type: 'h2',
    id: 'how-localize-compare',
    text: 'How Localize supports this workflow',
  },
  {
    type: 'ol',
    items: [
      'Import your locale files and open a workspace.',
      'Open Compare in the header (visible once a project is loaded).',
      'Paste a second share URL or choose a .localize.json share file as snapshot B.',
      'Filter by change kind or language. Copy or re-edit values in the workspace; Compare does not write back into B.',
    ],
  },
  {
    type: 'callout',
    text: 'Merge UI is not implemented. If you need a single combined file, edit in the workspace and export. Do not expect Compare to apply a patch.',
  },
]

export const PRIVACY_LANDING_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'Localize is a privacy-first localization editor in a specific sense: translation data is processed in your browser, there is no Localize account, and there is no Localize server copy of your strings. That is not the same as “nothing ever leaves the device.” Static app files are hosted on the web, share links expose a snapshot to anyone who has them, and optional Google Analytics can run on deployments that set a measurement ID.',
  },
  {
    type: 'h2',
    id: 'browser-architecture',
    text: 'Browser-based architecture',
  },
  {
    type: 'p',
    text: 'The product is a static single-page app. Import, parse, edit, compare, encode, and export all run in JavaScript in the page. There is no Localize API that accepts locale payloads. Opening the site still downloads HTML, JavaScript, CSS, and icons from the host (for example Vercel).',
  },
  {
    type: 'h2',
    id: 'how-data-is-handled',
    text: 'How translation data is handled',
  },
  {
    type: 'ul',
    items: [
      'Files you drop are read with the browser File APIs and parsed locally.',
      'Saved workspaces persist in IndexedDB in this browser until you delete them.',
      'Theme preference may be stored on the device.',
      'A share-loaded project stays in memory until you choose Save as workspace.',
    ],
  },
  {
    type: 'h2',
    id: 'url-sharing',
    text: 'URL-based sharing',
  },
  {
    type: 'p',
    text: 'Share links put a compressed snapshot in the URL fragment (#data=...). Fragments are not sent to the origin on the HTTP request, so the Localize host does not receive the payload when the page is fetched. The snapshot still lives in the URL. Anyone who opens the link can decode it. Treat share URLs as public, not as access-controlled secrets.',
  },
  {
    type: 'h2',
    id: 'what-is-sent',
    text: 'What is and is not sent to external servers',
  },
  {
    type: 'p',
    text: 'Not sent to a Localize backend (there is none): translation text, project names, or share hashes.',
  },
  {
    type: 'p',
    text: 'May be sent: the app shell to the static host; if Google Analytics is configured, page views and feature events with counts and file formats only, plus whatever Google collects at the network layer (IP, browser, approximate location). Analytics requests IP anonymization and disables Google Signals and ad personalization. Ko-fi and GitHub links, if you follow them, are third-party sites.',
  },
  {
    type: 'h2',
    id: 'limitations',
    text: 'Privacy limitations',
  },
  {
    type: 'ul',
    items: [
      'Share links and .localize.json files are unencrypted. Possession of the link or file is access.',
      'IndexedDB is not a vault. Other software on the same profile can often read it, and a backup of the browser profile includes it.',
      'Optional analytics is a Google processing activity when enabled. Read the Privacy notice for the current wording.',
      'The PWA cache stores the app shell, not your locale files, but your files still sit in memory and IndexedDB while you work.',
    ],
  },
  {
    type: 'callout',
    text: 'The legal Privacy notice is the canonical text. This page explains the architecture in product language; if they ever differ, follow the notice.',
  },
]

export const SHARE_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'Localize can share a JSON/YAML project without uploading it to a Localize server. Small and medium snapshots fit in a URL fragment. Larger ones download as a .localize.json share file that the recipient drops on the homepage.',
  },
  {
    type: 'h2',
    id: 'url-sharing',
    text: 'URL-based project sharing',
  },
  {
    type: 'p',
    text: 'The Share dialog encodes a SharePayloadV1 snapshot: version 1, format translation-project, the full project tree, and an optional SHA-256 checksum. The encoded string is placed after #data= in the address. Opening that URL restores the snapshot in the browser and takes you to the workspace. The hash is not included in the HTTP path the host sees.',
  },
  {
    type: 'img',
    src: '/images/share-project.png',
    alt: 'Localize share dialog with a compressed URL fragment and an option to download a share file',
    caption: 'Share a compressed URL when it fits; download a share file when it does not.',
  },
  {
    type: 'h2',
    id: 'compression',
    text: 'Compression and encoding',
  },
  {
    type: 'p',
    text: 'The payload is canonical JSON (sorted keys), then the shortest encoding among the codecs the browser can use: JSONCrush (prefix 5.), json-url LZMA (4.), Brotli (3.), deflate (2.), or lz-string with no prefix for some small payloads. Decode tries 5, then 4, then 3, then 2, then lz-string, so older links still open. You do not pick a codec in the UI.',
  },
  {
    type: 'h2',
    id: 'url-limits',
    text: 'Practical URL limitations',
  },
  {
    type: 'ul',
    items: limitsList,
  },
  {
    type: 'p',
    text: 'Chat apps, email, and some browsers truncate long URLs. If the dialog warns, send a share file instead of hoping the link survives Slack or iMessage.',
  },
  {
    type: 'h2',
    id: 'share-files',
    text: 'Downloadable share files',
  },
  {
    type: 'p',
    text: 'A share file is the same snapshot as plain JSON in a file named like project.localize.json, up to 25 MB. Drop it on the homepage by itself (not mixed with other locale files) to open it. The Compare page can also load a share file as snapshot B. Share files are not encrypted.',
  },
  {
    type: 'h2',
    id: 'how-to-share',
    text: 'How to share a project',
  },
  {
    type: 'ol',
    items: [
      'Open a workspace from locale files or a previous share.',
      'Choose Share. If a URL is created, copy it. If the project is over the hard maximum, download the share file.',
      'Send the URL or file through a channel you already use. Anyone with it can read the strings.',
      'The recipient opens the URL or drops the file on https://localize-sandy.vercel.app/. They can save it as a workspace in their own browser.',
    ],
  },
  {
    type: 'callout',
    text: 'A share is a snapshot, not a live session. Later edits in your workspace do not update a link you already sent.',
  },
]
