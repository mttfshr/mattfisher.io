// Data loader for /f/status: the dashboard body fragment copied in by scripts/sync-f-notebook.mjs.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const file = path.resolve(here, '../f-notebook/status.html')

export default {
  watch: [file],
  load() {
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf-8') : ''
  }
}
