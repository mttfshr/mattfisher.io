<div class="zone-vibrant">

<script setup>
import { ref, computed, onMounted } from 'vue';
import { data as items } from '../.vitepress/loaders/items.data.js';
import ContentGallery from '../.vitepress/components/gallery/ContentGallery.vue';
import AdminFab from '../.vitepress/components/items/AdminFab.vue';

// Get tag filter from URL query parameter
const filterTag = ref('');

onMounted(() => {
  const urlParams = new URLSearchParams(window.location.search);
  filterTag.value = urlParams.get('tag') || '';
});

function clearFilter() {
  filterTag.value = '';
  window.history.pushState({}, '', '/items/');
}

// Filter items by tag if specified
const filteredItems = computed(() => {
  if (!filterTag.value) return items;

  return items.filter(item => {
    const data = typeof item.data === 'string' ? JSON.parse(item.data) : item.data;
    const tags = data?.tags || [];
    return tags.includes(filterTag.value);
  });
});

function handleItemClick(item) {
  window.location.href = `/items/${item.slug}`;
}
</script>

<!-- Admin FAB: Only visible in Create mode (dev) -->
<AdminFab />

<!-- Tag Filter Badge -->
<div v-if="filterTag" class="filter-badge">
  <span class="filter-text">Filtered by: <strong>#{{ filterTag }}</strong></span>
  <button @click="clearFilter" class="clear-filter" title="Clear filter">✕</button>
</div>

<!-- Unified Gallery -->
<ContentGallery
  :items="filteredItems"
  @click="handleItemClick"
>
  <template #empty>
    <div v-if="filterTag" class="empty-with-filter">
      <p>No items found with tag #{{ filterTag }}</p>
      <button @click="clearFilter" class="btn-clear">Show All Items</button>
    </div>
    <p v-else>No items to display</p>
  </template>
</ContentGallery>

<style scoped>
.filter-badge {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  background: #e3f2fd;
  border: 2px solid #4a90e2;
  border-radius: 24px;
  margin-bottom: 2rem;
  font-size: 14px;
  color: #1976d2;
}

.filter-text {
  font-weight: 500;
}

.clear-filter {
  background: none;
  border: none;
  font-size: 18px;
  color: #666;
  cursor: pointer;
  padding: 0 4px;
  transition: color 0.2s;
  line-height: 1;
}

.clear-filter:hover {
  color: #c62828;
}

.empty-with-filter {
  text-align: center;
}

.empty-with-filter p {
  margin-bottom: 1.5rem;
  font-size: 18px;
}

.btn-clear {
  padding: 10px 20px;
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-clear:hover {
  background: #357abd;
}
</style>

</div>
