// Copies the f_ open-notebook export and self-hosted Pyodide into the site.
//   f_ export  (build/notebook_out/, from `build/py.sh build/export_notebook.py` in f_):
//       docs/.vitepress/f-notebook/{manifest.json,demos.json,notes/}   read by loaders at build time
//       docs/public/f-notebook/{cells.json,mirror/}         fetched by the worker in the browser
//       docs/public/f-notebook/map.html                     the idea map, a standalone page at /f-notebook/map.html
//       docs/.vitepress/f-notebook/status.html              the f_ review dashboard as a body fragment, shown at /f/status
//   Pyodide (npm `pyodide`, core files) -> docs/public/f-pyodide/, plus the numpy wheel from the
//       jsdelivr Pyodide mirror (the npm package does not carry wheels).
// All targets are gitignored. Tolerant: if the f_ repo is missing, existing copies are kept.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const fRepo = process.env.F_REPO || path.resolve(root, '../f_')
const src = path.join(fRepo, 'build/notebook_out')
const siteData = path.join(root, 'docs/.vitepress/f-notebook')
const pub = path.join(root, 'docs/public/f-notebook')
const pyDir = path.join(root, 'docs/public/f-pyodide')
const PYODIDE_VERSION = '314.0.8'
const NUMPY_WHEEL = 'numpy-2.4.6-cp314-cp314-pyemscripten_2026_0_wasm32.whl'

function copyDir(from, to) {
  fs.rmSync(to, { recursive: true, force: true })
  fs.cpSync(from, to, { recursive: true })
}

// 1. f_ export
if (fs.existsSync(path.join(fRepo, 'build/export_notebook.py'))) {
  try {
    execFileSync(path.join(fRepo, 'build/py.sh'), [path.join(fRepo, 'build/export_notebook.py')], { cwd: fRepo, stdio: 'inherit' })
  } catch (e) { console.warn('[f:sync] export failed, using the last copy if any') }
}
if (fs.existsSync(src)) {
  fs.mkdirSync(siteData, { recursive: true })
  fs.copyFileSync(path.join(src, 'manifest.json'), path.join(siteData, 'manifest.json'))
  fs.copyFileSync(path.join(src, 'listed.json'), path.join(siteData, 'listed.json'))
  copyDir(path.join(src, 'notes'), path.join(siteData, 'notes'))
  if (fs.existsSync(path.join(src, 'demos.json'))) fs.copyFileSync(path.join(src, 'demos.json'), path.join(siteData, 'demos.json'))
  fs.mkdirSync(pub, { recursive: true })
  fs.copyFileSync(path.join(src, 'cells.json'), path.join(pub, 'cells.json'))
  fs.copyFileSync(path.join(src, 'cells.json'), path.join(siteData, 'cells.json')) // read by the cell page loader
  if (fs.existsSync(path.join(src, 'status.html'))) fs.copyFileSync(path.join(src, 'status.html'), path.join(siteData, 'status.html'))
  // the idea map is a standalone page, so it gets the site header (SiteHeader.vue) written into it
  if (fs.existsSync(path.join(src, 'map.html'))) {
    const crumbs = '<nav aria-label="Breadcrumb" style="margin:0 32px;padding:12px 0;border-bottom:1px solid var(--line);font-size:16px;color:var(--ink2)">' +
      '<a href="/" style="color:inherit;text-decoration:none">Matt Fisher</a> &nbsp;/&nbsp; ' +
      '<a href="/" style="color:inherit;text-decoration:none">f_ notebook</a> &nbsp;/&nbsp; <span aria-current="page">Idea map</span></nav>'
    const map = fs.readFileSync(path.join(src, 'map.html'), 'utf-8')
    fs.writeFileSync(path.join(pub, 'map.html'), map.replace('<body>', `<body><style>#home{display:none!important}</style>${crumbs}`))
  }
  fs.rmSync(path.join(pub, 'dashboard.html'), { force: true }) // the old static copy
  copyDir(path.join(src, 'mirror'), path.join(pub, 'mirror'))
  console.log('[f:sync] notebook content copied from', src)
} else {
  console.warn('[f:sync] no export at', src, '(set F_REPO); keeping existing copies')
}

// 2. Pyodide core from node_modules
const core = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']
const pkg = path.join(root, 'node_modules/pyodide')
if (fs.existsSync(pkg)) {
  fs.mkdirSync(pyDir, { recursive: true })
  for (const f of core) {
    const to = path.join(pyDir, f)
    if (!fs.existsSync(to)) fs.copyFileSync(path.join(pkg, f), to)
  }
} else {
  console.warn('[f:sync] node_modules/pyodide missing: run npm install')
}

// 3. numpy wheel
const wheel = path.join(pyDir, NUMPY_WHEEL)
if (fs.existsSync(pyDir) && !fs.existsSync(wheel)) {
  try {
    const res = await fetch(`https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/${NUMPY_WHEEL}`)
    if (!res.ok) throw new Error(String(res.status))
    fs.writeFileSync(wheel, Buffer.from(await res.arrayBuffer()))
    console.log('[f:sync] fetched', NUMPY_WHEEL)
  } catch (e) { console.warn('[f:sync] could not fetch the numpy wheel:', e.message) }
}
