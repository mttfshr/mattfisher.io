---
title: Collections
---

<script setup>
import { data as collectionsData } from '../.vitepress/loaders/collections.data.js';
import { computed } from 'vue';

// Extract collections array and metadata from data loader
const collections = computed(() => collectionsData.collections);
const collectionsMeta = computed(() => collectionsData.meta);
</script>

# Collections

<div class="collections-grid">
<a
  v-for="collection in collections"
  :key="collection.id"
  :href="`/collections/${collection.slug}`"
  class="collection-card"
>
  <div class="collection-header">
    <h2>{{ collection.name }}</h2>
    <span :class="['visibility-badge', collection.public ? 'public' : 'private']">
      {{ collection.public ? 'Public' : 'Private' }}
    </span>
  </div>
  
  <p v-if="collection.description" class="collection-description">
    {{ collection.description }}
  </p>
  
  <div class="collection-footer">
    <span class="collection-slug">/collections/{{ collection.slug }}</span>
  </div>
</a>
</div>

<div v-if="collections.length === 0" class="empty-state">
  <p>No collections found in database.</p>
</div>

<style scoped>
.collections-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin: 2rem 0;
}

.collection-card {
  display: block;
  padding: 1.5rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  text-decoration: none;
  transition: all 0.2s;
}

.collection-card:hover {
  border-color: var(--vp-c-brand);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.collection-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 0.75rem;
}

.collection-card h2 {
  margin: 0;
  font-size: 1.25rem;
  color: var(--vp-c-text-1);
}

.visibility-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.visibility-badge.public {
  background: #d4edda;
  color: #155724;
}

.visibility-badge.private {
  background: #f8d7da;
  color: #721c24;
}

.collection-description {
  margin: 0 0 1rem 0;
  font-size: 0.9375rem;
  color: var(--vp-c-text-2);
  line-height: 1.5;
}

.collection-footer {
  padding-top: 1rem;
  border-top: 1px solid var(--vp-c-divider);
}

.collection-slug {
  font-family: monospace;
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
}

.empty-state {
  padding: 4rem 2rem;
  text-align: center;
  color: var(--vp-c-text-3);
}

.empty-state p {
  margin: 0.5rem 0;
}

.empty-state .hint {
  font-size: 0.875rem;
}

.empty-state a {
  color: var(--vp-c-brand);
}
</style>
