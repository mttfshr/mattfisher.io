# Items Gallery

<script setup>
import { data as items } from '../.vitepress/loaders/items.data.js';
import ItemCard from '../.vitepress/components/items/ItemCard.vue';
import AdminFab from '../.vitepress/components/items/AdminFab.vue';

const itemsByType = items.reduce((acc, item) => {
  if (!acc[item.type]) acc[item.type] = [];
  acc[item.type].push(item);
  return acc;
}, {});

const types = Object.keys(itemsByType).sort();
</script>

<div class="items-gallery">
  <!-- Admin FAB: Only visible in Create mode (dev) -->
  <AdminFab />
  
  <div v-for="type in types" :key="type" class="items-gallery__section">
    <h2 class="items-gallery__type-heading">
      {{ type.charAt(0).toUpperCase() + type.slice(1) }}s
      <span class="items-gallery__count">({{ itemsByType[type].length }})</span>
    </h2>
    
    <div class="items-gallery__grid">
      <ItemCard 
        v-for="item in itemsByType[type]" 
        :key="item.id"
        :item="item"
        @click="navigateToItem(item)"
      />
    </div>
  </div>
</div>

<script>
export default {
  methods: {
    navigateToItem(item) {
      window.location.href = `/items/${item.slug}`;
    }
  }
};
</script>

<style scoped>
.items-gallery {
  padding: 2rem 0;
}

.items-gallery__section {
  margin-bottom: 4rem;
}

.items-gallery__type-heading {
  font-size: 1.75rem;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.items-gallery__count {
  font-size: 1rem;
  font-weight: normal;
  color: var(--vp-c-text-3);
}

.items-gallery__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}
</style>
