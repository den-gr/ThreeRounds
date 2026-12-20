// The page's life (TECHNICAL §7): tells the app when the page goes to the background (screen
// locked, another app or tab, the page closing) and when it comes back, and can reload it.
// Both hidden events are listened to, because on phones `pagehide` is sometimes the only one fired.

/** Calls `callback` every time the page is hidden. Returns a function that stops listening. */
export function onPageHidden(callback: () => void): () => void {
  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') callback()
  }
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('pagehide', callback)
  return () => {
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('pagehide', callback)
  }
}

/**
 * Calls `callback` every time the page is shown again: back from the background, or brought back
 * by Back / Forward from the browser's memory just as it was left (`pageshow` with `persisted`).
 * Returns a function that stops listening.
 */
export function onPageShown(callback: () => void): () => void {
  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') callback()
  }
  const onPageShow = (event: PageTransitionEvent) => {
    if (event.persisted) callback()
  }
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('pageshow', onPageShow)
  return () => {
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('pageshow', onPageShow)
  }
}

/** Loads the page again from the start, as if the player had reloaded it. */
export function reloadPage(): void {
  location.reload()
}
