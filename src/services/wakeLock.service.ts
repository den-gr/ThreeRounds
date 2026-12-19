// Keeps the screen on during a turn (TECHNICAL §8), with the Screen Wake Lock API. The phone drops
// the lock when the page is hidden, so it's asked for again when the page comes back. Fails
// silently where the API is missing.

let wanted = false
let lock: WakeLockSentinel | null = null
let listening = false

async function requestLock(): Promise<void> {
  if (!wanted || lock || !('wakeLock' in navigator) || document.visibilityState !== 'visible') {
    return
  }
  try {
    const sentinel = await navigator.wakeLock.request('screen')
    if (wanted) {
      lock = sentinel
      sentinel.addEventListener('release', () => {
        if (lock === sentinel) lock = null
      })
    } else {
      void sentinel.release() // no longer wanted while the request was on its way
    }
  } catch {
    // Refused (e.g. battery saver): the screen may dim, nothing else changes.
  }
}

/** Screen stays on until allowScreenOff(). */
export function keepScreenOn(): void {
  wanted = true
  if (!listening) {
    listening = true
    document.addEventListener('visibilitychange', () => void requestLock())
  }
  void requestLock()
}

export function allowScreenOff(): void {
  wanted = false
  void lock?.release().catch(() => undefined)
  lock = null
}
