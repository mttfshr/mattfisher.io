---
title: Home
---

<div class="zone-vibrant">

<script setup>
import { computed } from 'vue';
import { data as items } from './.vitepress/loaders/items.data.js';
import { data as collectionsData } from './.vitepress/loaders/collections.data.js';
import { data as logData } from './.vitepress/loaders/log.data.js';
import ContentGallery from './.vitepress/components/gallery/ContentGallery.vue';

// Combine recent content from all sources
const recentContent = computed(() => {
  const allContent = [];

  // Add items (limit to recent 12)
  items.slice(0, 12).forEach(item => {
    allContent.push({
      ...item,
      type: item.type // Already has correct type
    });
  });

  // Add collections (limit to recent 4)
  collectionsData.collections.slice(0, 4).forEach(collection => {
    allContent.push({
      ...collection,
      type: 'collection',
      created_at: collection.created_at || collection.updated_at
    });
  });

  // Add log entries (limit to recent 8)
  logData.entries.slice(0, 8).forEach(entry => {
    allContent.push({
      ...entry,
      type: 'log'
    });
  });

  return allContent;
});
</script>

<ContentGallery :items="recentContent" />

<div class="home-links">
  <a href="/items/" class="section-link">
    <span class="link-icon">📦</span>
    <span class="link-text">Browse All Items</span>
  </a>
  <a href="/collections/" class="section-link">
    <span class="link-icon">📁</span>
    <span class="link-text">Explore Collections</span>
  </a>
  <a href="/log/" class="section-link">
    <span class="link-icon">📝</span>
    <span class="link-text">Read Log</span>
  </a>
</div>

<style scoped>
.home-links {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin: 3rem 0 2rem;
}

.section-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1.25rem 1.5rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  text-decoration: none;
  transition: all 0.2s ease;
}

.section-link:hover {
  border-color: var(--vp-c-brand);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.link-icon {
  font-size: 1.5rem;
}

.link-text {
  font-weight: 600;
  color: var(--vp-c-text-1);
}

@media (max-width: 768px) {
  .home-links {
    grid-template-columns: 1fr;
  }
}
</style>

</div>

