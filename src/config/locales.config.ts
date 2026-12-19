// UI languages the app supports (TECHNICAL §6.1). Adding one: see docs/CONTENT.md §3.
export const SUPPORTED_LOCALES = ['en', 'it'] as const

export type Locale = (typeof SUPPORTED_LOCALES)[number]

/** Used when nothing else fits; also the fallback language for texts and card packs. */
export const DEFAULT_LOCALE: Locale = 'en'

export function isSupportedLocale(value: unknown): value is Locale {
  return SUPPORTED_LOCALES.some((locale) => locale === value)
}
