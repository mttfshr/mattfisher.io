---
title: Workbook
description: All digital work
---

<script setup>
import { data as itemsData } from '../.vitepress/loaders/items.data.js'
import CollectionListView from '../.vitepress/components/collections/CollectionListView.vue'
import WorkbookViewer from '../.vitepress/components/workbook/WorkbookViewer.vue'
import IdeaSpaceCanvas from '../.vitepress/components/spatial/IdeaSpaceCanvas.vue'
import { computed, inject, ref } from 'vue'
import { useDevMode } from '../.vitepress/composables/useDevMode.js'

// View mode state - injected from global Layout
const viewMode = inject('globalViewMode', ref('folio'))

// Metadata visibility - injected from global Layout
const metadataVisible = inject('globalMetadataVisible', ref(false))

// Dev mode detection
const { isDev } = useDevMode()

// Filter for workbook types: video, image, sound, interactive, post
const workbookItems = computed(() => {
  const types = ['video', 'image', 'sound', 'interactive', 'post']
  return itemsData.filter(item => types.includes(item.type))
})

// Dummy collection object for WorkbookViewer (it expects a collection prop)
const workbookCollection = {
  id: 'workbook-section',
  name: 'Workbook',
  slug: 'workbook',
  description: 'All digital work'
}
</script>

<div class="workbook-section">
  <!-- Grid/List Views -->
  <CollectionListView
    v-if="viewMode === 'grid' || viewMode === 'list'"
    :items="workbookItems"
    :view-mode="viewMode"
  />

  <!-- Spatial View (Create mode only) -->
  <IdeaSpaceCanvas
    v-else-if="viewMode === 'spatial' && isDev"
    collection-id="workbook-section"
  />

  <!-- Folio View -->
  <WorkbookViewer
    v-else-if="viewMode === 'folio'"
    :collection="workbookCollection"
    :items="workbookItems"
    v-model:metadata-visible="metadataVisible"
  />
</div>

<style scoped>
.workbook-section {
  width: 100%;
  min-height: 100vh;
}
</style>
