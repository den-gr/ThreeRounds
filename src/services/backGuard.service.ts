// Back button guard (TECHNICAL §5.2). Outside Home, one extra browser history entry catches the
// phone's Back gesture, so the app can react (go Home, ask "Leave game?") instead of leaving the site.
import { BACK_GUARD_STATE_KEY } from '@/config/app.config'

let onBack: (() => void) | null = null
let listening = false
/** Set while we remove our own entry, so that Back isn't mistaken for the player's. */
let ignoreNextPop = false

/** True when the current history entry is our extra entry (also after a page reload). */
function guardIsOnTop(): boolean {
  const state: unknown = history.state
  return typeof state === 'object' && state !== null && BACK_GUARD_STATE_KEY in state
}

function handlePopState(): void {
  if (ignoreNextPop) {
    ignoreNextPop = false
    return
  }
  // The player pressed Back: our entry is gone. The callback decides what happens next,
  // and calls armBackGuard again if Back must stay caught.
  onBack?.()
}

function listen(): void {
  if (listening) return
  window.addEventListener('popstate', handlePopState)
  listening = true
}

/** Catch the next Back press and call `callback` instead of leaving the page. */
export function armBackGuard(callback: () => void): void {
  listen()
  onBack = callback
  if (!guardIsOnTop()) history.pushState({ [BACK_GUARD_STATE_KEY]: true }, '')
}

/** Back works normally again (on Home): our extra entry is removed. */
export function disarmBackGuard(): void {
  listen() // the removal below fires a popstate event that must be ignored
  onBack = null
  if (guardIsOnTop()) {
    ignoreNextPop = true
    history.back()
  }
}
