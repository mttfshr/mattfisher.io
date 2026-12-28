---
title: Matt Fisher
---

<script setup>
import { ref, computed } from 'vue'
import { data as status } from './.vitepress/loaders/f-status.data.js'
import { data as cells } from './.vitepress/loaders/f-cells.data.js'
import { data as notes } from './.vitepress/loaders/f-notebook.data.js'
import FStatus from './.vitepress/components/f/FStatus.vue'

const guides = notes.filter(n => n.kind === 'guides').sort((a, b) => a.order - b.order)

const marks = { vec: ' \u2207', tensor: ' \u24C9' }
const groups = computed(() => {
  const out = []
  for (const c of cells) {
    let g = out.find(x => x.name === c.menu.category)
    if (!g) out.push(g = { name: c.menu.category, sections: [] })
    let s = g.sections.find(x => x.name === c.menu.section)
    if (!s) g.sections.push(s = { name: c.menu.section, items: [] })
    s.items.push(c)
  }
  return out
})
</script>

<div class="prose fnb f-wide">

# f_ notebook

[`f_`](https://github.com/mttfshr/f_) is a library of [Max](https://cycling74.com/) modules for image and signal processing I'm building to accompany the [Vsynth](https://kevinkripper.com/vsynth/) package by Kevin Kripper. The modules in `f_` are meant to work in Vsynth-flavored signal chains.

Here are my studio development and research notes in progress. There are Max patches to open under [Demo patches](#demo-patches), in-browser demos of the modules under [Mirrors](#mirrors), and the idea map, project status and writeups under [Status and notes](#status-and-notes), and [Guides](#guides) if you want to install the modules or build your own. All of it is derived directly from the [code repo's](https://github.com/mttfshr/f_) working files.

## Guides

<ul>
  <li v-for="g in guides" :key="g.slug"><a :href="`/f/guides/${g.slug}.html`">{{ g.title }}</a>: {{ g.summary }}</li>
</ul>

## Demo patches

[Max patches that put the modules to work](/f/demos.html), usually several at a time, grouped as they are in `f_Launch`.

## Mirrors

The modules don't run natively in a browser, but the NumPy mirrors I use during development can, and that's what I'm showing here. I've included links to the NumPy files in case you want to fool around with those or use them for your own purposes.

Also I've included links to the Max files. Installation instructions are in the repo. Generally if you have Max 9+ with Vsynth installed you should be able to drop them in to existing patches and off you go, but there are some ins and outs with how they work. I've introduced a couple concepts into the signal chain -- eg float32 vecfields and tensor fields -- so you might want to explore [the repo's docs](https://github.com/mttfshr/f_/tree/main/docs) before you dive in.

Each with a picture opens the module's NumPy mirror; the ones marked "no demo" run only in Max. They are running at much lower resolution here in the browser. Groupings below reflect the `f_` menu bar (∇ takes or makes a vector field, Ⓣ a tensor field).

<div class="f-mirrors">
<div v-for="g in groups" :key="g.name" class="f-group">
  <h3>{{ g.name }}</h3>
  <template v-for="s in g.sections" :key="s.name">
  <h4 v-if="s.name">{{ s.name }}</h4>
  <ul class="f-list f-thumbs">
    <li v-for="c in s.items" :key="c.id">
      <span v-if="c.demo === false" class="f-thumb f-nodemo">no demo</span>
      <a v-else :href="`/f/cells/${c.id}.html`" class="f-thumb"><img :src="`/f-notebook/thumbs/${c.id}.png`" :alt="c.menu.display" loading="lazy" /></a>
      <div class="f-body">
        <div class="f-head">
          <b v-if="c.demo === false">{{ c.menu.display.replace(/-/g, '\u2011') }}</b>
          <a v-else :href="`/f/cells/${c.id}.html`"><b>{{ c.menu.display.replace(/-/g, '\u2011') }}</b></a>
          <small v-if="c.menu.kinds.length">{{ c.menu.kinds.map(k => marks[k]).join('').trim() }}</small>
          <small v-if="c.status !== 'seen'">{{ c.status }}</small>
        </div>
        <div class="f-meta">
          <a v-if="c.reference" :href="`/f/reference/${c.reference}.html`">reference</a>
          <a v-if="c.note" :href="`/f/ideas/${c.note}.html`">ideas</a>
          <a :href="c.patcher">.maxpat</a>
          <a v-for="m in c.mirrors" :key="m.url" :href="m.url" :title="m.name">mirror.py</a>
        </div>
        <div class="f-sum">{{ c.desc || c.title.replace(/^f_[a-z0-9_]+: /, '').replace(/ \(NumPy mirror\)$/, '') }}</div>
      </div>
    </li>
  </ul>
  </template>
</div>
</div>

## Status and notes

Notes are written using LLMs, mostly Claude. I don't expect any human to have the patience to read everything here, but I think they might be interesting to search through if you're curious where the project is heading or want to know about the derivation of the code. There are also reference writeups that might help your LLM understand Max and Vsynth concepts better.

I've also tried to do a decent job citing my research sources and not violate any licenses. Especially since I'm using LLMs here I have tried to say where I asked the LLM to derive something outright vs use an existing known technique.

Please dig around the repo if you are interested in the development workflow I'm using. APM users can grab the agent skills I wrote for this and instructions for that are in the [repo README](https://github.com/mttfshr/f_#skills).

<p><a href="/f-notebook/map.html" target="_self">Idea map</a>: every idea note and reference doc as one picture, grouped by theme or by what kind of thing it is.</p>

<FStatus :html="status" />

</div>

