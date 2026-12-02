---
title: Home
---

<div class="zone-vibrant">

<script setup>
import { computed } from 'vue'
import { data as items } from './.vitepress/loaders/items.data.js'
import { data as status } from './.vitepress/loaders/f-status.data.js'
import VideoCard from './.vitepress/components/items/VideoCard.vue'
import { groupProjects } from './.vitepress/utils/videoGroups.js'

const projects = computed(() =>
  groupProjects(items.filter(i => i.type === 'video'))
    .flatMap(g => g.items)
    .sort((a, b) => new Date(b.data.publish_date || b.created_at) - new Date(a.data.publish_date || a.created_at))
    .slice(0, 6)
)
</script>

# Matt Fisher

Video synthesis and generative image work, and an open development notebook for [`f_`](/f/), a library of Max modules for image and signal processing.

## Videos

<div class="home-strip">
  <VideoCard v-for="i in projects" :key="i.id" :item="i" :show-date="false" />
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
