---
layout: false
---

<script setup>
import { useRoute } from 'vitepress';
import { computed } from 'vue';
import { data as items } from '../.vitepress/loaders/items.data.js';
import ItemDetailView from '../.vitepress/components/items/ItemDetailView.vue';

const route = useRoute();

// Extract slug from route path
const slug = computed(() => {
  const path = route.path;
  return path.split('/').pop().replace('.html', '');
});

// Find item by slug from data loader
const item = computed(() => {
  return items.find(i => i.slug === slug.value);
});
</script>

<ItemDetailView v-if="item" :item="item" />

<div v-else class="not-found">
  <h1>Item Not Found</h1>
  <p>The item you're looking for doesn't exist or is not available.</p>
  <a href="/items/">← Back to Items</a>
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
