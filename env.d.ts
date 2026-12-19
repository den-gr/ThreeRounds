// Type declarations for things Vite provides at build time: import.meta.glob and asset imports,
// the app version, and the card pack index from vite-plugins/packIndex.plugin.ts.
/// <reference types="vite/client" />

/** The app version from package.json (vite.config.ts → define). Read it via src/config/app.config.ts. */
declare const __APP_VERSION__: string

declare module 'virtual:pack-index' {
  import type { PackInfo } from '@/core/types'
  const packIndex: PackInfo[]
  export default packIndex
}
