const RTL_PREFIXES = ['ar', 'he', 'fa', 'ur', 'yi', 'ps', 'sd', 'ug']

export function getTextDirection(languageCode: string): 'ltr' | 'rtl' | 'auto' {
  const primary = languageCode.split(/[-_]/)[0]?.toLowerCase() ?? ''
  if (RTL_PREFIXES.includes(primary)) return 'rtl'
  if (!primary || primary === 'und') return 'auto'
  return 'ltr'
}