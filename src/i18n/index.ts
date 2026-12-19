// The translation helper (TECHNICAL §6.1): t('teams.defaultNameA'), t('turn.points', { count: 3 }).
// The current language is a Vue ref, so every text on screen updates when it changes.
import { readonly, ref } from 'vue'
import { DEFAULT_LOCALE, type Locale } from '@/config/locales.config'
import { en, type Translation } from './locales/en'

/** Every language's dictionary. A new language is added here and in locales.config.ts. */
export const dictionaries: Record<Locale, Translation> = { en }

/** A text with a singular and a plural form, chosen by the `count` placeholder. */
interface PluralText {
  one: string
  other: string
}

/** Every dot-separated path to a text in the dictionary, e.g. "teams.defaultNameA". */
type KeysOf<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string | PluralText
    ? `${Prefix}${K}`
    : KeysOf<T[K], `${Prefix}${K}.`>
}[keyof T & string]

export type TranslationKey = KeysOf<Translation>
export type TranslationParams = Record<string, string | number>

const currentLocale = ref<Locale>(DEFAULT_LOCALE)

/** The current UI language (read-only: change it with setLocale). */
export const locale = readonly(currentLocale)

export function setLocale(next: Locale): void {
  currentLocale.value = next
}

/** A language's own name ("English", "Italiano"), the same whatever the current language. */
export function localeName(code: Locale): string {
  return dictionaries[code].language.name
}

function lookup(dictionary: unknown, key: string): unknown {
  let node: unknown = dictionary
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined
    node = (node as Record<string, unknown>)[part]
  }
  return node
}

function isPluralText(value: unknown): value is PluralText {
  return typeof value === 'object' && value !== null && 'one' in value && 'other' in value
}

/** The text for `key` in the current language, falling back to English, never blank. */
export function t(key: TranslationKey, params: TranslationParams = {}): string {
  let value = lookup(dictionaries[currentLocale.value], key)
  if (value === undefined) value = lookup(en, key)

  let text: string
  if (typeof value === 'string') {
    text = value
  } else if (isPluralText(value)) {
    const rule = new Intl.PluralRules(currentLocale.value).select(Number(params.count ?? 0))
    text = rule === 'one' ? value.one : value.other
  } else {
    return key // unknown key: show it rather than nothing
  }
  return text.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in params ? String(params[name]) : placeholder,
  )
}
