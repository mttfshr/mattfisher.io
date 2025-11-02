---
title: Log
description: Chronological feed of creative process notes and updates
---

<div class="zone-vibrant">

<script setup>
import { computed } from 'vue';
import { data as logData } from '../.vitepress/loaders/log.data.js';
import ContentGallery from '../.vitepress/components/gallery/ContentGallery.vue';

// Add type field to log entries for ContentGallery
const logEntries = computed(() => {
  return logData.entries.map(entry => ({
    ...entry,
    type: 'log' // Add type for ContentGallery component mapping
  }));
});
</script>

<!-- Unified Gallery -->
<ContentGallery :items="logEntries" />

</div>
