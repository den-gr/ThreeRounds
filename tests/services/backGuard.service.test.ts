// Tests for services/backGuard.service.ts (TECHNICAL §5.2), with a fake browser history:
// Back is caught outside Home, and works normally again on Home.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BACK_GUARD_STATE_KEY } from '@/config/app.config'

/** A tiny stand-in for the browser's history: a list of entries and a position in it. */
function createFakeBrowser(entries: unknown[] = [null]) {
  let index = entries.length - 1
  const popListeners: (() => void)[] = []
  return {
    history: {
      get state() {
        return entries[index]
      },
      pushState(state: unknown) {
        entries.splice(index + 1)
        entries.push(state)
        index++
      },
      back() {
        if (index === 0) return // a real browser would leave the site here
        index--
        popListeners.forEach((listener) => listener())
      },
    },
    window: {
      addEventListener(type: string, listener: () => void) {
        if (type === 'popstate') popListeners.push(listener)
      },
    },
    get entryCount() {
      return entries.length
    },
    get position() {
      return index
    },
  }
}

type FakeBrowser = ReturnType<typeof createFakeBrowser>

/** A fresh copy of the service (it remembers its state between calls) on a fake browser. */
async function setUp(browser: FakeBrowser) {
  vi.stubGlobal('history', browser.history)
  vi.stubGlobal('window', browser.window)
  vi.resetModules()
  return import('@/services/backGuard.service')
}

let browser: FakeBrowser
beforeEach(() => {
  browser = createFakeBrowser()
})
afterEach(() => {
  vi.unstubAllGlobals()
})

describe('back guard', () => {
  it('adds one extra history entry, however often it is armed', async () => {
    const { armBackGuard } = await setUp(browser)
    armBackGuard(() => {})
    armBackGuard(() => {})
    expect(browser.entryCount).toBe(2)
    expect(browser.position).toBe(1)
  })

  it('calls the app instead of leaving the page when Back is pressed', async () => {
    const { armBackGuard } = await setUp(browser)
    const onBack = vi.fn(() => armBackGuard(onBack)) // like "Leave game?": keep catching Back
    armBackGuard(onBack)

    browser.history.back()
    expect(onBack).toHaveBeenCalledOnce()
    expect(browser.position).toBe(1) // re-armed: the next Back is caught too
    browser.history.back()
    expect(onBack).toHaveBeenCalledTimes(2)
  })

  it('removes its entry on Home without calling the app', async () => {
    const { armBackGuard, disarmBackGuard } = await setUp(browser)
    const onBack = vi.fn()
    armBackGuard(onBack)
    disarmBackGuard()
    expect(onBack).not.toHaveBeenCalled()
    expect(browser.position).toBe(0) // the next Back leaves the site, as normal
  })

  it('removes an entry left over from before a page reload', async () => {
    browser = createFakeBrowser([null, { [BACK_GUARD_STATE_KEY]: true }])
    const { armBackGuard, disarmBackGuard } = await setUp(browser)
    disarmBackGuard()
    expect(browser.position).toBe(0)

    // The removal's own event was ignored: a later real Back is still caught.
    const onBack = vi.fn()
    armBackGuard(onBack)
    browser.history.back()
    expect(onBack).toHaveBeenCalledOnce()
  })
})
