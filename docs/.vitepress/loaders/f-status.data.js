// Data loader for /f/status: the dashboard body fragment copied in by scripts/sync-f-notebook.mjs.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const file = path.resolve(here, '../f-notebook/status.html')

const TAB_ORDER = ['reference', 'work', 'modules', 'ideas', 'parked', 'needs']

// Site-only presentation, applied here so it survives the next sync: drop the task-count grid and reorder the tabs.
function tidy(html) {
  return html
    .replace(/<div class=focus>.*?(?=<\/div>\s*<div class=fs-tabs>)/s, '')
    .replace(/(<div class=fs-tabs>)((?:<button [^>]*>[^<]*<\/button>)+)/, (_, open, buttons) => {
      const rank = b => TAB_ORDER.indexOf(b.match(/data-t=(\w+)/)[1])
      return open + buttons.match(/<button .*?<\/button>/g).sort((a, b) => rank(a) - rank(b)).join('')
    })
}

export default {
  watch: [file],
  load() {
    return fs.existsSync(file) ? tidy(fs.readFileSync(file, 'utf-8')) : ''
  }
}
