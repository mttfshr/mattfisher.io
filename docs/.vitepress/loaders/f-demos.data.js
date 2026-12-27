// Data loader for /f/demos: the Max demo patches, copied in by scripts/sync-f-notebook.mjs.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const demos = path.resolve(here, '../f-notebook/demos.json')

export default {
  watch: [demos],
  load() {
    if (!fs.existsSync(demos)) return []
    return JSON.parse(fs.readFileSync(demos, 'utf-8'))
  }
}
