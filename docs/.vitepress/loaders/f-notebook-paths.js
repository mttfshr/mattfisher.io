// Shared by docs/f/<kind>/[slug].paths.js: builds the dynamic routes for one kind of note.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../f-notebook')

function readManifest() {
  const p = path.join(root, 'manifest.json')
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf-8')) : []
}

// Rewrite relative links to other notes into site links; other relative links (repo files, src/,
// package/) are not on the site, so they become plain text.
function rewriteLinks(md, kind, known) {
  return md.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (whole, label, href) => {
    if (/^(https?:|mailto:|#|\/)/.test(href)) return whole
    const [file, hash] = href.split('#')
    if (!file.endsWith('.md')) return label
    const slug = path.basename(file, '.md')
    const targetKind = file.includes('f-reference/') ? 'reference'
      : file.includes('ideas/') ? 'ideas'
      : kind
    return known.has(targetKind + '/' + slug)
      ? `[${label}](/f/${targetKind}/${slug}.html${hash ? "#" + hash : ""})`
      : label
  })
}


// Raw "<" in prose (for example `<name>` split across a code span) becomes an HTML element in
// markdown-it and can break the Vue compile (v-pre does not stop that). Escape "<" outside code
// fences and inline code, except autolinks and HTML comments.
function escapeAngles(md) {
  return md.split(/(^```[\s\S]*?^```|^~~~[\s\S]*?^~~~)/m).map((part, i) => {
    if (i % 2 === 1) return part
    // A code span may run over a line break; a continuation line that starts with "<name>" would
    // be read as an HTML block, so join the span onto one line (CommonMark does the same).
    return part.split(/(`+(?:[^`\n]|\n(?!\s*\n))*`+)/).map((seg, j) =>
      j % 2 === 1 ? seg.replace(/\s*\n\s*/g, ' ') : seg.replace(/<(?!https?:\/\/|mailto:|!--)/g, '&lt;')).join('')
  }).join('')
}

export function pathsFor(kind) {
  const entries = readManifest()
  const known = new Set(entries.map(e => `${e.kind}/${e.slug}`))
  return entries.filter(e => e.kind === kind).map(e => {
    const md = fs.readFileSync(path.join(root, 'notes', kind, e.slug + '.md'), 'utf-8')
    // v-pre: the notes contain braces and angle brackets that Vue would try to compile.
    const body = `<div class="prose fnb">\n\n<div v-pre>\n\n${escapeAngles(rewriteLinks(md, kind, known))}\n\n</div>\n\n</div>\n`
    const banner = `<p class="f-banner"><a href="/f/">&larr; f_ notebook</a> &middot; <code>${e.path}</code>` +
      `</p>\n\n`
    return { params: { slug: e.slug }, content: banner + body }
  })
}

// One page per live cell, generated from cells.json (f_/build/notebook/cells/<id>.json), one shared
// layout. In a production build only cells Matt marked "seen" get a page (contract, Q3); `npm run dev`
// shows every status so cells can be looked at first.
export function cellPaths() {
  const p = path.join(root, 'cells.json')
  if (!fs.existsSync(p)) return []
  const cells = JSON.parse(fs.readFileSync(p, 'utf-8'))
  const known = new Set(readManifest().map(e => `${e.kind}/${e.slug}`))
  const prod = process.env.NODE_ENV === 'production'
  // Menu order (the order of the Mirrors list on /f/), so previous / next walk the list the way it reads.
  const list = Object.values(cells)
    .filter(c => c.status !== 'parked' && (!prod || c.status === 'seen'))
    .sort((a, b) => a.menu.order - b.menu.order || a.id.localeCompare(b.id))
  const REPO = 'https://github.com/mttfshr/f_/blob/main/'
  return list.map((c, i) => {
      const links = []
      if (c.reference && known.has(`reference/${c.reference}`)) links.push(`[reference doc](/f/reference/${c.reference}.html)`)
      else if (known.has(`reference/${c.module}`)) links.push(`[reference doc](/f/reference/${c.module}.html)`)
      if (c.note && known.has(`ideas/${c.note}`)) links.push(`[idea note](/f/ideas/${c.note}.html)`)
      else if (known.has(`ideas/${c.module}`)) links.push(`[idea note](/f/ideas/${c.module}.html)`)
      links.push(`[patcher](${REPO}${c.repo.patcher})`)
      for (const m of c.repo.mirrors) links.push(`[${m.split('/').pop()}](${REPO}${m})`)
      const bullets = (c.controls || []).map(b => `- ${b}`).join('\n')
      const badge = c.status === 'seen' ? '' : `\n\n<p class="f-banner">Status: ${c.status} (not published yet)</p>`
      const prev = list[i - 1], next = list[i + 1]
      const step = (x, arrow, label) => x ? `<a href="/f/cells/${x.id}.html">${label}</a>` : ''
      const nav = `<p class="f-banner f-cellnav">${step(prev, '', '&larr; ' + (prev && prev.menu.display))}` +
        `<span>${next ? '' : ''}</span>${step(next, '', next && next.menu.display + ' &rarr;')}</p>`
      const top = `<p class="f-banner"><a href="/f/">&larr; f_ notebook</a> &middot; <a href="/f/#mirrors">Mirrors</a> &middot; ${c.menu.category}</p>\n\n`
      const content = `<div class="prose fnb">\n\n${top}# ${c.module}, live\n\n${c.blurb}\n\n` +
        `The cell below steps the NumPy mirror that \`${c.module}\`'s tests are written against, in your browser. ` +
        `It is the NumPy mirror, not the Max patch, and it is not claimed to match the patch bit for bit.${badge}\n\n` +
        `<FCell id="${c.id}" />\n\n${bullets}\n\n${links.join(' &middot; ')}\n\n${nav}\n\n</div>\n`
      return { params: { id: c.id }, content }
    })
}
