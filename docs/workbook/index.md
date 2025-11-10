---
title: Workbook
description: All digital work
---

<script setup>
import { data as itemsData } from '../.vitepress/loaders/items.data.js'
import ContentGallery from '../.vitepress/components/gallery/ContentGallery.vue'
import { computed } from 'vue'

// Filter for workbook types: video, image, sound, interactive, post
const workbookItems = computed(() => {
  const types = ['video', 'image', 'sound', 'interactive', 'post']
  return itemsData.filter(item => types.includes(item.type))
})
</script>

<ContentGallery :items="workbookItems" defaultView="folio" />
