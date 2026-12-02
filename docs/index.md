---
title: Home
---

<script setup>
import { computed } from 'vue'
import { data as cells } from './.vitepress/loaders/f-cells.data.js'

const marks = { vec: ' ∇', tensor: ' Ⓣ' }
const groups = computed(() => {
  const out = []
  for (const c of cells) {
    let g = out.find(x => x.name === c.menu.category)
    if (!g) out.push(g = { name: c.menu.category, items: [] })
    g.items.push(c)
  }
  return out
})
</script>

<div class="zone-vibrant home">

# Matt Fisher

Notes and live demos from [`f_`](/f/), a library of Max modules for image and signal processing built to work with [Vsynth](https://kevinkripper.com/vsynth/). Each tile opens the module's NumPy mirror, running live in your browser. [Read the notebook →](/f/)

<section v-for="g in groups" :key="g.name" class="hgroup">
  <h3>{{ g.name }}</h3>
  <div class="hgrid">
    <a v-for="c in g.items" :key="c.id" :href="`/f/cells/${c.id}.html`" class="tile">
      <img :src="`/f-notebook/thumbs/${c.id}.png`" :alt="c.menu.display" loading="lazy" />
      <span class="name">{{ c.menu.display }}<small>{{ c.menu.kinds.map(k => marks[k]).join('') }}</small></span>
    </a>
  </div>
</section>

</div>

<style scoped>
.hgroup { margin-top: 1.6rem; }
.hgroup h3 { margin: 0 0 0.6rem; }
.hgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.9rem; }
.tile { display: block; text-decoration: none; color: inherit; }
.tile img { width: 100%; aspect-ratio: 1; object-fit: cover; display: block; border-radius: 4px; background: #000; transition: opacity 0.15s; }
.tile:hover img { opacity: 0.85; }
.name { display: block; padding-top: 0.35rem; font-size: 0.82rem; color: var(--vibrant-text-primary); }
.name small { margin-left: 0.2rem; color: var(--vibrant-text-tertiary); }
</style>
