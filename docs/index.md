---
title: Matt Fisher
---

<script setup>
import { ref, computed } from 'vue'
import { data as status } from './.vitepress/loaders/f-status.data.js'
import { data as cells } from './.vitepress/loaders/f-cells.data.js'
import FStatus from './.vitepress/components/f/FStatus.vue'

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
</script>

<div class="prose fnb f-wide">

# f_ notebook

Studio research notes in progress. [`f_`](https://github.com/mttfshr/f_) is a library of [Max](https://cycling74.com/) modules for image and signal processing that's built to accompany the [Vsynth](https://kevinkripper.com/vsynth/) package by Kevin Kripper. The modules in `f_` are meant to work in Vsynth-flavored signal chains.

## Mirrors

Each tile opens the module's NumPy mirror, running in your browser via Pyodide, with its controls, reference notes and links to the patcher and mirror source. They are running at much lower frame rate and resolution here in the browser. Grouped as in the `f_modules` menu (∇ takes or makes a vector field, Ⓣ a tensor field).

<div class="f-mirrors">
<section v-for="g in groups" :key="g.name" class="f-group">
  <h3>{{ g.name }}</h3>
  <div class="f-tiles">
    <a v-for="c in g.items" :key="c.id" :href="`/f/cells/${c.id}.html`" class="f-tile" :title="c.desc">
      <img :src="`/f-notebook/thumbs/${c.id}.png`" :alt="c.menu.display" loading="lazy" />
      <span class="f-tname">{{ c.menu.display }}<small>{{ c.menu.kinds.map(k => marks[k]).join('') }}<template v-if="c.status !== 'seen'"> {{ c.status }}</template></small></span>
    </a>
  </div>
</section>
</div>

Status marks come from the notes themselves:
🟢 built · 🟡 specced or mid-build · ⚪ concept only · 🔵 research note · 🧰 process. Nothing here is polished.

## Status and notes

Where the work stands, generated from the f_ records (it shows what the docs say, not verified status): what needs a decision, every module, workstream and idea note with its status, what is parked, and the reference notes that are not linked from the module list above.

<FStatus :html="status" />

## About this notebook

This is its working notebook, published as it stands. The demos below use the same NumPy mirrors I use to build out GenExpr inside the modules, and they are shown here so you can get a sense of what the modules do.

I've included links to the NumPy mirrors in case you want to fool around with those or use them for your own purposes.

Also I've included links to the bpatchers you can grab. Generally if you have Max 9.x+ and Vsynth installed you should be able to drop them in to existing patchers and off you go, but there are some ins and outs with how they work. I've introduced a couple concepts into the signal chain -- eg float32 vecfields and tensor fields -- so you might want to explore [the repo's docs](https://github.com/mttfshr/f_/tree/main/docs) before you dive in.

The demos and notes below are all derived directly from the [code repo's](https://github.com/mttfshr/f_) working files, and are written with LLMs, mostly Claude and GLM. I don't expect any human to have the patience to read everything here, but I think they might be interesting to search through if you're interested in where the project is heading. There are also reference writeups here that might help your LLM understand Max and Vsynth concepts better.

Please dig around the repo if you are interested in the development workflow I'm using. APM users can grab the agent skills I wrote for this and instructions for that are in the [repo README](https://github.com/mttfshr/f_#skills).

I've also tried to do a decent job citing my research sources and not violate any licenses. Especially since I'm using LLMs here I have tried say where I asked the LLM to derive something outright vs use an existing known technique.

</div>

