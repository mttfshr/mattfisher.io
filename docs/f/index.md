---
title: f_ notebook
---

<script setup>
import { ref, computed } from 'vue'
import { data as entries } from '../.vitepress/loaders/f-notebook.data.js'
import { data as cells } from '../.vitepress/loaders/f-cells.data.js'
import FStatusBadge from '../.vitepress/components/f/FStatusBadge.vue'

const marks = { vec: ' \u2207', tensor: ' \u24C9' }
const groups = computed(() => {
  const out = []
  for (const c of cells) {
    let g = out.find(x => x.name === c.menu.category)
    if (!g) out.push(g = { name: c.menu.category, items: [] })
    g.items.push(c)
  }
  return out
})
const kind = ref('all')
const q = ref('')
const shown = computed(() => entries.filter(e =>
  (kind.value === 'all' || e.kind === kind.value) &&
  (!q.value || (e.title + ' ' + e.summary + ' ' + e.slug).toLowerCase().includes(q.value.toLowerCase()))))
const counts = computed(() => ({
  ideas: entries.filter(e => e.kind === 'ideas').length,
  reference: entries.filter(e => e.kind === 'reference').length
}))
</script>

<div class="prose fnb">

# f_ notebook

Studio research notes in progress. `f_` is a library of Max/Jitter modules for image and signal processing that's built to accompany the Vsynth package by Kevin Kripper. The modules in `f_` are meant to work in Vsynth-flavored signal chains.

This is its working notebook, published as it stands. The demos below use the same NumPy mirrors I use to build out GenExpr inside the modules, and they are shown here so you can get a sense of what the modules do. They are running at much lower frame rate here in the browser.

The demos and notes below are all derived directly from the code repo's working files, and are written with LLMs, mostly Claude and GLM. I don't expect any human to have the patience to read everything here, but I think they might be interesting to search through if you're interested in where the project is heading. There are also reference writeups here that might help your LLM understand Max and Vsynth concepts better.

Status marks come from the notes themselves:
🟢 built · 🟡 specced or mid-build · ⚪ concept only · 🔵 research note · 🧰 process. Nothing here is polished.

## Mirrors

Each runs the module's NumPy mirror in your browser via Pyodide. It is not the Max patch. Grouped as in the `f_modules` menu (∇ takes or makes a vector field, Ⓣ a tensor field).

<div class="f-mirrors">
<div v-for="g in groups" :key="g.name" class="f-group">
  <h3>{{ g.name }}</h3>
  <ul class="f-list">
    <li v-for="c in g.items" :key="c.id">
      <a :href="`/f/cells/${c.id}.html`"><b>{{ c.menu.display }}</b></a><small>{{ c.menu.kinds.map(k => marks[k]).join('') }}</small>
      <small v-if="c.status !== 'seen'"> {{ c.status }}</small>
      <small class="f-links" v-if="c.reference || c.note">
        <a v-if="c.reference" :href="`/f/reference/${c.reference}.html`">reference</a>
        <a v-if="c.note" :href="`/f/ideas/${c.note}.html`">ideas</a>
      </small>
      <div class="f-sum">{{ c.title.replace(/^f_[a-z0-9_]+: /, '').replace(/ \(NumPy mirror\)$/, '') }}</div>
    </li>
  </ul>
</div>
</div>

- [Dashboard: status of every workstream, gate and idea](/f-notebook/dashboard.html) (generated from the f_ records; shows what the docs say, not verified status)

## Notes

<div class="f-filter">
  <select v-model="kind"><option value="all">all ({{ entries.length }})</option>
    <option value="ideas">ideas ({{ counts.ideas }})</option>
    <option value="reference">reference ({{ counts.reference }})</option></select>
  <input v-model="q" placeholder="filter" />
</div>

<ul class="f-list">
  <li v-for="e in shown" :key="e.kind + e.slug">
    <FStatusBadge :emoji="e.status_emoji" :text="e.status_text" />
    <a :href="`/f/${e.kind}/${e.slug}.html`"><b>{{ e.title }}</b></a>
    <small> {{ e.kind }}</small>
    <div class="f-sum">{{ e.summary }}</div>
  </li>
</ul>

<p v-if="!entries.length"><em>No manifest yet: run <code>npm run f:sync</code> (needs the f_ repo next to this one).</em></p>

</div>

