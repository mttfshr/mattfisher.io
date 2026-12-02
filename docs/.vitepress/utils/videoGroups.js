/**
 * Video grouping for /videos/ and Home.
 *
 * Input: video items from items.data.js. Output: projects grouped by release
 * (album / live set) and sketches grouped by sketch family, with duplicates
 * (the same Vimeo video imported twice) merged and titles cleaned.
 */

const has = (item, tag) => (item.data.tags || []).includes(tag)
const stamp = (item) => new Date(item.data.publish_date || item.created_at).getTime()

const ACRONYMS = new Set(['vol.', 'i', 'ii'])
function titleCase(s) {
  const small = new Set(['for', 'of', 'the', 'in', 'a', 'and'])
  return s.toLowerCase().split(/\s+/).map((w, i) =>
    ACRONYMS.has(w) ? w.toUpperCase().replace('VOL.', 'Vol.')
      : (i > 0 && small.has(w)) ? w : w.charAt(0).toUpperCase() + w.slice(1)
  ).join(' ')
}

const PREFIX = /^THEATH\s*[&*]\s*(Marc\s+)?MANNING\s*[-–]\s*/i

// Merge items that point at the same Vimeo video. Keep the cleanest title
// (no artist prefix) and the richest content.
function dedupe(items) {
  const byVideo = new Map()
  for (const item of items) {
    const key = item.data.vimeo_id || item.slug
    if (!byVideo.has(key)) byVideo.set(key, [])
    byVideo.get(key).push(item)
  }
  return [...byVideo.values()].map(group => {
    const clean = group.find(i => !PREFIX.test(i.title)) || group[0]
    const rich = [...group].sort((a, b) => (b.data.content || '').length - (a.data.content || '').length)[0]
    const thumbed = group.find(i => i.data.thumbnail) || clean
    const title = clean.title.replace(PREFIX, '').replace(/ video$/i, '')
    return {
      ...clean,
      title,
      data: {
        ...clean.data,
        content: rich.data.content || clean.data.content,
        thumbnail: thumbed.data.thumbnail,
        duration: clean.data.duration || group.map(i => i.data.duration).find(Boolean) || null
      }
    }
  })
}

export function formatDuration(sec) {
  if (!sec) return ''
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`
}

const fmtMonthYear = (t) => new Date(t).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })

function releaseInfo(content = '') {
  const from = content.match(/From ([^\n]+?)(?:\s+by THEATH.*)?\s*$/im)
  const released = content.match(/Released ([A-Za-z]+ \d{1,2}, \d{4})/i)
  return {
    album: from ? titleCase(from[1].trim()) : null,
    released: released ? new Date(released[1] + ' UTC').getTime() : null
  }
}

export function groupProjects(videos) {
  const finished = dedupe(videos.filter(v => has(v, 'status:finished')))
  const groups = new Map()
  for (const v of finished) {
    const { album, released } = releaseInfo(v.data.content)
    const name = album || (/set/i.test(v.title) ? 'Live set' : 'Other')
    if (!groups.has(name)) groups.set(name, { title: name, released: null, items: [], album: !!album })
    const g = groups.get(name)
    g.items.push(v)
    if (released) g.released = released
  }
  const out = [...groups.values()]
  for (const g of out) {
    g.items.sort((a, b) => stamp(a) - stamp(b))
    const when = g.released || Math.max(...g.items.map(stamp))
    g.sort = when
    g.note = g.album
      ? `Video synth for the album by THEATH & Marc Manning · ${g.released ? fmtMonthYear(g.released) : ''}`.replace(/ · $/, '')
      : ''
  }
  return out.sort((a, b) => b.sort - a.sort)
}

// Sketch families, matched against the title in order.
const FAMILIES = [
  [/birds/i, 'Birds'],
  [/bufo/i, 'Bufo'],
  [/pooof/i, 'pooof'],
  [/^GS\b|ganzfeld/i, 'Ganzfeld Stripes'],
  [/^BZ/i, 'BZ'],
  [/nimbuus/i, 'Nimbuus'],
  [/cat'?s eye/i, "Cat's Eye"],
  [/luma displace/i, 'Luma displace'],
  [/pass filters/i, 'Pass filters'],
  [/bamboo/i, 'Bamboo Edges'],
  [/moebius/i, 'Moebius Shipibo'],
  [/mandala/i, 'Southwestern Mandala']
]

export function groupSketches(videos) {
  const sketches = dedupe(videos.filter(v => !has(v, 'status:finished')))
  const groups = new Map()
  for (const v of sketches) {
    const fam = FAMILIES.find(([re]) => re.test(v.title))
    const name = fam ? fam[1] : 'Other clips'
    if (!groups.has(name)) groups.set(name, { title: name, items: [] })
    groups.get(name).items.push(v)
  }
  // Fold one-off clips into a single trailing group
  const rest = groups.get('Other clips') || { title: 'Other clips', items: [] }
  groups.delete('Other clips')
  for (const [name, g] of [...groups]) {
    if (g.items.length === 1) { rest.items.push(...g.items); groups.delete(name) }
  }
  const out = [...groups.values()]
  if (rest.items.length) out.push(rest)
  for (const g of out) {
    g.items.sort((a, b) => stamp(a) - stamp(b))
    const first = stamp(g.items[0]), last = stamp(g.items[g.items.length - 1])
    const span = fmtMonthYear(first) === fmtMonthYear(last) ? fmtMonthYear(first) : `${fmtMonthYear(first)} – ${fmtMonthYear(last)}`
    g.sort = last
    g.note = `${g.items.length} ${g.items.length === 1 ? 'clip' : 'clips'} · ${span}`
  }
  // "Other clips" always last
  return out.sort((a, b) => (a.title === 'Other clips') - (b.title === 'Other clips') || b.sort - a.sort)
}

export { dedupe }
