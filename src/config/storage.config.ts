// localStorage keys (TECHNICAL §7.1). Renaming a key loses what players saved under the old one.
export const STORAGE_KEYS = {
  /** The game in progress, with the app version that saved it. Deleted when the game ends. */
  game: 'three-rounds.game',
  /** Settings and last setup choices. Kept forever. */
  settings: 'three-rounds.settings',
} as const
