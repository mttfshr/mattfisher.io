---
title: Pins
description: All pins (Create mode only)
---

<script setup>
import { data as itemsData } from '../.vitepress/loaders/items.data.js'
import CollectionListView from '../.vitepress/components/collections/CollectionListView.vue'
import WorkbookViewer from '../.vitepress/components/workbook/WorkbookViewer.vue'
import { computed, inject, ref } from 'vue'

// View mode state - injected from global Layout
const viewMode = inject('globalViewMode', ref('grid'))

// Metadata visibility - injected from global Layout
const metadataVisible = inject('globalMetadataVisible', ref(false))

// Filter for pins
const pins = computed(() => {
  return itemsData.filter(item => item.type === 'pin')
})

// Dummy collection object for WorkbookViewer (it expects a collection prop)
const pinsCollection = {
  id: 'pins-section',
  name: 'Pins',
  slug: 'pins',
  description: 'All pins (Create mode only)'
}
</script>

<div class="pins-section">
  <!-- Grid/List Views -->
  <CollectionListView
    v-if="viewMode === 'grid' || viewMode === 'list'"
    :items="pins"
    :view-mode="viewMode"
  />

  <!-- Folio View -->
  <WorkbookViewer
    v-else-if="viewMode === 'folio'"
    :collection="pinsCollection"
    :items="pins"
    v-model:metadata-visible="metadataVisible"
  />
</div>

<style scoped>
.pins-section {
  width: 100%;
  min-height: 100vh;
}
</style>
