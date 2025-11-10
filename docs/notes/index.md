---
title: Notes
description: Living documents organized by last modified date
---

<script setup>
import { computed, inject, ref } from 'vue';
import { data as notesData } from '../.vitepress/loaders/notes.data.js';
import NotesList from '../.vitepress/components/notes/NotesList.vue';
import CollectionListView from '../.vitepress/components/collections/CollectionListView.vue';

// View mode state - injected from global Layout
const viewMode = inject('globalViewMode', ref('filesystem'))

// Pass notes and metadata to the component
const { notes, meta } = notesData;

// Add type field to notes for CollectionListView
const notesWithType = computed(() => {
  return notes.map(note => ({
    ...note,
    type: 'note' // Add type for component mapping
  }));
});
</script>

<div class="zone-vibrant">

<!-- Filesystem View (Finder-style list) - Default -->
<NotesList
  v-if="viewMode === 'filesystem' || (viewMode !== 'list')"
  :notes="notes"
  :meta="meta"
/>

<!-- List View (Grid) -->
<CollectionListView
  v-else
  :items="notesWithType"
  view-mode="grid"
/>

</div>
