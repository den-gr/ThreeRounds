// The app's semantic version (TECHNICAL §10, App version). It comes from package.json at build
// time; a saved game from any other version is not loaded (TECHNICAL §7.1).
export const APP_VERSION: string = __APP_VERSION__

/** Marks the extra browser history entry that catches the Back button (TECHNICAL §5.2). */
export const BACK_GUARD_STATE_KEY = 'threeRoundsBackGuard'
