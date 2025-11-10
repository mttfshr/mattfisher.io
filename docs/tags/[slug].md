---
layout: false
---

<script setup>
import { data as itemsData } from '../.vitepress/loaders/items.data.js';
import { useRoute } from 'vitepress';
import CollectionListView from '../.vitepress/components/collections/CollectionListView.vue';
import { computed } from 'vue';

const route = useRoute();
const tag = route.path.split('/').filter(Boolean).pop().replace('.html', '');

// Filter items that have this tag
const taggedItems = computed(() => {
  return itemsData.filter(item => {
    const tags = item.data?.tags || [];
    return tags.includes(tag);
  });
});
</script>

<div class="zone-vibrant">
  <div v-if="taggedItems.length > 0" style="padding: 2rem 0;">
    <div style="margin-bottom: 2rem;">
      <h1 style="margin: 0; font-size: 2rem;">{{ tag }}</h1>
      <p style="opacity: 0.7; margin: 0.5rem 0 0;">{{ taggedItems.length }} item{{ taggedItems.length !== 1 ? 's' : '' }}</p>
    </div>

    <CollectionListView
      :items="taggedItems"
      view-mode="grid"
    />
  </div>

  <div v-else style="padding: 2rem; text-align: center;">
    <h1>No Items Found</h1>
    <p>No items found with tag "{{ tag }}".</p>
    <a href="/workbook/" style="color: var(--vp-c-brand);">← Back to Workbook</a>
  </div>
</div>
