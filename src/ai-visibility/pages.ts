import { blocksToMarkdown, type ContentBlock } from './blocks.ts'
import {
  COMPARE_BLOCKS,
  JSON_EDITOR_BLOCKS,
  PRIVACY_LANDING_BLOCKS,
  SHARE_BLOCKS,
  YAML_EDITOR_BLOCKS,
} from './content/landings.ts'
import {
  DOCS_COMPARE_BLOCKS,
  DOCS_GETTING_STARTED_BLOCKS,
  DOCS_I18N_BEST_PRACTICES_BLOCKS,
  DOCS_I18N_SKILL_BLOCKS,
  DOCS_INDEX_BLOCKS,
  DOCS_JSON_BLOCKS,
  DOCS_PRIVACY_BLOCKS,
  DOCS_SHARING_BLOCKS,
  DOCS_YAML_BLOCKS,
} from './content/docs.ts'
import {
  DISAMBIGUATION,
  FAQS,
  FORMATS,
  HOME_H1,
  HOW_TO_STEPS,
  PRIVACY_INTRO,
  PRIVACY_SECTIONS,
  PRODUCT_DESCRIPTION,
  PRODUCT_IDENTITY,
  PRODUCT_NAME,
  faqs,
  type FaqItem,
} from './facts.ts'

export type PageSchema = 'home' | 'landing' | 'docs' | 'privacy'

export type PublicPage = {
  path: string
  title: string
  description: string
  h1: string
  navLabel: string
  changefreq: 'weekly' | 'monthly' | 'yearly'
  priority: string
  schema: PageSchema
  parent?: { name: string; path: string }
  faqs: readonly FaqItem[]
  intro: string
  blocks: readonly ContentBlock[]
}

export function markdownPathFor(path: string): string {
  if (path === '/') return '/index.md'
  return `${path}.md`
}

export function getPublicPage(pathname: string): PublicPage | undefined {
  const normalized = pathname.endsWith('/') && pathname !== '/' ? pathname.slice(0, -1) : pathname
  return PUBLIC_PAGES.find((page) => page.path === normalized)
}

export function breadcrumbsFor(
  page: PublicPage,
): { name: string; path: string }[] {
  const crumbs: { name: string; path: string }[] = [{ name: PRODUCT_NAME, path: '/' }]
  if (page.parent) crumbs.push(page.parent)
  if (page.path !== '/') crumbs.push({ name: page.navLabel, path: page.path })
  return crumbs
}

const DOCS_PARENT = { name: 'Docs', path: '/docs' } as const

export const PUBLIC_PAGES: readonly PublicPage[] = [
  {
    path: '/',
    title: HOME_H1,
    description: PRODUCT_DESCRIPTION,
    h1: HOME_H1,
    navLabel: 'Editor',
    changefreq: 'weekly',
    priority: '1.0',
    schema: 'home',
    faqs: FAQS,
    intro: PRODUCT_IDENTITY,
    blocks: [
      { type: 'p', text: PRODUCT_DESCRIPTION },
      { type: 'h2', id: 'formats', text: 'Supported formats' },
      {
        type: 'ul',
        items: FORMATS.map((format) => `\`${format.ext}\`: ${format.label}`),
      },
      { type: 'h2', id: 'how-to', text: 'How it works' },
      {
        type: 'ol',
        items: HOW_TO_STEPS.map((step) => `**${step.name}.** ${step.text}`),
      },
      { type: 'h2', id: 'guides', text: 'Guides' },
      {
        type: 'ul',
        items: [
          '[JSON translation editor](/json-translation-editor)',
          '[YAML translation editor](/yaml-translation-editor)',
          '[Compare translation files](/compare-translations)',
          '[Privacy-first localization](/privacy-first-localization)',
          '[Share translation files](/share-translation-files)',
          '[i18n best practices for developers](/docs/i18n-best-practices)',
          '[i18n AI skill](/docs/i18n-skill)',
          '[Documentation](/docs)',
        ],
      },
    ],
  },
  {
    path: '/json-translation-editor',
    title: 'JSON Translation Editor - Edit Locale JSON in the Browser | Localize',
    description:
      'Free online JSON translation editor. Open nested locale JSON, fill missing keys, compare languages, and export files without uploading strings to a Localize backend.',
    h1: 'JSON Translation Editor',
    navLabel: 'JSON editor',
    changefreq: 'monthly',
    priority: '0.8',
    schema: 'landing',
    faqs: faqs('editJson', 'jsonRoot', 'formats', 'registration', 'storage'),
    intro:
      'Edit nested JSON locale files in your browser. Localize is a JSON translation editor for developers, not a machine translator and not a hosted TMS.',
    blocks: JSON_EDITOR_BLOCKS,
  },
  {
    path: '/yaml-translation-editor',
    title: 'YAML Translation Editor - Edit .yaml and .yml Locales | Localize',
    description:
      'Online YAML translation editor for .yaml and .yml locale mappings. Import, edit missing keys, and export YAML from the browser with no Localize account.',
    h1: 'YAML Translation Editor',
    navLabel: 'YAML editor',
    changefreq: 'monthly',
    priority: '0.8',
    schema: 'landing',
    faqs: faqs('editYaml', 'yamlRoot', 'formats', 'registration'),
    intro:
      'Open YAML locale mappings in Localize, edit them next to JSON files if needed, and export YAML with 2-space indentation.',
    blocks: YAML_EDITOR_BLOCKS,
  },
  {
    path: '/compare-translations',
    title: 'Compare JSON Translation Files and Language Snapshots | Localize',
    description:
      'Compare translation files in the browser: find missing keys across languages, diff two snapshots from a share URL or share file. Read-only; Localize does not merge.',
    h1: 'Compare Translation Files',
    navLabel: 'Compare files',
    changefreq: 'monthly',
    priority: '0.8',
    schema: 'landing',
    faqs: faqs('compareLanguages', 'compareLimit', 'urlSharing'),
    intro:
      'Find missing translation keys in a workspace, or diff two project snapshots. Compare does not merge files.',
    blocks: COMPARE_BLOCKS,
  },
  {
    path: '/privacy-first-localization',
    title: 'Privacy-First Localization Editor (Browser-Based) | Localize',
    description:
      'How Localize handles locale data: in-browser editing, IndexedDB workspaces, URL-hash sharing that is not sent on HTTP, and honest limits including optional analytics.',
    h1: 'Privacy-First Localization',
    navLabel: 'Privacy-first',
    changefreq: 'yearly',
    priority: '0.7',
    schema: 'landing',
    faqs: faqs('storage', 'hashPrivacy', 'registration', 'analytics', 'offline'),
    intro:
      'Locale files are processed in your browser. There is no Localize account and no Localize server copy of your strings. Share links and optional analytics still have consequences; they are documented here.',
    blocks: PRIVACY_LANDING_BLOCKS,
  },
  {
    path: '/share-translation-files',
    title: 'Share JSON Translation Files via URL or Share File | Localize',
    description:
      'Share JSON and YAML translation projects with a compressed URL hash or a .localize.json file. Size limits, encoding, and why links are not secret.',
    h1: 'Share JSON Translation Files',
    navLabel: 'Share files',
    changefreq: 'monthly',
    priority: '0.8',
    schema: 'landing',
    faqs: faqs('urlSharing', 'shareFile', 'hashPrivacy'),
    intro:
      'Send a snapshot as a URL fragment or as a downloadable share file. Neither is uploaded to a Localize backend; both are readable by anyone who has them.',
    blocks: SHARE_BLOCKS,
  },
  {
    path: '/docs',
    title: 'Localize Documentation - JSON & YAML Localization Editor',
    description:
      'Technical documentation for Localize: getting started, JSON and YAML locale files, i18n catalog design, comparing snapshots, sharing projects, and privacy behavior.',
    h1: 'Documentation',
    navLabel: 'Docs',
    changefreq: 'monthly',
    priority: '0.7',
    schema: 'docs',
    faqs: [],
    intro: PRODUCT_IDENTITY,
    blocks: DOCS_INDEX_BLOCKS,
  },
  {
    path: '/docs/getting-started',
    title: 'Getting Started with Localize | Docs',
    description:
      'Import JSON or YAML locale files, open a workspace, edit missing keys, and export or share a snapshot. No account required.',
    h1: 'Getting started',
    navLabel: 'Getting started',
    changefreq: 'monthly',
    priority: '0.6',
    schema: 'docs',
    parent: DOCS_PARENT,
    faqs: faqs('whatIs', 'registration', 'formats'),
    intro: 'Import locale files on the homepage, open a workspace, then export or share.',
    blocks: DOCS_GETTING_STARTED_BLOCKS,
  },
  {
    path: '/docs/json-translation-files',
    title: 'JSON Translation Files | Localize Docs',
    description:
      'JSON root must be an object. Nested objects become keys; arrays are one leaf. Language detection from filenames and 2-space JSON export.',
    h1: 'JSON translation files',
    navLabel: 'JSON files',
    changefreq: 'monthly',
    priority: '0.6',
    schema: 'docs',
    parent: DOCS_PARENT,
    faqs: faqs('jsonRoot', 'editJson'),
    intro: 'Rules for JSON locale files that Localize will import and export.',
    blocks: DOCS_JSON_BLOCKS,
  },
  {
    path: '/docs/yaml-translation-files',
    title: 'YAML Translation Files | Localize Docs',
    description:
      'YAML locale mappings (.yaml, .yml) in Localize: root mapping requirement, mixed JSON/YAML projects, and YAML export without preserving comments.',
    h1: 'YAML translation files',
    navLabel: 'YAML files',
    changefreq: 'monthly',
    priority: '0.6',
    schema: 'docs',
    parent: DOCS_PARENT,
    faqs: faqs('yamlRoot', 'editYaml'),
    intro: 'How Localize parses and writes YAML locale mappings.',
    blocks: DOCS_YAML_BLOCKS,
  },
  {
    path: '/docs/i18n-best-practices',
    title: 'i18n Localization Best Practices | Localize Docs',
    description:
      'Developer guide for nested JSON and YAML catalogs: name keys by feature, keep placeholders stable, use interpolation and plurals, and keep the same tree in every locale.',
    h1: 'i18n best practices',
    navLabel: 'i18n practices',
    changefreq: 'monthly',
    priority: '0.6',
    schema: 'docs',
    parent: DOCS_PARENT,
    faqs: faqs('nestedVsFlat', 'sentenceKeys', 'arrayMessages', 'placeholderNames', 'copySource'),
    intro:
      'How to structure locale catalogs: nested keys, stable names, interpolation, placeholders, plurals, and one tree per language. Localize edits those files; it is not a runtime.',
    blocks: DOCS_I18N_BEST_PRACTICES_BLOCKS,
  },
  {
    path: '/docs/i18n-skill',
    title: 'i18n AI Skill - Copy SKILL.md | Localize Docs',
    description:
      'Copy or download the Localize i18n best-practices agent skill. Paste SKILL.md into a coding chat, or install it as a Cursor skill for locale catalog work.',
    h1: 'i18n AI skill',
    navLabel: 'i18n skill',
    changefreq: 'monthly',
    priority: '0.6',
    schema: 'docs',
    parent: DOCS_PARENT,
    faqs: [],
    intro:
      'Copy SKILL.md from this page and paste it into a coding agent, or save the files as a Cursor skill. The rules match the i18n best practices guide.',
    blocks: DOCS_I18N_SKILL_BLOCKS,
  },
  {
    path: '/docs/comparing-translations',
    title: 'Comparing Translations | Localize Docs',
    description:
      'Missing-key filters in the workspace versus the Compare page snapshot diff, 500-row cap, and why merge is not available.',
    h1: 'Comparing translations',
    navLabel: 'Comparing',
    changefreq: 'monthly',
    priority: '0.6',
    schema: 'docs',
    parent: DOCS_PARENT,
    faqs: faqs('compareLanguages', 'compareLimit'),
    intro: 'Two mechanisms: in-workspace missing keys, and a read-only diff of two snapshots.',
    blocks: DOCS_COMPARE_BLOCKS,
  },
  {
    path: '/docs/sharing-projects',
    title: 'Sharing Projects | Localize Docs',
    description:
      'SharePayloadV1, #data= URL fragments, codec prefixes, encoded-size tiers, and .localize.json share files up to 25 MB.',
    h1: 'Sharing projects',
    navLabel: 'Sharing',
    changefreq: 'monthly',
    priority: '0.6',
    schema: 'docs',
    parent: DOCS_PARENT,
    faqs: faqs('urlSharing', 'shareFile', 'hashPrivacy'),
    intro: 'URL hashes and share files carry the same snapshot format. Neither is encrypted.',
    blocks: DOCS_SHARING_BLOCKS,
  },
  {
    path: '/docs/privacy',
    title: 'Privacy Behavior | Localize Docs',
    description:
      'Technical privacy notes: no Localize backend for locale files, IndexedDB workspaces, URL fragments, PWA cache, and optional Google Analytics.',
    h1: 'Privacy',
    navLabel: 'Privacy',
    changefreq: 'yearly',
    priority: '0.5',
    schema: 'docs',
    parent: DOCS_PARENT,
    faqs: faqs('storage', 'analytics', 'offline'),
    intro: 'What the implementation does with locale data. See also the Privacy notice.',
    blocks: DOCS_PRIVACY_BLOCKS,
  },
  {
    path: '/privacy',
    title: 'Privacy notice | Localize',
    description:
      'How Localize handles translation files in the browser, IndexedDB workspaces, URL-hash sharing, and optional Google Analytics.',
    h1: 'Privacy notice',
    navLabel: 'Privacy notice',
    changefreq: 'yearly',
    priority: '0.3',
    schema: 'privacy',
    faqs: [],
    intro: PRIVACY_INTRO,
    blocks: PRIVACY_SECTIONS.map((section) => [
      { type: 'h2' as const, id: section.heading.toLowerCase().replace(/\s+/g, '-'), text: section.heading },
      { type: 'p' as const, text: section.body },
    ]).flat(),
  },
]

export const LANDING_PAGES = PUBLIC_PAGES.filter((page) => page.schema === 'landing')
export const DOCS_PAGES = PUBLIC_PAGES.filter((page) => page.schema === 'docs')

export function pageToMarkdown(origin: string, page: PublicPage): string {
  const url = origin ? `${origin}${page.path === '/' ? '/' : page.path}` : page.path
  const faqMd =
    page.faqs.length > 0
      ? `\n\n## FAQ\n\n${page.faqs.map((faq) => `**${faq.question}**\n\n${faq.answer}`).join('\n\n')}`
      : ''
  const extra =
    page.path === '/'
      ? `\n\n${DISAMBIGUATION}\n\nSee also the documentation at ${origin}/docs.`
      : ''
  return `# ${page.h1}

${page.intro}

Site: ${url}

${blocksToMarkdown(page.blocks, origin)}${extra}${faqMd}
`
}
