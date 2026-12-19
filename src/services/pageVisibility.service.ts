// Tells the app when the page goes to the background: screen locked, another app or tab, or the
// page closing (TECHNICAL §7.2). Both events are listened to, because on phones `pagehide` is
// sometimes the only one that fires.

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
