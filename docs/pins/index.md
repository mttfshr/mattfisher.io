---
title: Pins
description: All pins (Create mode only)
---

<script setup>
import { data as itemsData } from '../.vitepress/loaders/items.data.js'
import ContentGallery from '../.vitepress/components/gallery/ContentGallery.vue'
import { computed } from 'vue'

// Filter for pins
const pins = computed(() => {
  return itemsData.filter(item => item.type === 'pin')
})
</script>

<ContentGallery :items="pins" defaultView="grid" />
