<template>
  <div class="content-gallery">
    <!-- Gallery Grid -->
    <div class="gallery-grid">
      <component
        v-for="item in sortedItems"
        :key="`${item.type}-${item.id}`"
        :is="getCardComponent(item.type)"
        :item="item"
        @click="handleClick(item)"
      />
    </div>

    <!-- Empty State -->
    <div v-if="sortedItems.length === 0" class="empty-state">
      <slot name="empty">
        <p>No items to display</p>
      </slot>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import ItemThumbnailCard from '../items/ItemThumbnailCard.vue';
import CollectionThumbnail from './CollectionThumbnail.vue';
import LogEntryCard from './LogEntryCard.vue';

const props = defineProps({
  items: {
    type: Array,
    required: true,
    // Each item should have: { id, type, created_at, ...otherData }
    // type can be: 'video', 'image', 'sound', 'interactive', 'post', 'note', 'pin', 'log', 'collection'
  },
  sortBy: {
    type: String,
    default: 'created_at', // Field to sort by
    validator: (value) => ['created_at', 'date', 'updated_at', 'title'].includes(value)
  },
  sortOrder: {
    type: String,
    default: 'desc', // 'asc' or 'desc'
    validator: (value) => ['asc', 'desc'].includes(value)
  }
});

const emit = defineEmits(['click']);

// Map content types to their card components
const cardComponents = {
  video: ItemThumbnailCard,
  image: ItemThumbnailCard,
  sound: ItemThumbnailCard,
  interactive: ItemThumbnailCard,
  post: ItemThumbnailCard,
  note: ItemThumbnailCard,
  pin: ItemThumbnailCard,
  log: LogEntryCard,
  collection: CollectionThumbnail
};

function getCardComponent(type) {
  return cardComponents[type] || ItemThumbnailCard;
}

// Sort items chronologically (most recent first by default)
const sortedItems = computed(() => {
  const sorted = [...props.items].sort((a, b) => {
    const dateA = new Date(a[props.sortBy] || a.created_at || a.date || 0);
    const dateB = new Date(b[props.sortBy] || b.created_at || b.date || 0);

    return props.sortOrder === 'desc'
      ? dateB - dateA  // Newest first
      : dateA - dateB; // Oldest first
  });

  return sorted;
});

function handleClick(item) {
  emit('click', item);
}
</script>

<style scoped>
.content-gallery {
  width: 100%;
  padding: 2rem 0;
}

/* CSS Grid Gallery - Dense, full-width layout */
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  grid-auto-rows: min-content;
  gap: 1.25rem;
  width: 100%;
  align-items: start;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: var(--vp-c-text-3);
}

.empty-state p {
  font-size: 1.125rem;
  margin: 0;
}

/* Responsive adjustments - more columns on larger screens */
@media (min-width: 1920px) {
  .gallery-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
}

@media (min-width: 2560px) {
  .gallery-grid {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  }
}

@media (max-width: 1200px) {
  .gallery-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
}

@media (max-width: 768px) {
  .gallery-grid {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 1rem;
  }

  .content-gallery {
    padding: 1rem 0;
  }
}

@media (max-width: 480px) {
  .gallery-grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 0.75rem;
  }
}
</style>
