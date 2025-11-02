---
title: Collections
---

<div class="zone-vibrant">

<script setup>
import { computed } from 'vue';
import { data as collectionsData } from '../.vitepress/loaders/collections.data.js';
import ContentGallery from '../.vitepress/components/gallery/ContentGallery.vue';

// Extract collections array and add type field for ContentGallery
const collections = computed(() => {
  return collectionsData.collections.map(collection => ({
    ...collection,
    type: 'collection', // Add type for ContentGallery component mapping
    created_at: collection.created_at || collection.updated_at // Ensure sortable date field
  }));
});
</script>

<!-- Unified Gallery -->
<ContentGallery :items="collections" />

</div>
