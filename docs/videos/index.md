---
title: Videos
description: Projects and sketches
---

<div class="zone-vibrant">

<script setup>
import { computed } from 'vue'
import { data as items } from '../.vitepress/loaders/items.data.js'
import VideoCard from '../.vitepress/components/items/VideoCard.vue'
import { groupProjects, groupSketches } from '../.vitepress/utils/videoGroups.js'

const videos = computed(() => items.filter(i => i.type === 'video'))
const projects = computed(() => groupProjects(videos.value))
const sketches = computed(() => groupSketches(videos.value))
</script>

# Videos

<nav class="jump"><a href="#projects">Projects</a><a href="#sketches">Sketches</a></nav>

## Projects {#projects}

Finished pieces. Video synth performed live and recorded in one take, mostly for music by THEATH & Marc Manning.

<section v-for="g in projects" :key="g.title" class="vgroup">
  <h3>{{ g.title }}</h3>
  <p v-if="g.note" class="gnote">{{ g.note }}</p>
  <div class="vgrid projects"><VideoCard v-for="i in g.items" :key="i.id" :item="i" :show-date="false" /></div>
</section>

## Sketches {#sketches}

Work in progress and process clips, grouped by sketch.

<section v-for="g in sketches" :key="g.title" class="vgroup">
  <h3>{{ g.title }}</h3>
  <p class="gnote">{{ g.note }}</p>
  <div class="vgrid sketches"><VideoCard v-for="i in g.items" :key="i.id" :item="i" /></div>
</section>

</div>

<style scoped>
.jump { display: flex; gap: 1.25rem; margin: -0.3rem 0 0.5rem; font-size: 0.9rem; }
.vgroup { margin-bottom: 2rem; }
.vgroup h3 { margin: 0 0 0.15rem; }
.gnote { font-size: 0.82rem; margin: 0 0 0.8rem; color: var(--vibrant-text-tertiary); }
.vgrid { display: grid; gap: 1.1rem; align-items: start; }
.vgrid.projects { grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
.vgrid.sketches { grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 0.9rem; }
</style>
