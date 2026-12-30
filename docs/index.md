---
title: Matt Fisher
---

<script setup>
import { data as cells } from './.vitepress/loaders/f-cells.data.js'
import FMap from './.vitepress/components/f/FMap.vue'
import { data as status } from './.vitepress/loaders/f-status.data.js'
import { data as notes } from './.vitepress/loaders/f-notebook.data.js'
import FStatus from './.vitepress/components/f/FStatus.vue'

const guides = notes.filter(n => n.kind === 'guides').sort((a, b) => a.order - b.order)
const guideSections = ['Overview', 'Quickstart', 'Development']
  .map(name => ({ name, guides: guides.filter(g => (g.section || 'Development') === name) }))
  .filter(s => s.guides.length)
const wall = cells.filter(c => c.demo !== false)
</script>

<div class="prose fnb f-wide">

# f_ notebook

<FMap />

## Mirrors

<div class="f-wall">
  <a v-for="c in wall" :key="c.id" :href="`/f/cells/${c.id}.html`" :title="c.menu.display"><img :src="`/f-notebook/thumbs/${c.id}.png`" :alt="c.menu.display" loading="lazy" /></a>
</div>

[All modules with descriptions](/f/mirrors.html), including the ones with no demo.

[`f_`](https://github.com/mttfshr/f_) is a library of [Max](https://cycling74.com/) modules for image and signal processing I'm building to accompany the [Vsynth](https://kevinkripper.com/vsynth/) package by Kevin Kripper. The modules in `f_` are meant to work in Vsynth-flavored signal chains.

Here are my studio development and research notes in progress. There are Max patches to open under [Lessons](#lessons), in-browser demos of the modules under [Mirrors](/f/mirrors.html), and the idea map above, project status and writeups under [Status and notes](#status-and-notes), and [Guides](#guides) if you want to install the modules or build your own. All of it is derived directly from the [code repo's](https://github.com/mttfshr/f_) working files.

## Guides

<template v-for="s in guideSections" :key="s.name">
  <h3>{{ s.name }}</h3>
  <ul>
    <li v-for="g in s.guides" :key="g.slug"><a :href="`/f/guides/${g.slug}.html`">{{ g.title }}</a>: {{ g.summary }}</li>
  </ul>
</template>

## Lesson .maxpat files {#lessons}

[Max patches that each teach one idea](/f/demos.html), usually with several modules at a time, grouped as they are in `f_Launch`.

## Status and notes

Notes are written using LLMs, mostly Claude. I don't expect any human to have the patience to read everything here, but I think they might be interesting to search through if you're curious where the project is heading or want to know about the derivation of the code. There are also reference writeups that might help your LLM understand Max and Vsynth concepts better.

I've also tried to do a decent job citing my research sources and not violate any licenses. Especially since I'm using LLMs here I have tried to say where I asked the LLM to derive something outright vs use an existing known technique.

Please dig around the repo if you are interested in the development workflow I'm using. APM users can grab the agent skills I wrote for this and instructions for that are in the [repo README](https://github.com/mttfshr/f_#skills).

<FStatus :html="status" />

</div>

