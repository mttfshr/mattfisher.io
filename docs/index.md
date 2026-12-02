---
title: Home
---

<div class="zone-vibrant">

<script setup>
import { computed } from 'vue'
import { data as items } from './.vitepress/loaders/items.data.js'
import { data as status } from './.vitepress/loaders/f-status.data.js'
import ItemThumbnailCard from './.vitepress/components/items/ItemThumbnailCard.vue'

const projects = computed(() =>
  items
    .filter(i => i.type === 'video' && (i.data.tags || []).includes('status:finished'))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 6)
)
</script>

# Matt Fisher

Video synthesis and generative image work, and an open development notebook for [`f_`](/f/), a library of Max modules for image and signal processing.

## Videos

<div class="home-strip">
  <ItemThumbnailCard v-for="i in projects" :key="i.id" :item="i" :show-badge="false" />
</div>

[All videos: projects and sketches →](/videos/)

## f_ notebook

Working notes, runnable NumPy mirrors of the modules, and patchers to download. Published as it stands.

[Open the notebook →](/f/)

</div>

<style scoped>
.home-strip {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.25rem;
  margin-bottom: 1rem;
}
</style>
