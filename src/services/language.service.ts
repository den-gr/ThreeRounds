// The phone's languages and the page's language (TECHNICAL §6): the app picks its first UI language
// from the phone's list, and tells the browser which language the page is in (for screen readers).

/** The phone's languages, most preferred first ("it-IT", "en-US"…). Empty if unknown. */
export function phoneLanguages(): readonly string[] {
  if (typeof navigator === 'undefined') return []
  if (navigator.languages?.length) return navigator.languages
  return navigator.language ? [navigator.language] : []
}

/** Sets the language of the page (`<html lang>`). */
export function setPageLanguage(code: string): void {
  if (typeof document !== 'undefined') document.documentElement.lang = code
}
