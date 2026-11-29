// Data loader for the /f/ open notebook: reads the manifest copied in by scripts/sync-f-notebook.mjs.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const manifest = path.resolve(here, '../f-notebook/manifest.json')

export default {
  watch: [manifest],
  load() {
    if (!fs.existsSync(manifest)) return []
    return JSON.parse(fs.readFileSync(manifest, 'utf-8'))
  }
}
