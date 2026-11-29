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

export function pathsFor(kind) {
  const entries = readManifest()
  const known = new Set(entries.map(e => `${e.kind}/${e.slug}`))
  return entries.filter(e => e.kind === kind).map(e => {
    const md = fs.readFileSync(path.join(root, 'notes', kind, e.slug + '.md'), 'utf-8')
    // v-pre: the notes contain braces and angle brackets that Vue would try to compile.
    const body = `<div class="prose f-prose">\n\n<div v-pre>\n\n${rewriteLinks(md, kind, known)}\n\n</div>\n\n</div>\n`
    const banner = `<p class="f-banner"><a href="/f/">&larr; f_ notebook</a> &middot; <code>${e.path}</code>` +
      (e.status_emoji ? ` &middot; status ${e.status_emoji}` : '') + `</p>\n\n`
    return { params: { slug: e.slug }, content: banner + body }
  })
}
