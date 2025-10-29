---
title: Collection
---

<script setup>
import { useRoute } from 'vitepress';
import { computed } from 'vue';
import { data as collectionsData } from '../.vitepress/loaders/collections.data.js';
import { evaluateTagQuery } from '../.vitepress/services/collectionService.js';
import { data as items } from '../.vitepress/loaders/items.data.js';
import CollectionView from '../.vitepress/components/collections/CollectionView.vue';

const route = useRoute();

// Extract collections array from data loader response
const collections = computed(() => collectionsData.collections);
const collectionsMeta = computed(() => collectionsData.meta);

// Extract slug from route path
const slug = computed(() => {
  // Path format: /collections/my-collection or /collections/my-collection.html
  const path = route.path;
  return path.split('/').pop().replace('.html', '');
});

// Find collection by slug from data loader
const collection = computed(() => {
  return collections.value.find(c => c.slug === slug.value);
});

// Get items matching collection's tag query
const collectionItems = computed(() => {
  if (!collection.value) return [];
  
  const tagQuery = collection.value.tag_query;
  
  // Filter items using the collection service's tag query evaluator
  return items.filter(item => {
    const itemTags = item.data.tags || [];
    return evaluateTagQuery(itemTags, tagQuery);
  });
});
</script>

<CollectionView 
  v-if="collection" 
  :collection="collection" 
  :items="collectionItems" 
/>

<div v-else class="not-found">
  <h1>Collection Not Found</h1>
  <p>The collection "{{ slug }}" does not exist or is not public.</p>
  <a href="/collections/">← Back to Collections</a>
</div>

<style scoped>
.not-found {
  padding: 4rem 2rem;
  text-align: center;
}

.not-found h1 {
  color: var(--vp-c-text-1);
  margin-bottom: 1rem;
}

.not-found p {
  color: var(--vp-c-text-2);
  margin-bottom: 2rem;
}

.not-found a {
  color: var(--vp-c-brand);
  text-decoration: none;
}

.not-found a:hover {
  text-decoration: underline;
}
</style>
