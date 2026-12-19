// Vite plugin: creates the module "virtual:pack-index", the list of every card pack WITHOUT its
// cards (id, name, card count…). Setup shows it right away; each pack's cards are a separate
// file, downloaded only when the pack is used (TECHNICAL §6.3). In dev it follows the pack files.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import type { Plugin } from 'vite'
import { toPackInfo, validatePack } from '../src/core/validation.ts'
import type { PackInfo } from '../src/core/types.ts'

const VIRTUAL_ID = 'virtual:pack-index'
// The "\0" prefix tells other plugins this module isn't a real file.
const RESOLVED_ID = `\0${VIRTUAL_ID}`
/** Where the packs live, relative to the project root. Also the start of each pack's path. */
const PACKS_DIR = 'src/packs'

export function packIndexPlugin(): Plugin {
  let root = process.cwd()

  return {
    name: 'three-rounds:pack-index',
    configResolved(config) {
      root = config.root
    },
    // Dev server: a pack file added or deleted (also a whole new language folder) rebuilds the
    // index and reloads the page, so the packs offered always match the files. Edits to a pack
    // are followed through addWatchFile below.
    configureServer(server) {
      const packsDir = join(root, PACKS_DIR)
      const onPackFileAddedOrDeleted = (file: string) => {
        // A pack is <language>/<file>.json, right inside src/packs/.
        const parts = relative(packsDir, file).split(sep)
        if (parts.length !== 2 || parts[0] === '..' || !file.endsWith('.json')) return
        const client = server.environments.client
        const index = client.moduleGraph.getModuleById(RESOLVED_ID)
        if (index) client.moduleGraph.invalidateModule(index)
        client.hot.send({ type: 'full-reload' })
      }
      server.watcher.on('add', onPackFileAddedOrDeleted)
      server.watcher.on('unlink', onPackFileAddedOrDeleted)
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined
      const index: PackInfo[] = []
      const packsDir = join(root, PACKS_DIR)

      for (const folder of readdirSync(packsDir, { withFileTypes: true })) {
        if (!folder.isDirectory()) continue
        const language = folder.name
        for (const file of readdirSync(join(packsDir, language))) {
          if (!file.endsWith('.json')) continue
          const filePath = join(packsDir, language, file)
          const source = `${language}/${file}`
          // Dev server: editing a pack file rebuilds the index.
          this.addWatchFile(filePath)

          let data: unknown
          try {
            data = JSON.parse(readFileSync(filePath, 'utf8'))
          } catch {
            this.warn(`Skipped card pack ${source}: not valid JSON`)
            continue
          }
          const { pack, errors } = validatePack(data, source)
          if (!pack) {
            this.warn(`Skipped card pack ${errors.join('; ')}`)
            continue
          }
          if (pack.language !== language) {
            this.warn(`Skipped card pack ${source}: "language" must match its folder "${language}"`)
            continue
          }
          index.push(toPackInfo(pack, `/${PACKS_DIR}/${language}/${file}`))
        }
      }
      return `export default ${JSON.stringify(index)}`
    },
  }
}
