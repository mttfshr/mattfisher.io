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
            :alt="item.title || item.data.title || 'Item thumbnail'"
            loading="lazy"
            decoding="async"
            @error="handleImageError"
          />
        </a>

        <span v-else class="item-thumbnail-small" aria-hidden="true"></span>

        <div class="item-main">
          <a
            :href="`/items/${item.slug}`"
            class="item-title"
          >
            {{ item.title || item.data.title || 'Untitled' }}
          </a>
          <span class="item-type-badge">{{ item.type }}</span>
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

/* List Layout: compact rows with hairlines, the same density as the f_ dashboard tables
   (14px text, 7px row padding, pills for type and tags, no boxes). */
.list-layout {
  display: flex;
  flex-direction: column;
  margin: 1rem 0 2rem;
  max-width: 1180px;
  font-size: 0.875rem;
  line-height: 1.45;
}

.item-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.4rem 0.5rem;
  border-bottom: 1px solid var(--vibrant-line);
  transition: background var(--transition-fast);
}

.item-row:hover {
  background: var(--vibrant-tint);
}

.item-thumbnail-small {
  display: block;
  width: 28px;
  height: 28px;
  border-radius: 3px;
  overflow: hidden;
  background: var(--vibrant-tint);
  flex-shrink: 0;
}

.item-thumbnail-small img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.item-main {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex: 1;
  min-width: 0;
}

.item-title {
  font-weight: 400;
  color: var(--vibrant-text-primary);
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-title:hover {
  text-decoration: underline;
  text-decoration-color: var(--vibrant-text-tertiary);
}

.item-type-badge {
  padding: 0 0.45rem;
  border: 1px solid var(--vibrant-line);
  border-radius: 9px;
  color: var(--vibrant-text-tertiary);
  font-size: 0.6875rem;
  white-space: nowrap;
}

.item-tags-inline {
  display: flex;
  gap: 0.3rem;
  align-items: center;
  flex-shrink: 0;
}

.tag-small {
  padding: 0 0.45rem;
  border-radius: 9px;
  font-size: 0.6875rem;
  color: var(--vibrant-cyan);
  background: color-mix(in srgb, var(--vibrant-cyan) 10%, transparent);
  white-space: nowrap;
}

.tag-more {
  font-size: 0.6875rem;
  color: var(--vibrant-text-tertiary);
}

.item-meta {
  flex-shrink: 0;
  min-width: 6.5rem;
  text-align: right;
}

.item-date-compact {
  font-size: 0.75rem;
  color: var(--vibrant-text-tertiary);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

/* Empty State */
.empty-state {
  padding: 4rem 2rem;
  text-align: center;
  color: var(--vibrant-text-tertiary);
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
    flex-wrap: wrap;
    gap: 0.4rem 0.75rem;
  }

  .item-main {
    width: 100%;
  }

  .item-tags-inline {
    flex-wrap: wrap;
  }
}
</style>
