<!--
  CollectionListView Component
  Spec: 007-collection-visibility-model
  Task: T040
  
  Displays collection items in either list or grid layout.
  Used by CollectionView to render items based on selected view mode.
  
  Props:
  - items: Array of item objects to display
  - viewMode: 'grid' | 'list' (default: 'grid')
-->

<template>
  <div :class="['collection-list-view', `view-mode-${viewMode}`]">
    <!-- Grid View -->
    <div v-if="viewMode === 'grid'" class="grid-layout">
      <ItemThumbnailCard
        v-for="item in items"
        :key="item.id"
        :item="item"
      />
    </div>
    
    <!-- List View -->
    <div v-else class="list-layout">
      <div
        v-for="item in items"
        :key="item.id"
        class="item-row"
      >
        <!-- Thumbnail (small) -->
        <a
          v-if="item.data.thumbnail"
          :href="`/items/${item.slug}`"
          class="item-thumbnail-small"
        >
          <img
            :src="item.data.thumbnail"
            :alt="item.data.title || 'Item thumbnail'"
            loading="lazy"
            @error="handleImageError"
          />
        </a>

        <div class="item-main">
          <span class="item-type-badge">{{ item.type }}</span>
          <a
            :href="`/items/${item.slug}`"
            class="item-title"
          >
            {{ item.data.title || 'Untitled' }}
          </a>
        </div>
        
        <div v-if="item.data.tags && item.data.tags.length > 0" class="item-tags-inline">
          <span
            v-for="tag in item.data.tags.slice(0, 3)"
            :key="tag"
            class="tag-small"
          >
            {{ tag }}
          </span>
          <span v-if="item.data.tags.length > 3" class="tag-more">
            +{{ item.data.tags.length - 3 }}
          </span>
        </div>
        
        <div class="item-meta">
          <span class="item-date-compact">
            {{ formatDate(item.created_at) }}
          </span>
        </div>
      </div>
    </div>
    
    <!-- Empty State -->
    <div v-if="items.length === 0" class="empty-state">
      <p>No items in this collection</p>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from 'vue';
import ItemThumbnailCard from '../items/ItemThumbnailCard.vue';

const props = defineProps({
  items: {
    type: Array,
    required: true
  },
  viewMode: {
    type: String,
    default: 'grid',
    validator: (value) => ['grid', 'list'].includes(value)
  }
});

/**
 * Format date for display
 */
const formatDate = (dateString) => {
  if (!dateString) return 'No date';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

/**
 * Handle image load errors - show placeholder
 */
const handleImageError = (event) => {
  console.warn(`Failed to load thumbnail: ${event.target.src}`);
  const img = event.target;
  img.style.display = 'none';
};
</script>

<style scoped>
.collection-list-view {
  width: 100%;
}

/* Grid Layout */
.grid-layout {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  grid-auto-rows: min-content;
  gap: 1.25rem;
  margin: 2rem 0;
  align-items: start;
}

/* List Layout */
.list-layout {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 2rem 0;
}

.item-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.875rem 1rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  transition: all 0.2s;
}

.item-row:hover {
  border-color: var(--vp-c-brand);
  background: var(--vp-c-bg-mute);
}

/* Thumbnail (small for list view) */
.item-thumbnail-small {
  display: block;
  width: 60px;
  height: 60px;
  border-radius: 6px;
  overflow: hidden;
  background: var(--vp-c-bg-mute);
  flex-shrink: 0;
}

.item-thumbnail-small img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.2s ease;
}

.item-row:hover .item-thumbnail-small img {
  transform: scale(1.1);
}

.item-main {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
  min-width: 0;
}

.item-type-badge {
  padding: 0.25rem 0.5rem;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand);
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  white-space: nowrap;
}

.item-title {
  font-weight: 500;
  color: var(--vp-c-text-1);
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-title:hover {
  color: var(--vp-c-brand);
  text-decoration: underline;
}

.item-tags-inline {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-shrink: 0;
}

.tag-small {
  padding: 0.125rem 0.375rem;
  background: var(--vp-c-bg-mute);
  border-radius: 3px;
  font-size: 0.75rem;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}

.tag-more {
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}

.item-meta {
  flex-shrink: 0;
}

.item-date-compact {
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
  white-space: nowrap;
}

/* Empty State */
.empty-state {
  padding: 4rem 2rem;
  text-align: center;
  color: var(--vp-c-text-3);
}

.empty-state p {
  margin: 0;
  font-size: 1rem;
}

/* Responsive */
@media (max-width: 768px) {
  .grid-layout {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 1rem;
  }

  .item-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .item-main {
    width: 100%;
  }

  .item-tags-inline {
    flex-wrap: wrap;
  }
}
</style>
