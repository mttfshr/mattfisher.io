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

<div class="prose fnb">

# f_ notebook

Studio research in progress: `f_` is a library of Max/Jitter modules for image and signal processing.
This is its working notebook, published as it stands. Status marks come from the notes themselves:
🟢 built · 🟡 specced or mid-build · ⚪ concept only · 🔵 research note · 🧰 process. Nothing here is polished.

## Live

- [f_cgl: complex Ginzburg-Landau, running in the browser](/f/cells/cgl.html) (a NumPy mirror via Pyodide, not the Max patch)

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

