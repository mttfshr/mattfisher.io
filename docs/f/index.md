---
title: f_ notebook
---

<script setup>
import { ref, computed } from 'vue'
import { data as entries } from '../.vitepress/loaders/f-notebook.data.js'
import FStatusBadge from '../.vitepress/components/f/FStatusBadge.vue'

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

# f_ notebook

Studio research in progress: `f_` is a library of Max/Jitter modules for image and signal processing.
This is its working notebook, published as it stands. Status marks come from the notes themselves:
🟢 built · 🟡 specced or mid-build · ⚪ concept only · 🔵 research note · 🧰 process. Nothing here is polished.

## Live cells

- [f_cgl: complex Ginzburg-Landau, running in the browser](/f/cells/cgl.html) (a NumPy mirror via Pyodide, not the Max patch)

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

<style>
.f-filter { display: flex; gap: .5rem; margin: .5rem 0 1rem; }
.f-filter input, .f-filter select { padding: .25rem .5rem; border: 1px solid #8886; border-radius: 4px; background: transparent; color: inherit; }
.f-list { list-style: none; padding: 0; }
.f-list li { margin: 0 0 .9rem; }
.f-sum { font-size: .85rem; opacity: .75; max-width: 70ch; }
.f-banner { font-size: .8rem; opacity: .7; }
</style>
