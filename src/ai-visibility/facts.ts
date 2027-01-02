export const PRODUCT_NAME = 'Localize'

export const GITHUB_REPOSITORY_URL = 'https://github.com/KhalilMeziane/localize'

/** Consistent product identity for metadata, docs, schema, and llms.txt. */
export const PRODUCT_IDENTITY =
  'A browser-based JSON and YAML localization editor for developers.'

export const PRODUCT_TAGLINE = 'Free online JSON & YAML translation editor'

export const HOME_H1 = 'Localize - Free Online JSON & YAML Translation Editor'

export const PRODUCT_SUMMARY =
  'Localize is a browser-based JSON and YAML localization editor for developers. Edit, compare, and share translation files in the browser. Locale data is not uploaded to a Localize backend. Projects are shared as URL fragments (`#data=...`) or as downloaded `.localize.json` share files.'

export const PRODUCT_DESCRIPTION =
  'Edit, compare, and share JSON and YAML translation files in your browser. Find missing keys, compare language snapshots, and keep locale data on your device. No account required.'

export const DISAMBIGUATION =
  'Localize is not Lokalise, Crowdin, Phrase, or Transifex. It is a serverless, in-browser workspace. It does not machine-translate strings and it does not host team TMS workflows.'

export const FORMATS = [
  { ext: '.json', label: 'JSON' },
  { ext: '.yaml', label: 'YAML' },
  { ext: '.yml', label: 'YAML (short extension)' },
] as const

export const FEATURES = [
  'Nested JSON and YAML locale editing in the browser',
  'Missing-key, modified, and completion statistics',
  'Client-side snapshot compare from a second share URL or share file',
  'Export individual files or a ZIP of the project',
  'Share snapshots via the URL fragment (`#data=...`); the hash is not sent to the origin',
  'Share larger projects as a downloadable .localize.json file that opens on the upload page',
  'Multiple workspaces saved in this browser with IndexedDB, each deletable at any time',
  'Installable as a Progressive Web App; the service worker caches the app shell, not translation payloads',
] as const

export const FEATURE_CARDS = [
  {
    title: 'Translation file editing',
    body: 'Open nested JSON or YAML locale files in a spreadsheet-style table or a key outline. Search keys and values, add or rename keys, and edit non-string leaves as JSON text when needed.',
  },
  {
    title: 'Language comparison',
    body: 'Load a second snapshot from a share URL or .localize.json file and diff added, removed, and modified values per language. Compare is a read-only diff; it does not merge files.',
  },
  {
    title: 'Missing translation detection',
    body: 'See completion per language and filter the workspace to missing keys. Empty or whitespace-only strings count as missing; other scalar values do not.',
  },
  {
    title: 'Project sharing',
    body: 'Embed a compressed snapshot in the URL hash, or download a share file when the project is too large for a link. Anyone with the link or file can read that snapshot.',
  },
  {
    title: 'Import and export',
    body: 'Drop files or a folder of .json, .yaml, or .yml locales. Export individual files in their original format, or download a ZIP of the whole project.',
  },
  {
    title: 'Browser workspaces',
    body: 'Save multiple projects in this browser with IndexedDB. There is no Localize account. Delete a workspace at any time to remove it from the device.',
  },
] as const

export const USE_CASES = [
  {
    title: 'React applications',
    body: 'Many React apps keep copy in nested JSON files such as public/locales/en.json. Localize lets you open those files, fill missing keys, and export JSON back into the repository. It is a file editor, not a React i18n library.',
  },
  {
    title: 'Next.js applications',
    body: 'If you use next-intl, next-i18next, or similar JSON catalogs, you can edit those files here and commit the export. Localize does not integrate with the Next.js runtime.',
  },
  {
    title: 'Vue applications',
    body: 'vue-i18n projects that store messages as JSON or YAML can be edited the same way: import the files, compare locales, and export. There is no Vue plugin.',
  },
  {
    title: 'Node.js applications',
    body: 'Server-side apps that load nested JSON or YAML locale objects can use Localize as a desktop-in-the-browser editor, then drop the files back into the project.',
  },
  {
    title: 'General software localization',
    body: 'Any nested JSON or YAML translation tree with object roots works. Arrays are treated as a single editable leaf, not as indexed keys. PO, Gettext, and XLIFF are not supported in this version.',
  },
] as const

export const PRIVACY_FACTS = [
  'Translation file contents are not uploaded to a Localize backend.',
  'Share links encode a compressed snapshot in the URL hash. Anyone with the link can read that snapshot; the link is not a secret. Share files are created and opened on the device.',
  'Saved workspaces persist in this browser via IndexedDB. Delete a workspace to remove it.',
  'When Google Analytics is configured, page views and feature events (upload, share, export) go to Google. File contents, project names, and share hashes are not included.',
] as const

export const SHARE_LIMITS = [
  { tier: 'Chat-safe', detail: 'Under about 2,000 encoded characters, email and Slack friendly.' },
  { tier: 'Browser practical', detail: 'Up to about 32,000 encoded characters in modern browsers.' },
  { tier: 'Hard maximum', detail: '100,000 encoded characters. Larger projects are shared as a file.' },
  { tier: 'Share file', detail: 'Up to 25 MB per .localize.json share file.' },
  { tier: 'Decompression guard', detail: 'Decoded JSON is refused above 10 MiB to block decompression bombs.' },
] as const

export const LIMITATIONS = [
  'Localize does not machine-translate strings and does not call translation APIs.',
  'Compare shows a read-only diff of two snapshots. There is no merge UI.',
  'URL length caps practical project size for chat sharing; larger projects need a .localize.json share file.',
  'Each share link or file is a point-in-time snapshot. There is no live collaboration or cloud sync.',
  'JSON and YAML roots must be objects (mappings), not arrays. Nested arrays are one leaf.',
  'Workspaces stay in the browser that created them. Private mode or blocked IndexedDB prevents saving.',
  'Share-loaded sessions are not saved until you choose Save as workspace.',
  'PO, Gettext, XLIFF, and TMS workflows are not supported.',
] as const

export const HOW_TO_STEPS = [
  {
    name: 'Upload locale files',
    text: 'Drop or choose one or more .json, .yaml, or .yml translation files. Localize detects language codes from filenames when possible.',
  },
  {
    name: 'Name the project and open the workspace',
    text: 'Set a project name, confirm each file is Ready, then open the workspace table.',
  },
  {
    name: 'Edit, filter, and fill missing keys',
    text: 'Search keys or values, filter by language or missing rows, add languages, and add or remove nested keys.',
  },
  {
    name: 'Export files or share a snapshot',
    text: 'Export JSON/YAML files or a ZIP. Or generate a share URL whose #data= fragment holds a compressed snapshot, or download a share file for larger projects. Compare another snapshot on the Compare screen.',
  },
] as const

export const FAQ_CATALOG = {
  whatIs: {
    question: 'What is Localize?',
    answer:
      'Localize is a browser-based JSON and YAML localization editor for developers. You import locale files, edit them in a table or outline, compare snapshots, and export or share a copy. It is not a translation management system and it does not machine-translate text.',
  },
  formats: {
    question: 'What file formats does Localize support?',
    answer:
      'Localize currently supports JSON (.json) and YAML (.yaml, .yml) translation files whose root is an object (a mapping). Nested objects become dotted keys. Arrays are edited as a single JSON leaf.',
  },
  editJson: {
    question: 'Can I edit JSON translation files online?',
    answer:
      'Yes. Drop .json locale files on the homepage, assign a language if the filename is ambiguous, and open the workspace. Editing happens in your browser; the files are not uploaded to a Localize backend.',
  },
  editYaml: {
    question: 'Can I edit YAML translation files?',
    answer:
      'Yes. .yaml and .yml files are supported the same way as JSON. The YAML root must be a mapping. Export writes YAML with 2-space indentation in the original format of each file.',
  },
  compareLanguages: {
    question: 'Can I compare multiple languages?',
    answer:
      'The workspace shows every language file side by side so you can spot missing keys. The Compare page diffs two project snapshots (current workspace vs a share URL or share file) and lists added, removed, and modified values per language. It does not merge the two snapshots.',
  },
  urlSharing: {
    question: 'How does URL-based sharing work?',
    answer:
      'A snapshot of your project is compressed into the URL hash (#data=...). That fragment is not sent to the Localize origin in the HTTP request. Anyone with the link can open and read the snapshot. The link is not a secret. Projects that exceed about 100,000 encoded characters must use a .localize.json share file instead.',
  },
  registration: {
    question: 'Does Localize require registration?',
    answer:
      'No. There is no account, no sign-in, and no paid tier. You can use the editor in the browser immediately.',
  },
  storage: {
    question: 'Where are my translation files stored?',
    answer:
      'Locale contents stay on your device. Saved workspaces use IndexedDB in this browser. Share links keep a compressed copy in the URL hash; share files are downloaded as .localize.json. Nothing is stored on a Localize backend because the app has no such backend.',
  },
  offline: {
    question: 'Can I use Localize offline?',
    answer:
      'Yes, after you load the app over HTTPS and install it as a PWA. The service worker caches the app shell (HTML, JS, CSS, icons), not your translation payloads. A first visit still needs the network.',
  },
  production: {
    question: 'Is Localize suitable for production projects?',
    answer:
      'Yes as a file editor: you can import production locale files, edit them, and export JSON or YAML back into your repository. It is not a TMS. There is no role-based access, no live sync, and share links are readable by anyone who has them. For production strings, prefer exporting files or sending a share file over a channel you already trust.',
  },
  autoTranslate: {
    question: 'Does Localize translate text automatically?',
    answer:
      'No. Localize is an editor and compare tool. It does not call machine-translation APIs and it does not rewrite your strings for you.',
  },
  analytics: {
    question: 'Does Localize use analytics?',
    answer:
      'Optional Google Analytics records page views and feature events such as upload, share, and export. Translation file contents, project names, and share-URL hashes are not sent. See the Privacy notice for details.',
  },
  free: {
    question: 'Is Localize free?',
    answer: 'Yes. Localize is free to use. There is no paid tier and no account required.',
  },
  shareFile: {
    question: 'How do I share a project that is too large for a link?',
    answer:
      'Choose Download share file in the Share dialog and send the .localize.json file. The recipient drops it on the Localize homepage to open the whole project. Share files can be up to 25 MB.',
  },
  jsonRoot: {
    question: 'What JSON structures does Localize support?',
    answer:
      'The JSON root must be a non-null object, not an array. Nested plain objects are expanded into keys such as auth.login.title. Array values stay as one leaf and are edited as JSON text.',
  },
  yamlRoot: {
    question: 'What YAML structures does Localize support?',
    answer:
      'The YAML root must be a mapping (object). An empty or null document is treated as {}. Arrays and scalars follow the same leaf rules as JSON.',
  },
  compareLimit: {
    question: 'Does the compare view show every changed key?',
    answer:
      'The compare table shows up to 500 changed rows at a time. Unchanged rows are hidden when the filter is set to All changes. Merge and apply-diff are not available.',
  },
  hashPrivacy: {
    question: 'Is a share URL private?',
    answer:
      'No. The hash is not sent to Localize servers, but anyone who has the URL can decode the snapshot. Treat share links as public. Do not put secrets in locale files you share.',
  },
  nestedVsFlat: {
    question: 'Should translation keys be nested or flat?',
    answer:
      'Prefer nested objects grouped by feature (auth.login.title) over flattened names (auth_login_title). Nested catalogs match how Localize walks JSON and YAML, keep related strings together in the outline, and make missing-key diffs easier to scan across locales.',
  },
  sentenceKeys: {
    question: 'Should translation keys be English sentences?',
    answer:
      'No. Use stable semantic identifiers such as checkout.submit, not the source string “Pay now”. Sentence keys break when copy changes and they force every locale file to share English wording in the identifier.',
  },
  arrayMessages: {
    question: 'Can I store a list of strings as a JSON array?',
    answer:
      'Avoid it for translatable messages. Localize treats arrays as a single leaf, so you cannot edit, mark missing, or compare items as separate keys. Use a nested object with stable ids instead.',
  },
  placeholderNames: {
    question: 'Should placeholder names be translated?',
    answer:
      'Keep the same placeholder tokens in every locale, such as {name} or {{count}}. Translators may move a token in the sentence. Renaming {name} to {nom} breaks interpolation. Localize edits the stored text and does not check that placeholders still match.',
  },
  copySource: {
    question: 'Should I copy the source language into other locale files?',
    answer:
      'Copy the key tree, then translate the values. Pasting source sentences into another locale makes the file look complete while the UI still shows the source language. Leave a value empty until it is translated so missing-key filters can find it.',
  },
} as const

export type FaqId = keyof typeof FAQ_CATALOG

export type FaqItem = (typeof FAQ_CATALOG)[FaqId]

export function faqs(...ids: FaqId[]): FaqItem[] {
  return ids.map((id) => FAQ_CATALOG[id])
}

/** Homepage and llms-full FAQ set (visible on `/` and in FAQPage JSON-LD). */
export const HOME_FAQ_IDS = [
  'whatIs',
  'formats',
  'editJson',
  'editYaml',
  'compareLanguages',
  'urlSharing',
  'registration',
  'storage',
  'offline',
  'production',
  'autoTranslate',
  'analytics',
  'free',
] as const satisfies readonly FaqId[]

export const FAQS: FaqItem[] = faqs(...HOME_FAQ_IDS)

export const PRIVACY_UPDATED = '2026-12-30'

export const PRIVACY_INTRO =
  'This notice describes what Localize handles in your browser and what is sent to Google when analytics is enabled. It is not a contract, and it is not legal advice.'

export const PRIVACY_SECTIONS = [
  {
    heading: 'Translation files',
    body: 'Locale files you open in Localize are processed in your browser. They are not uploaded to a Localize backend. There is no Localize account and no Localize server copy of your strings.',
  },
  {
    heading: 'Data stored on your device',
    body: 'Your workspaces are saved in this browser with IndexedDB so you can continue later. Theme preference may also stay on the device. Delete a workspace from the workspace switcher or the saved workspaces list to remove it from this browser.',
  },
  {
    heading: 'Share links and share files',
    body: 'If you generate a share link, a compressed snapshot is placed in the URL fragment (#data=...). That fragment is not sent to the Localize origin in the HTTP request. Anyone who has the link can read the snapshot. Treat share URLs as public, not secret. If you download a share file, it is created on your device and holds the same snapshot unencrypted. Opening a share file happens in the browser and saves the project as a workspace there.',
  },
  {
    heading: 'Google Analytics',
    body: 'When this site is deployed with a Google Analytics 4 measurement ID, the app loads Google’s gtag script and sends page views plus feature events (for example upload, open workspace, share, export, compare, reset). Events include counts and file formats only. They do not include translation text, file names, project names, or share-URL hashes. Page titles sent to Google are generic labels such as Upload, Workspace, Compare, Privacy, Docs, or the landing-page name, never project names. Google may still receive technical data such as IP address, browser type, and approximate location. Our configuration requests IP anonymization and turns off Google Signals and ad personalization. Google’s own privacy policy applies to that processing: https://policies.google.com/privacy',
  },
  {
    heading: 'Cookies and similar storage',
    body: 'Localize itself does not use advertising cookies. If Google Analytics is enabled, Google may set cookies or use similar storage in your browser for measurement. You can block or delete cookies in your browser, or use Google’s opt-out browser add-on: https://tools.google.com/dlpage/gaoptout',
  },
  {
    heading: 'What this app does not do',
    body: 'Localize does not create accounts, process card payments itself, run ads in the product, machine-translate your strings, or sell translation files. The Progressive Web App service worker caches the app shell (HTML, JS, CSS, icons), not your locale payloads.',
  },
  {
    heading: 'Your choices',
    body: 'You can use the editor without generating a share link. You can delete any saved workspace. You can refuse analytics cookies in your browser or stop using the site. If this deployment has no Google Analytics ID configured, the analytics script is not loaded.',
  },
  {
    heading: 'Changes',
    body: 'If this notice changes, the date at the top of the Privacy page is updated. Continued use of the site after a change means the updated notice applies to later visits.',
  },
] as const

export const AI_CRAWLER_USER_AGENTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Amazonbot',
  'Bytespider',
] as const

/** App shells that should wait for IndexedDB before rendering. */
export const STORAGE_BOOTSTRAP_PATHS = ['/', '/workspace', '/compare'] as const

export function needsStorageBootstrap(pathname: string): boolean {
  return (STORAGE_BOOTSTRAP_PATHS as readonly string[]).includes(pathname)
}
