// Renders a static thumbnail per f_ notebook cell: runs the cell's Runner headless in Pyodide (the site's
// own copy, no network) and saves one frame as a PNG to docs/public/f-notebook/thumbs/<id>.png.
// Cells are re-rendered only when their definition, bundle files or override change.
// Per-cell tuning lives in scripts/f-thumb-overrides.json: { "<id>": { frames, source, params } }
//   frames: frames to advance before capture (default 40); source: input source name; params: param overrides;
//   image / second: a scene from scripts/f-thumb-scenes.py as the first / second input.
// Usage: node scripts/render-f-thumbs.mjs [--force] [id ...]
import fs from 'node:fs'
import zlib from 'node:zlib'
import path from 'node:path'
import crypto from 'node:crypto'
import { pathToFileURL, fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pub = path.join(root, 'docs/public/f-notebook')
const outDir = path.join(pub, 'thumbs')
const manifestFile = path.join(outDir, 'manifest.json')
const cellsFile = path.join(pub, 'cells.json')
const overridesFile = path.join(root, 'scripts/f-thumb-overrides.json')
const scenesSource = fs.readFileSync(path.join(root, 'scripts/f-thumb-scenes.py'), 'utf8')
const VERSION = 1 // bump to invalidate every thumbnail

const args = process.argv.slice(2)
const force = args.includes('--force')
const only = args.filter(a => !a.startsWith('--'))

if (!fs.existsSync(cellsFile) || !fs.existsSync(path.join(root, 'docs/public/f-pyodide/pyodide.asm.wasm'))) {
  console.warn('[f:thumbs] cells.json or Pyodide missing; run f:sync first. Skipping.')
  process.exit(0)
}

const cells = JSON.parse(fs.readFileSync(cellsFile, 'utf8'))
const overrides = fs.existsSync(overridesFile) ? JSON.parse(fs.readFileSync(overridesFile, 'utf8')) : {}
const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {}
fs.mkdirSync(outDir, { recursive: true })

const hashOf = (cell) => {
  const h = crypto.createHash('sha1')
  h.update(String(VERSION)).update(JSON.stringify(cell)).update(JSON.stringify(overrides[cell.id] || {}))
  const ov = overrides[cell.id] || {}
  if (ov.image || ov.second) h.update(scenesSource)
  for (const f of cell.bundle) h.update(fs.readFileSync(path.join(pub, 'mirror', f)))
  return h.digest('hex')
}

const todo = Object.values(cells)
  .filter(c => c.status !== 'parked' && (!only.length || only.includes(c.id)))
  .filter(c => force || only.length || manifest[c.id] !== hashOf(c) || !fs.existsSync(path.join(outDir, c.id + '.png')))

if (!todo.length) { console.log('[f:thumbs] up to date'); process.exit(0) }

const crcTable = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } return t })()
const crc = (b) => { let c = ~0; for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0 }
function png(rgb, n) {
  const raw = Buffer.alloc(n * (n * 3 + 1))
  for (let y = 0; y < n; y++) Buffer.from(rgb.buffer, rgb.byteOffset + y * n * 3, n * 3).copy(raw, y * (n * 3 + 1) + 1)
  const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(n, 0); ih.writeUInt32BE(n, 4); ih[8] = 8; ih[9] = 2
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

const { loadPyodide } = await import(pathToFileURL(path.join(root, 'node_modules/pyodide/pyodide.mjs')).href)
const py = await loadPyodide({ indexURL: path.join(root, 'docs/public/f-pyodide') + '/' })
await py.loadPackage('numpy')
py.FS.mkdirTree('/home/pyodide')
py.FS.writeFile('/home/pyodide/thumb_scenes.py', scenesSource)

for (const cell of todo) {
  const ov = overrides[cell.id] || {}
  try {
    for (const f of cell.bundle) py.FS.writeFile('/home/pyodide/' + f, fs.readFileSync(path.join(pub, 'mirror', f), 'utf8'))
    py.globals.set('cell_json', JSON.stringify(cell))
    py.globals.set('ov_json', JSON.stringify(ov))
    const b64 = await py.runPythonAsync(`
import sys, json, base64
sys.path.insert(0, '/home/pyodide')
for m in ('cellrun', 'sources', 'viz'): sys.modules.pop(m, None)
import cellrun
ov = json.loads(ov_json)
r = cellrun.Runner(cell_json)
if ov.get('params'): r.set_params(ov['params'])
if ov.get('source'): r.set_source(ov['source'])
if ov.get('image') or ov.get('second'):
    import sources, thumb_scenes
    thumb_scenes.install(sources, r, ov.get('image'), ov.get('second'))
r.reset(1)
for _ in range(int(ov.get('frames', 40))): img = r.frame_array()
base64.b64encode(img.tobytes()).decode()`)
    fs.writeFileSync(path.join(outDir, cell.id + '.png'), png(Buffer.from(b64, 'base64'), cell.size))
    manifest[cell.id] = hashOf(cell)
    console.log('[f:thumbs]', cell.id)
  } catch (e) {
    console.warn('[f:thumbs] failed', cell.id, String(e).split('\n').slice(-2).join(' '))
  }
}
fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 1))
