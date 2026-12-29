const ISO_639_1 =
  'aa ab ae af ak am an ar as av ay az ba be bg bh bi bm bn bo br bs ca ce ch co cr cs cu cv cy ' +
  'da de dv dz ee el en eo es et eu fa ff fi fj fo fr fy ga gd gl gn gu gv ha he hi ho hr ht hu hy hz ' +
  'ia id ie ig ii ik io is it iu ja jv ka kg ki kj kk kl km kn ko kr ks ku kv kw ky ' +
  'la lb lg li ln lo lt lu lv mg mh mi mk ml mn mr ms mt my na nb nd ne ng nl nn no nr nv ny ' +
  'oc oj om or os pa pi pl ps pt qu rm rn ro ru rw sa sc sd se sg si sk sl sm sn so sq sr ss st su sv sw ' +
  'ta te tg th ti tk tl tn to tr ts tt tw ty ug uk ur uz ve vi vo wa wo xh yi yo za zh zu'

// Legacy and commonly used three-letter codes seen in locale files.
const EXTRA_CODES = 'iw ast ceb ckb fil gsw haw hmn kok nds yue zgh'

const KNOWN_CODES = new Set(`${ISO_639_1} ${EXTRA_CODES}`.split(' '))

const SCRIPTS = new Set(['latn', 'cyrl', 'hans', 'hant', 'arab', 'deva', 'hebr', 'ethi', 'mong', 'tfng'])

// Codes that are also everyday words; only trusted inside a longer name next to a locale keyword.
const AMBIGUOUS_TOKENS = new Set(
  'aa am an as be bi bo ca co ee ha he hi ho id ii in io is it la li me mi my na no om or os pi so st te to tw yo'.split(' '),
)

const LOCALE_KEYWORDS = new Set(
  'app i18n l10n lang langs language locale locales message messages msg strings text texts trans translation translations'.split(' '),
)

const LOCALE_PATTERN = /^([a-z]{2,3})(?:[-_]([a-z]{4}))?(?:[-_]([a-z]{2}|\d{3}))?$/i

let namesToCodes: Map<string, string> | null = null

function codeFromName(name: string): string {
  if (!namesToCodes) {
    namesToCodes = new Map()
    try {
      const display = new Intl.DisplayNames(['en'], { type: 'language', fallback: 'none' })
      for (const code of ISO_639_1.split(' ')) {
        const label = display.of(code)?.toLowerCase()
        if (label && !namesToCodes.has(label)) namesToCodes.set(label, code)
      }
    } catch {
      // Language names are optional; codes still work without Intl data.
    }
  }
  return namesToCodes.get(name.toLowerCase()) ?? ''
}

function exactCode(segment: string): string {
  const match = LOCALE_PATTERN.exec(segment)
  if (!match) return ''
  const [, primary, script] = match
  if (!KNOWN_CODES.has(primary!.toLowerCase())) return ''
  if (script && !SCRIPTS.has(script.toLowerCase())) return ''
  return segment.replace(/_/g, '-')
}

function exactLanguage(segment: string): string {
  return exactCode(segment) || codeFromName(segment)
}

function embeddedLanguage(base: string): string {
  const parts = base.split(/[._\s-]+/).filter(Boolean)
  if (parts.length < 2) return ''
  const hasKeyword = parts.some((p) => LOCALE_KEYWORDS.has(p.toLowerCase()))
  const accept = (candidate: string) => {
    const code = exactLanguage(candidate)
    if (!code) return ''
    return hasKeyword || !AMBIGUOUS_TOKENS.has(code.toLowerCase()) ? code : ''
  }
  const tail = (n: number) => (parts.length > n ? accept(parts.slice(-n).join('-')) : '')
  const head = (n: number) => (parts.length > n ? accept(parts.slice(0, n).join('-')) : '')
  return tail(3) || tail(2) || tail(1) || head(2) || head(1)
}

export function splitPath(path: string): string[] {
  return path.split(/[/\\]/).filter(Boolean)
}

export function baseName(path: string): string {
  return splitPath(path).pop() ?? path
}

export function languageFromFolderName(folder: string): string {
  return exactLanguage(folder)
}

/**
 * Finds the language for a file from its name or its closest parent folders.
 * Returns an empty string when no known language is found.
 */
export function detectLanguageFromFilename(filename: string): string {
  const segments = splitPath(filename)
  const base = (segments.pop() ?? '').replace(/\.(json|ya?ml)$/i, '')
  const [parent, grandparent] = segments.reverse()
  return (
    (parent && exactLanguage(parent)) ||
    exactLanguage(base) ||
    (grandparent && exactLanguage(grandparent)) ||
    embeddedLanguage(base) ||
    ''
  )
}
