export const PRODUCT_NAME = 'Localize'

export const PRODUCT_TAGLINE = 'Privacy-first JSON & YAML translation workspace'

export const PRODUCT_SUMMARY =
  'Privacy-first translation workspace for JSON and YAML locale files. Runs entirely in the browser. No server stores translation data. Projects are shared as URL fragments (`#data=...`) or as downloaded share files.'

export const PRODUCT_DESCRIPTION =
  'Edit JSON and YAML translation files in your browser. Compare locales, export projects, and share snapshots via URL. Nothing is stored on a server.'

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

export const PRIVACY_FACTS = [
  'Translation file contents are not uploaded to a Localize backend.',
  'Share links encode a compressed snapshot in the URL hash. Anyone with the link can read that snapshot; the link is not a secret. Share files are created and opened on the device.',
  'Saved workspaces persist in this browser via IndexedDB. Delete a workspace to remove it.',
  'When Google Analytics is configured, page views and feature events (upload, share, export) go to Google. File contents, project names, and share hashes are not included.',
  'Optional support via Ko-fi is processed by that service. Localize does not receive card details.',
] as const

export const SHARE_LIMITS = [
  { tier: 'Chat-safe', detail: 'Under about 2,000 encoded characters — email and Slack friendly.' },
  { tier: 'Browser practical', detail: 'Up to about 32,000 encoded characters in modern browsers.' },
  { tier: 'Hard maximum', detail: '100,000 encoded characters. Larger projects are shared as a file.' },
  { tier: 'Share file', detail: 'Up to 25 MB per .localize.json share file.' },
  { tier: 'Decompression guard', detail: 'Decoded JSON is refused above 10 MiB to block decompression bombs.' },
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

export const FAQS = [
  {
    question: 'Does Localize store translations on a server?',
    answer:
      'No. Translation files stay in your browser. Shared projects are encoded in the URL fragment or saved to a share file on your device. Neither is sent to a backend.',
  },
  {
    question: 'Which file formats does Localize support?',
    answer: 'Localize currently supports JSON (.json) and YAML (.yaml, .yml) translation files.',
  },
  {
    question: 'How does sharing a project work?',
    answer:
      'A snapshot of your project is compressed into the URL hash (#data=...). Anyone with the link can open that snapshot. The link is not secret.',
  },
  {
    question: 'How do I share a project that is too large for a link?',
    answer:
      'Choose Download share file in the Share dialog and send the .localize.json file. The recipient drops it on the Localize upload page to open the whole project. Share files can be up to 25 MB.',
  },
  {
    question: 'Does Localize translate text automatically?',
    answer:
      'No. Localize is an editor and compare tool. It does not call machine-translation APIs and it does not rewrite your strings for you.',
  },
  {
    question: 'Can I use Localize offline?',
    answer:
      'Yes, after you load the app over HTTPS and install it as a PWA. The service worker caches the app shell. Your locale files remain on the device.',
  },
  {
    question: 'Does Localize use analytics?',
    answer:
      'Optional Google Analytics records page views and feature events such as upload, share, and export. Translation file contents, project names, and share-URL hashes are not sent. See the Privacy notice for details.',
  },
  {
    question: 'Is Localize free?',
    answer:
      'Yes. Localize is free to use. Optional support via Ko-fi is handled by that provider, not by a Localize backend.',
  },
] as const

export const INDEXABLE_PATHS = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.3' },
] as const

export const PRIVACY_UPDATED = '2026-12-29'

export const PRIVACY_INTRO =
  'This notice describes what Localize handles in your browser, what is sent to Google when analytics is enabled, and how optional support via Ko-fi works. It is not a contract, and it is not legal advice.'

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
    body: 'When this site is deployed with a Google Analytics 4 measurement ID, the app loads Google’s gtag script and sends page views plus feature events (for example upload, open workspace, share, export, compare, reset). Events include counts and file formats only. They do not include translation text, file names, project names, or share-URL hashes. Page titles sent to Google are generic (Upload, Workspace, Compare, Privacy). Google may still receive technical data such as IP address, browser type, and approximate location. Our configuration requests IP anonymization and turns off Google Signals and ad personalization. Google’s own privacy policy applies to that processing: https://policies.google.com/privacy',
  },
  {
    heading: 'Cookies and similar storage',
    body: 'Localize itself does not use advertising cookies. If Google Analytics is enabled, Google may set cookies or use similar storage in your browser for measurement. You can block or delete cookies in your browser, or use Google’s opt-out browser add-on: https://tools.google.com/dlpage/gaoptout',
  },
  {
    heading: 'Donations and support',
    body: 'If you use Support on Ko-fi, you leave Localize and go to Ko-fi (ko-fi.com). The payment is processed by the payment provider connected to that Ko-fi page, such as PayPal or Stripe. Localize does not see your card number, and translation files are not sent with the donation. Ko-fi’s terms and privacy policy apply there: https://more.ko-fi.com/privacy',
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
