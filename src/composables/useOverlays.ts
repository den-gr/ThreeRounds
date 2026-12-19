// The overlays and dialogs open on top of the screen (TECHNICAL §5): the ☰ menu, Tutorial, Settings,
// Practice, "Leave game?" and "End this game?". Local UI state of App.vue, never saved; also decides
// what the Back button does (§5.2).
import { readonly, ref, watch } from 'vue'
import { armBackGuard, disarmBackGuard } from '@/services/backGuard.service'
import { useGameStore } from '@/stores/game.store'

export type Overlay = 'menu' | 'tutorial' | 'settings' | 'practice'
export type Dialog = 'leaveGame' | 'endGame'

export function useOverlays() {
  const store = useGameStore()

  /** The open overlays, the top one last: closing Practice opened from the Tutorial shows it again. */
  const overlays = ref<Overlay[]>([])
  const dialog = ref<Dialog | null>(null)

  const isOpen = (overlay: Overlay) => overlays.value.includes(overlay)

  function openOverlay(overlay: Overlay): void {
    overlays.value = [...overlays.value, overlay]
  }

  function closeTopOverlay(): void {
    overlays.value = overlays.value.slice(0, -1)
  }

  /** From the ☰ menu: the menu closes, the chosen overlay opens in its place. */
  function openFromMenu(overlay: Overlay): void {
    overlays.value = [overlay]
  }

  function closeDialog(): void {
    dialog.value = null
  }

  function closeAll(): void {
    overlays.value = []
    dialog.value = null
  }

  /** End game in the menu: the menu closes and "End this game?" asks first. */
  function askEndGame(): void {
    overlays.value = []
    dialog.value = 'endGame'
  }

  /** Home from the menu or "Leave game?": the game stays saved. */
  function leaveGame(): void {
    closeAll()
    store.goHome()
  }

  /** "End this game?" confirmed: the game is deleted (GAMEPLAY §7). */
  function endGame(): void {
    closeAll()
    store.endGame()
  }

  /**
   * Back pressed: it closes what is on top (a dialog, then an overlay). With nothing open, Setup
   * and Game end go Home, and a game in progress asks "Leave game?" first.
   */
  function handleBack(): void {
    if (dialog.value) dialog.value = null
    else if (overlays.value.length > 0) closeTopOverlay()
    else if (store.screen === 'setup' || store.game?.phase === 'gameEnd') store.goHome()
    else dialog.value = 'leaveGame'
    updateBackGuard() // Back used up the guard: catch the next one too, if still needed
  }

  /** Back is caught outside Home, and on Home while an overlay is open (TECHNICAL §5.2). */
  function updateBackGuard(): void {
    if (store.screen !== 'home' || overlays.value.length > 0) armBackGuard(handleBack)
    else disarmBackGuard()
  }

  // A new screen starts with nothing on top of it.
  watch(() => store.screen, closeAll)
  watch([() => store.screen, () => overlays.value.length], updateBackGuard, { immediate: true })

  return {
    // Read-only for the template: only the functions below change them.
    dialog: readonly(dialog),
    isOpen,
    openOverlay,
    closeTopOverlay,
    openFromMenu,
    closeDialog,
    askEndGame,
    leaveGame,
    endGame,
  }
}
