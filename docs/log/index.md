---
title: Log
description: Chronological feed of creative process notes and updates
---

<div class="zone-vibrant">

<script setup>
import { computed, inject, ref } from 'vue';
import { data as logData } from '../.vitepress/loaders/log.data.js';
import LogFeed from '../.vitepress/components/log/LogFeed.vue';
import CollectionListView from '../.vitepress/components/collections/CollectionListView.vue';

// View mode state - injected from global Layout
const viewMode = inject('globalViewMode', ref('chronological'))

// Add type field to log entries
const logEntries = computed(() => {
  return logData.entries.map(entry => ({
    ...entry,
    type: 'log' // Add type for component mapping
  }));
});
</script>

<!-- Chronological View (Feed) - Default -->
<LogFeed
  v-if="viewMode === 'chronological' || (viewMode !== 'list')"
  :entries="logData.entries"
  :meta="logData.meta"
/>

<!-- List View (Grid) -->
<CollectionListView
  v-else
  :items="logEntries"
  view-mode="grid"
/>

</div>
