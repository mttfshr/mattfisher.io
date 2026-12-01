// Data loader for the Live list on /f/: the cells in cells.json (copied in by scripts/sync-f-notebook.mjs).
// Cells are grouped and ordered as the f_modules menu is (c.menu comes from src/f_modules/menu.py via export_notebook.py).
// Same rule as f-notebook-paths.js: production shows only "seen" cells; dev shows all but parked.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Where repo files are linked to (the f_ repo is public).
const REPO = 'https://github.com/mttfshr/f_/blob/main/'
const here = path.dirname(fileURLToPath(import.meta.url))
const file = path.resolve(here, '../f-notebook/cells.json')
const manifestFile = path.resolve(here, '../f-notebook/manifest.json')

export default {
  watch: [file, manifestFile],
  load() {
    if (!fs.existsSync(file)) return []
    // The cell's own reference/note slug wins, else the module name (f_<module>.md); a link is offered only when the note is on the site (same test as the cell page).
    const known = new Set(fs.existsSync(manifestFile)
      ? JSON.parse(fs.readFileSync(manifestFile, 'utf-8')).map(e => `${e.kind}/${e.slug}`) : [])
    const prod = process.env.NODE_ENV === 'production'
    return Object.values(JSON.parse(fs.readFileSync(file, 'utf-8')))
      .filter(c => c.status !== 'parked' && (!prod || c.status === 'seen'))
      .map(c => ({ id: c.id, module: c.module, title: c.title, desc: c.desc || '', status: c.status, menu: c.menu,
        reference: [c.reference, c.module].find(x => x && known.has(`reference/${x}`)) || null,
        patcher: REPO + c.repo.patcher,
        mirrors: c.repo.mirrors.map(m => ({ name: m.split('/').pop(), url: REPO + m })),
        note: [c.note, c.module].find(x => x && known.has(`ideas/${x}`)) || null }))
      .sort((a, b) => a.menu.order - b.menu.order || a.id.localeCompare(b.id))
  }
}
