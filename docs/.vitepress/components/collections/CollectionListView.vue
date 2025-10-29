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
      <div
        v-for="item in items"
        :key="item.id"
        class="item-card"
      >
        <div class="item-header">
          <span class="item-type">{{ item.type }}</span>
          <a 
            :href="`/items/${item.slug}`"
            class="item-link"
            :title="`View ${item.data.title || 'item'}`"
          >
            {{ item.data.title || 'Untitled' }}
          </a>
        </div>
        
        <div v-if="item.data.tags && item.data.tags.length > 0" class="item-tags">
          <span
            v-for="tag in item.data.tags"
            :key="tag"
            class="tag"
          >
            {{ tag }}
          </span>
        </div>
        
        <div v-if="item.data.description" class="item-description">
          {{ item.data.description }}
        </div>
        
        <div class="item-footer">
          <span class="item-date">
            {{ formatDate(item.created_at) }}
          </span>
        </div>
      </div>
    </div>
    
    <!-- List View -->
    <div v-else class="list-layout">
      <div
        v-for="item in items"
        :key="item.id"
        class="item-row"
      >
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
</script>

<style scoped>
.collection-list-view {
  width: 100%;
}

/* Grid Layout */
.grid-layout {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  margin: 2rem 0;
}

.item-card {
  display: flex;
  flex-direction: column;
  padding: 1.25rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  transition: all 0.2s;
}

.item-card:hover {
  border-color: var(--vp-c-brand);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.item-header {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.item-type {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand);
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  width: fit-content;
}

.item-link {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.item-link:hover {
  color: var(--vp-c-brand);
  text-decoration: underline;
}

.item-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.tag {
  padding: 0.25rem 0.5rem;
  background: var(--vp-c-bg-mute);
  border-radius: 4px;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
}

.item-description {
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  line-height: 1.5;
  margin-bottom: 0.75rem;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-footer {
  margin-top: auto;
  padding-top: 0.75rem;
  border-top: 1px solid var(--vp-c-divider);
}

.item-date {
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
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
    grid-template-columns: 1fr;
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
