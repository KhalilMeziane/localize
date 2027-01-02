import { SHARE_LIMITS } from '../facts.ts'
import type { ContentBlock } from '../blocks.ts'
import {
  I18N_SKILL_EXAMPLES_MD,
  I18N_SKILL_INSTALL_MD,
  I18N_SKILL_MD,
} from './i18nSkill.generated.ts'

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
      '[i18n best practices](/docs/i18n-best-practices): nested catalogs, key names, interpolation, placeholders, plurals, RTL, file layout.',
      '[i18n AI skill](/docs/i18n-skill): copy or download SKILL.md for Cursor and other coding agents.',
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
    text: 'Plain objects are expanded. Leaf paths are the keys you edit (shown with dotted notation such as nav.home). Duplicate keys in JSON follow normal JSON.parse behavior (last value wins) before Localize walks the tree. Prefer nested objects over flattened key names; see [i18n best practices](/docs/i18n-best-practices).',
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

export const DOCS_I18N_BEST_PRACTICES_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'This page is catalog design for JSON and YAML locale files: how to name keys, nest messages, interpolate values, and keep every language on the same tree. It applies to i18next, next-intl, vue-i18n, and similar nested catalogs. Localize is an editor for those files, not a runtime and not a TMS.',
  },
  {
    type: 'callout',
    text: 'Localize does not enforce these conventions. They keep catalogs comparable across languages, easier to edit in the outline, and safer to export back into a repository. To give the same rules to a coding agent, copy the skill from [i18n AI skill](/docs/i18n-skill).',
  },
  {
    type: 'h2',
    id: 'nested-vs-flat',
    text: 'Nested catalogs vs flat keys',
  },
  {
    type: 'p',
    text: 'Store messages as nested objects grouped by screen or feature. Localize expands those objects into dotted paths such as auth.login.title. Flat catalogs that glue the path into one identifier (auth_login_title, checkout_page_submit_button) hide structure, collide more easily, and make missing-key diffs harder to scan.',
  },
  {
    type: 'h3',
    id: 'nested-example',
    text: 'Prefer nested objects',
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
  "checkout": {
    "submit": "Pay now"
  }
}`,
  },
  {
    type: 'h3',
    id: 'flat-example',
    text: 'Avoid flattening the path into the key',
  },
  {
    type: 'pre',
    text: `{
  "auth_login_title": "Sign in",
  "auth_login_submit": "Continue",
  "checkout_page_submit_button": "Pay now"
}`,
  },
  {
    type: 'p',
    text: 'The nested form is what [JSON translation files](/docs/json-translation-files) and [YAML translation files](/docs/yaml-translation-files) already expect: objects become keys, and the outline groups them. Keep the same tree in every locale file.',
  },
  {
    type: 'h2',
    id: 'naming-keys',
    text: 'How to name keys',
  },
  {
    type: 'ul',
    items: [
      'Use stable semantic identifiers, not English sentences as keys (checkout.submit, not “Pay now”). Sentence keys break when copy changes and they force every locale to share English wording in the identifier.',
      'Namespace by feature or screen: auth.login.title, checkout.submit. Avoid title1, button2, or labels that describe chrome instead of meaning (blueButton).',
      'Do not reuse one key in two contexts even if the English matches. “Close” on a dialog and “Close” on a ticket are different translations in many languages.',
      'Prefer camelCase segments (loginTitle, not login-title or login title). Spaces and punctuation in key names are a common source of lookup bugs.',
      'Keep keys case-stable. Most runtimes treat loginTitle and logintitle as different lookups.',
      'Keep the language out of the key. titleEn and welcome_fr belong in filenames, not in the tree.',
      'Keep keys stable. Renaming a key is a breaking change for every locale file; treat it as a migration, not a copy edit.',
    ],
  },
  {
    type: 'h3',
    id: 'naming-prefer',
    text: 'Prefer semantic keys',
  },
  {
    type: 'pre',
    text: `{
  "checkout": {
    "submit": "Pay now",
    "loginTitle": "Sign in"
  },
  "dialog": {
    "close": "Close"
  },
  "ticket": {
    "close": "Close ticket"
  }
}`,
  },
  {
    type: 'h3',
    id: 'naming-avoid',
    text: 'Avoid sentence keys, chrome names, and reused labels',
  },
  {
    type: 'pre',
    text: `{
  "Pay now": "Pay now",
  "blueButton": "Pay now",
  "title1": "Sign in",
  "close": "Close"
}`,
  },
  {
    type: 'h2',
    id: 'interpolation',
    text: 'Interpolation, not concatenation',
  },
  {
    type: 'p',
    text: 'Do not split a sentence across keys or concatenate translated fragments in code. Word order, gender, and politeness change by language. Keep the full sentence in one message and use the placeholder syntax your library expects.',
  },
  {
    type: 'h3',
    id: 'interpolation-prefer',
    text: 'Prefer one full sentence with a placeholder',
  },
  {
    type: 'pre',
    text: `{
  "welcome": "Welcome, {name}.",
  "emailLabel": "Email: {email}"
}`,
  },
  {
    type: 'h3',
    id: 'interpolation-avoid',
    text: 'Avoid splitting the sentence into glued fragments',
  },
  {
    type: 'pre',
    text: `{
  "welcomePrefix": "Welcome,",
  "welcomeSuffix": ".",
  "emailLabel": "Email"
}`,
  },
  {
    type: 'p',
    text: 'Avoid pairs such as welcomePrefix: "Welcome," plus a separate name key that you glue together. Translators cannot reorder that, and Localize will treat them as unrelated rows. The same rule covers punctuation glue such as label + ": " + value.',
  },
  {
    type: 'h2',
    id: 'placeholders',
    text: 'Keep placeholders identical across locales',
  },
  {
    type: 'p',
    text: 'Translators may move a placeholder. They should not rename it. If English uses {name}, French still uses {name}, not {nom}. Named tokens are easier to review in a table than positional {0} indexes, when the runtime supports names.',
  },
  {
    type: 'h3',
    id: 'placeholder-source',
    text: 'Source locale',
  },
  {
    type: 'pre',
    text: `{
  "welcome": "Welcome, {name}."
}`,
  },
  {
    type: 'h3',
    id: 'placeholder-target',
    text: 'Prefer moving the token and keeping its name',
  },
  {
    type: 'pre',
    text: `{
  "welcome": "Bienvenue, {name}."
}`,
  },
  {
    type: 'h3',
    id: 'placeholder-avoid',
    text: 'Avoid renaming or dropping the placeholder',
  },
  {
    type: 'pre',
    text: `{
  "welcome": "Bienvenue, {nom}."
}`,
  },
  {
    type: 'ul',
    items: [
      'Keep the same placeholder set in every locale for that key. A missing {count} breaks interpolation at runtime.',
      'Keep the same token spelling, including braces and library syntax ({{name}}, {name}, or %{name}). Mixing styles in one project breaks lookup.',
      'Pass a numeric {count} and let Intl or ICU plural rules format the phrase. A prebuilt “3 items” string locks English grammar into every locale.',
      'Localize edits the text as stored. Placeholder names are a catalog convention you review in the table or with search.',
    ],
  },
  {
    type: 'h2',
    id: 'plurals',
    text: 'Plurals and ICU',
  },
  {
    type: 'p',
    text: 'Do not encode English pluralization in a single string (“1 item / {n} items”). Keep the CLDR or ICU shape your runtime expects (often one and other, sometimes zero, few, many). Localize does not interpret ICU or CLDR rules; a plural object is just nested keys you edit side by side.',
  },
  {
    type: 'h3',
    id: 'plurals-prefer',
    text: 'Prefer a plural object for each language',
  },
  {
    type: 'pre',
    text: `{
  "cart": {
    "itemCount": {
      "one": "{count} item",
      "other": "{count} items"
    }
  }
}`,
  },
  {
    type: 'h3',
    id: 'plurals-avoid',
    text: 'Avoid encoding English plural rules in one string',
  },
  {
    type: 'pre',
    text: `{
  "cart": {
    "itemCount": "1 item / {n} items"
  }
}`,
  },
  {
    type: 'p',
    text: 'Ship every plural category the target language needs. English one/other is incomplete for languages that also use few or many. Keep the count placeholder inside each form so the number can move with the noun.',
  },
  {
    type: 'h3',
    id: 'plurals-target',
    text: 'Prefer the extra categories a target language needs',
  },
  {
    type: 'pre',
    text: `{
  "cart": {
    "itemCount": {
      "one": "{count} element",
      "few": "{count} elementy",
      "many": "{count} elementów",
      "other": "{count} elementu"
    }
  }
}`,
  },
  {
    type: 'h2',
    id: 'gender-select',
    text: 'Gender, select, and agreement',
  },
  {
    type: 'p',
    text: 'Do not paper over agreement with English shortcuts such as “he/she”, “(s)”, or “his/her”. Those forms do not travel. Use the select or gender shape your runtime expects, or split the sentence into keys that each language can phrase on its own.',
  },
  {
    type: 'h3',
    id: 'gender-prefer',
    text: 'Prefer select branches each language can phrase',
  },
  {
    type: 'pre',
    text: `{
  "profile": {
    "invited": {
      "male": "{name} accepted his invite.",
      "female": "{name} accepted her invite.",
      "other": "{name} accepted their invite."
    }
  }
}`,
  },
  {
    type: 'h3',
    id: 'gender-avoid',
    text: 'Avoid English agreement shortcuts in one string',
  },
  {
    type: 'pre',
    text: `{
  "profile": {
    "invited": "{name} accepted his/her invite.",
    "items": "{count} item(s)"
  }
}`,
  },
  {
    type: 'p',
    text: 'Localize stores those branches as nested keys. It does not evaluate ICU select. Give translators the surrounding UI context: a short button label and a full sentence that happens to share English wording still need separate keys.',
  },
  {
    type: 'h2',
    id: 'links-markup',
    text: 'Links, markup, and full sentences',
  },
  {
    type: 'p',
    text: 'Keep a sentence intact when it wraps a link, a bold term, or a product name. Splitting “Read the {docs} before you continue” into three keys forces every language into English word order.',
  },
  {
    type: 'h3',
    id: 'links-prefer',
    text: 'Prefer one sentence with a link slot',
  },
  {
    type: 'pre',
    text: `{
  "continue": "Read the {docs} before you continue.",
  "docsLink": "billing docs"
}`,
  },
  {
    type: 'h3',
    id: 'links-avoid',
    text: 'Avoid splitting the sentence around the link',
  },
  {
    type: 'pre',
    text: `{
  "continuePrefix": "Read the",
  "continueLink": "docs",
  "continueSuffix": "before you continue.",
  "clickHere": "Click here"
}`,
  },
  {
    type: 'ul',
    items: [
      'Prefer a full message with a placeholder or a rich-text slot your library already supports.',
      'If tags must live in the string, keep the same tag names and order of meaning in every locale. Broken markup is hard to spot in a translation table.',
      'Write link text that still makes sense out of context. “Read the billing docs” localizes more reliably than “Click here”.',
      'Keep product names, SKUs, and code identifiers as values or placeholders when they must stay untranslated.',
    ],
  },
  {
    type: 'h3',
    id: 'links-reorder-prefer',
    text: 'Prefer letting the target locale move the link',
  },
  {
    type: 'pre',
    text: `{
  "continue": "Avant de continuer, lisez les {docs}.",
  "docsLink": "docs de facturation"
}`,
  },
  {
    type: 'h3',
    id: 'links-reorder-avoid',
    text: 'Avoid locking the English word order in the target file',
  },
  {
    type: 'pre',
    text: `{
  "continuePrefix": "Lisez les",
  "continueLink": "docs",
  "continueSuffix": "avant de continuer."
}`,
  },
  {
    type: 'h3',
    id: 'markup-prefer',
    text: 'Prefer the same tag names in every locale',
  },
  {
    type: 'pre',
    text: `// en.json
{
  "terms": "By continuing you agree to the <terms>Terms of Service</terms>."
}

// fr.json
{
  "terms": "En continuant, vous acceptez les <terms>Conditions d’utilisation</terms>."
}`,
  },
  {
    type: 'h3',
    id: 'markup-avoid',
    text: 'Avoid translating, renaming, or breaking tags',
  },
  {
    type: 'pre',
    text: `// en.json
{
  "terms": "By continuing you agree to the <terms>Terms of Service</a>."
}

// fr.json
{
  "terms": "En continuant, vous acceptez les <conditions>Conditions d’utilisation</conditions>."
}`,
  },
  {
    type: 'h3',
    id: 'product-prefer',
    text: 'Prefer a placeholder for an untranslated product name',
  },
  {
    type: 'pre',
    text: `{
  "invite": "Invite a teammate to {product}.",
  "skuHint": "Use code {sku} at checkout."
}`,
  },
  {
    type: 'h3',
    id: 'product-avoid',
    text: 'Avoid baking product names and SKUs into every sentence',
  },
  {
    type: 'pre',
    text: `{
  "invite": "Invite a teammate to Localize.",
  "skuHint": "Use code SAVE20 at checkout."
}`,
  },
  {
    type: 'h2',
    id: 'source-locale',
    text: 'Source locale and completeness',
  },
  {
    type: 'ul',
    items: [
      'Pick one source locale and add new keys there first. Copy the key tree into the other files, then translate the values.',
      'Leave a target value empty until it is translated. Pasting the English sentence into fr.json makes the file look complete while the UI still shows English. Localize treats blank or whitespace-only strings as missing.',
      'Do not delete a key from the source file and leave it behind in other locales. Orphan keys drift until someone notices them in a compare.',
      'When source copy changes meaning, update the other locales too. An unchanged translation of an old sentence is a silent bug.',
      'Fallback to the source language is a runtime choice. Shipped catalogs should still contain every key you expect users to see.',
    ],
  },
  {
    type: 'h3',
    id: 'source-prefer',
    text: 'Prefer an empty value until the string is translated',
  },
  {
    type: 'pre',
    text: `{
  "checkout": {
    "submit": ""
  }
}`,
  },
  {
    type: 'h3',
    id: 'source-avoid',
    text: 'Avoid pasting the source sentence into another locale',
  },
  {
    type: 'pre',
    text: `{
  "checkout": {
    "submit": "Pay now"
  }
}`,
  },
  {
    type: 'p',
    text: 'The empty value is fr.json waiting for a translation. The copied “Pay now” value looks complete in Localize, and Missing only will not flag it.',
  },
  {
    type: 'h3',
    id: 'source-meaning-prefer',
    text: 'Prefer updating every locale when the source meaning changes',
  },
  {
    type: 'pre',
    text: `// en.json
{
  "checkout": { "submit": "Confirm payment" }
}

// fr.json
{
  "checkout": { "submit": "Confirmer le paiement" }
}`,
  },
  {
    type: 'h3',
    id: 'source-meaning-avoid',
    text: 'Avoid leaving the old translation after the source copy changes',
  },
  {
    type: 'pre',
    text: `// en.json
{
  "checkout": { "submit": "Confirm payment" }
}

// fr.json
{
  "checkout": { "submit": "Payer" }
}`,
  },
  {
    type: 'h2',
    id: 'file-layout',
    text: 'File and language layout',
  },
  {
    type: 'ul',
    items: [
      'One locale per file. Use BCP-47 names Localize can detect: en.json, fr-CA.json, locales/de/translation.json.',
      'Keep the same key tree in every language. A key that exists only in en.json is missing in the others, which is what the workspace Missing only filter reports.',
      'Do not mix languages in one file. A catalog that nests en and fr as sibling objects is two locales in one tree and will not detect as separate languages.',
      'Treat regional and script variants as separate catalogs when the copy differs: pt-BR and pt-PT, zh-Hans and zh-Hant. A shared “Portuguese” or “Chinese” file hides real wording differences.',
      'Split large apps by namespace files (common.json, checkout.json) only when every language uses the same filenames. Localize can open several files for one language; the table then labels columns with the filename.',
      'YAML follows the same layout: a mapping per locale file. Comments are not preserved on export.',
    ],
  },
  {
    type: 'h3',
    id: 'layout-prefer',
    text: 'Prefer one locale per file',
  },
  {
    type: 'pre',
    text: `{
  "checkout": {
    "submit": "Payer"
  }
}`,
  },
  {
    type: 'h3',
    id: 'layout-avoid',
    text: 'Avoid nesting languages as sibling objects',
  },
  {
    type: 'pre',
    text: `{
  "en": {
    "checkout": { "submit": "Pay now" }
  },
  "fr": {
    "checkout": { "submit": "Payer" }
  }
}`,
  },
  {
    type: 'h3',
    id: 'layout-region-prefer',
    text: 'Prefer separate catalogs when regional copy differs',
  },
  {
    type: 'pre',
    text: `// pt-BR.json
{
  "cart": { "add": "Adicionar ao carrinho" }
}

// pt-PT.json
{
  "cart": { "add": "Adicionar ao cesto" }
}`,
  },
  {
    type: 'h3',
    id: 'layout-region-avoid',
    text: 'Avoid one generic language file for two regions',
  },
  {
    type: 'pre',
    text: `// pt.json used for both Brazil and Portugal
{
  "cart": { "add": "Adicionar ao carrinho" }
}`,
  },
  {
    type: 'h3',
    id: 'layout-namespace-prefer',
    text: 'Prefer the same namespace filenames in every language',
  },
  {
    type: 'pre',
    text: `locales/en/common.json
locales/en/checkout.json
locales/fr/common.json
locales/fr/checkout.json`,
  },
  {
    type: 'h3',
    id: 'layout-namespace-avoid',
    text: 'Avoid mismatched namespace files across languages',
  },
  {
    type: 'pre',
    text: `locales/en/common.json
locales/en/checkout.json
locales/fr/messages.json`,
  },
  {
    type: 'h2',
    id: 'rtl',
    text: 'RTL and mixed-direction text',
  },
  {
    type: 'p',
    text: 'Arabic, Hebrew, Persian, Urdu, and similar locales need the runtime to set document direction. Catalogs should carry the translated sentence and leave layout to CSS and the dir attribute.',
  },
  {
    type: 'ul',
    items: [
      'Keep punctuation inside the message so each language can place it correctly. Do not append a colon or ellipsis in code after a translated label.',
      'Leave Latin product names, URLs, and numbers as they are unless the locale has a real localized form. The Unicode bidirectional algorithm handles most mixed runs when the surrounding text is translated.',
      'Avoid directional arrows and “left/right” in copy when the control is mirrored in RTL. Prefer “previous/next” or “start/end”.',
      'Localize sets dir on value cells from the language code (ar, he, fa, ur, and related prefixes). That helps editing; the app runtime still owns page direction.',
    ],
  },
  {
    type: 'h3',
    id: 'rtl-prefer',
    text: 'Prefer copy that still works when the UI is mirrored',
  },
  {
    type: 'pre',
    text: `{
  "pager": {
    "previous": "Previous",
    "next": "Next"
  },
  "emailLabel": "Email: {email}"
}`,
  },
  {
    type: 'h3',
    id: 'rtl-avoid',
    text: 'Avoid directional chrome and punctuation glued in code',
  },
  {
    type: 'pre',
    text: `{
  "pager": {
    "previous": "← Back",
    "next": "Forward →"
  },
  "emailLabel": "Email"
}`,
  },
  {
    type: 'h3',
    id: 'rtl-bidi-prefer',
    text: 'Prefer a translated sentence around Latin names and numbers',
  },
  {
    type: 'pre',
    text: `{
  "openApp": "افتح {product} للمتابعة.",
  "orderTotal": "الإجمالي: {amount}"
}`,
  },
  {
    type: 'h3',
    id: 'rtl-bidi-avoid',
    text: 'Avoid hardcoded LTR order and English leftovers',
  },
  {
    type: 'pre',
    text: `{
  "openApp": "Open Localize للمتابعة.",
  "orderTotal": "Total: {amount}"
}`,
  },
  {
    type: 'h2',
    id: 'length-whitespace',
    text: 'Length, whitespace, and layout',
  },
  {
    type: 'ul',
    items: [
      'Expect translated UI strings to grow. German, Finnish, and many other locales often run longer than English. Design buttons and table cells for expansion.',
      'Keep padding, alignment, and truncation in CSS. Leading or trailing spaces in a locale value are fragile and Localize treats a whitespace-only string as missing.',
      'Avoid hard line breaks that exist only to wrap an English layout. Translators need a sentence they can reflow.',
      'Do not rely on CSS text-transform: uppercase for meaning. Some scripts have no case, and uppercase can change letter forms or overflow the control.',
      'Keep terminology consistent: one product term, one translation. A short glossary in the source locale prevents “cart”, “bag”, and “basket” from drifting apart.',
    ],
  },
  {
    type: 'h3',
    id: 'length-prefer',
    text: 'Prefer a clean sentence the layout can wrap',
  },
  {
    type: 'pre',
    text: `{
  "save": "Save changes",
  "cart": "Add to cart"
}`,
  },
  {
    type: 'h3',
    id: 'length-avoid',
    text: 'Avoid padding, hard wraps, and mixed product terms',
  },
  {
    type: 'pre',
    text: `{
  "save": " Save changes ",
  "cart": "Add to bag",
  "hint": "Save your work\\nbefore you leave this page"
}`,
  },
  {
    type: 'h3',
    id: 'length-expand-prefer',
    text: 'Prefer full translated labels that the layout can grow to fit',
  },
  {
    type: 'pre',
    text: `{
  "save": "Änderungen speichern",
  "notifications": "Benachrichtigungseinstellungen"
}`,
  },
  {
    type: 'h3',
    id: 'length-expand-avoid',
    text: 'Avoid truncating copy inside the locale file',
  },
  {
    type: 'pre',
    text: `{
  "save": "Änderungen speich…",
  "notifications": "Benachrichtig…"
}`,
  },
  {
    type: 'h2',
    id: 'extract-strings',
    text: 'Extract every user-facing string',
  },
  {
    type: 'p',
    text: 'Catalogs should include every string a person can read, hear, or tab to. Hardcoded copy in components never appears in Localize, so missing-key stats cannot find it.',
  },
  {
    type: 'ul',
    items: [
      'Buttons, headings, empty states, toasts, validation errors, and confirmation dialogs.',
      'Document titles, meta descriptions you ship in the UI, image alt text, and aria-label values.',
      'Emails, notifications, and server messages that the product shows to a user.',
      'Plural, gender, and placeholder variants of those strings, using the same keys in every locale.',
    ],
  },
  {
    type: 'h3',
    id: 'extract-prefer',
    text: 'Prefer catalog keys for visible and assistive copy',
  },
  {
    type: 'pre',
    text: `{
  "checkout": {
    "submit": "Pay now",
    "empty": "Your cart is empty.",
    "submitAria": "Pay for the items in your cart"
  }
}`,
  },
  {
    type: 'h3',
    id: 'extract-avoid',
    text: 'Avoid leaving UI copy only in application code',
  },
  {
    type: 'pre',
    text: `// App code, not a locale file
<button aria-label="Pay for the items in your cart">
  Pay now
</button>`,
  },
  {
    type: 'h3',
    id: 'extract-errors-prefer',
    text: 'Prefer catalog keys for errors, alt text, and email copy',
  },
  {
    type: 'pre',
    text: `{
  "errors": {
    "cardDeclined": "The card was declined. Try another card."
  },
  "logoAlt": "Localize logo",
  "inviteEmail": {
    "subject": "You are invited to {project}",
    "body": "{name} invited you to edit translations."
  }
}`,
  },
  {
    type: 'h3',
    id: 'extract-errors-avoid',
    text: 'Avoid hardcoded errors, alt text, and notification strings',
  },
  {
    type: 'pre',
    text: `// App code, not a locale file
throw new Error("The card was declined. Try another card.")
<img alt="Localize logo" />
sendEmail({ subject: "You are invited to Acme" })`,
  },
  {
    type: 'h2',
    id: 'what-not-to-store',
    text: 'What not to store as translations',
  },
  {
    type: 'ul',
    items: [
      'Lists of messages as JSON arrays. Localize treats arrays as a single leaf; you cannot edit, miss, or compare items as separate keys. Use a nested object with stable ids instead.',
      'Dates, numbers, currency, units, and relative time. Format those with Intl (or your library’s formatter), not with hand-written locale strings.',
      'Secrets, tokens, or environment-specific URLs. Locale files are copied, shared, and committed.',
      'HTML when the runtime can compose markup around a plain string. Tags inside translations are easy to break and hard to review in a table.',
      'CSS class names, icon ids, route paths, and analytics event names. Those belong in application code.',
      'Machine-translated text that nobody reviewed. It can fill a file and still ship the wrong tone, gender, or product term.',
    ],
  },
  {
    type: 'h3',
    id: 'arrays-prefer',
    text: 'Prefer nested ids for a list of messages',
  },
  {
    type: 'pre',
    text: `{
  "onboarding": {
    "steps": {
      "create": "Create a project",
      "invite": "Invite a teammate"
    }
  },
  "invoiceDue": "Due {date}"
}`,
  },
  {
    type: 'h3',
    id: 'arrays-avoid',
    text: 'Avoid arrays and hand-formatted dates',
  },
  {
    type: 'pre',
    text: `{
  "onboarding": {
    "steps": ["Create a project", "Invite a teammate"]
  },
  "invoiceDue": "Due 01/02/2027"
}`,
  },
  {
    type: 'h3',
    id: 'secrets-prefer',
    text: 'Prefer user-facing copy only',
  },
  {
    type: 'pre',
    text: `{
  "support": {
    "contact": "Contact support",
    "hours": "We reply within one business day."
  }
}`,
  },
  {
    type: 'h3',
    id: 'secrets-avoid',
    text: 'Avoid secrets, routes, and CSS class names in locale files',
  },
  {
    type: 'pre',
    text: `{
  "apiToken": "sk_live_51H...",
  "checkoutRoute": "/checkout",
  "saveButtonClass": "btn-primary"
}`,
  },
  {
    type: 'h2',
    id: 'in-localize',
    text: 'Using this in Localize',
  },
  {
    type: 'ul',
    items: [
      '[Getting started](/docs/getting-started): import locale files and open a workspace.',
      'Outline view: add, rename, or remove nested keys so the tree stays grouped.',
      'Missing only: fill gaps when one locale lags the source tree. Blank values count as missing; copied source sentences do not.',
      'Search values to find leftover source-language sentences or a renamed placeholder.',
      'RTL languages set dir on value cells from the language code.',
      '[Comparing translations](/docs/comparing-translations): catch structural drift between snapshots (keys added, removed, or values changed).',
      'Export JSON or YAML and commit the files; Localize does not sync with git for you.',
      '[i18n AI skill](/docs/i18n-skill): copy SKILL.md and paste it into a chat, or save it as a Cursor skill.',
    ],
  },
]

export const DOCS_I18N_SKILL_BLOCKS: ContentBlock[] = [
  {
    type: 'p',
    text: 'This page is the copy-paste source for the Localize i18n best-practices agent skill. Copy SKILL.md into a chat, or save the files as a Cursor / Grok Build skill. The same rules are explained with Prefer / Avoid samples on [i18n best practices](/docs/i18n-best-practices).',
  },
  {
    type: 'callout',
    text: 'Copy SKILL.md first. That file includes the core rules and a few Prefer / Avoid samples. Add examples.md when you want the full JSON set.',
  },
  {
    type: 'h2',
    id: 'copy-paste',
    text: 'Copy and paste',
  },
  {
    type: 'ol',
    items: [
      'Click Copy on SKILL.md below.',
      'Paste it into your coding agent chat, or save it as SKILL.md in a skill folder.',
      'Copy examples.md if you also want the full Prefer / Avoid JSON set.',
    ],
  },
  {
    type: 'copy',
    id: 'skill-md',
    label: 'Copy SKILL.md',
    filename: 'SKILL.md',
    href: '/skills/i18n-best-practices/SKILL.md',
    text: I18N_SKILL_MD,
  },
  {
    type: 'copy',
    id: 'examples-md',
    label: 'Copy examples.md',
    filename: 'examples.md',
    href: '/skills/i18n-best-practices/examples.md',
    text: I18N_SKILL_EXAMPLES_MD,
  },
  {
    type: 'h2',
    id: 'install',
    text: 'Install as a skill',
  },
  {
    type: 'ul',
    items: [
      'Project skill: save the files in `.cursor/skills/i18n-best-practices/` with `SKILL.md` at the folder root.',
      'Personal skill on Windows: `%USERPROFILE%/.cursor/skills/i18n-best-practices/`.',
      'Personal skill on macOS or Linux: `~/.cursor/skills/i18n-best-practices/`.',
      'Keep `SKILL.md` and `examples.md` together so the agent can open the samples.',
    ],
  },
  {
    type: 'copy',
    id: 'install-md',
    label: 'Copy INSTALL.md',
    filename: 'INSTALL.md',
    href: '/skills/i18n-best-practices/INSTALL.md',
    text: I18N_SKILL_INSTALL_MD,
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
