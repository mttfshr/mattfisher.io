---
title: Videos
description: Projects and sketches
---

<div class="zone-vibrant">

<script setup>
import { computed } from 'vue'
import { data as items } from '../.vitepress/loaders/items.data.js'
import ItemThumbnailCard from '../.vitepress/components/items/ItemThumbnailCard.vue'

const videos = computed(() => items.filter(i => i.type === 'video'))
const has = (i, tag) => (i.data.tags || []).includes(tag)
const byDate = (a, b) => new Date(b.created_at) - new Date(a.created_at)
const projects = computed(() => videos.value.filter(i => has(i, 'status:finished')).sort(byDate))
const sketches = computed(() => videos.value.filter(i => !has(i, 'status:finished')).sort(byDate))
</script>

# Videos

## Projects

Longer edited works, mostly video synth pieces for music.

<div class="video-grid projects">
  <ItemThumbnailCard v-for="i in projects" :key="i.id" :item="i" :show-badge="false" />
</div>

## Sketches

Quick clips and work in progress.

<div class="video-grid sketches">
  <ItemThumbnailCard v-for="i in sketches" :key="i.id" :item="i" :show-badge="false" />
</div>

</div>

<style scoped>
.video-grid { display: grid; gap: 1.25rem; align-items: start; }
.video-grid.projects { grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }
.video-grid.sketches { grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 0.9rem; }
</style>
