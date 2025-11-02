<template>
  <div class="collection-switcher-fab">
    <button
      class="fab-main"
      :class="{ 'expanded': isExpanded }"
      @click="toggleExpanded"
      aria-label="Switch collection"
    >
      <span class="fab-icon" v-if="!isExpanded">📁</span>
      <span class="fab-icon fab-icon-close" v-else>✕</span>
    </button>

    <transition name="fab-menu">
      <div v-if="isExpanded" class="fab-menu">
        <div class="fab-menu-header">
          <span class="fab-menu-title">Collections</span>
        </div>

        <div class="fab-menu-scroll">
          <a
            v-for="collection in availableCollections"
            :key="collection.id"
            :href="`/collections/${collection.slug}`"
            class="fab-option"
            :class="{ 'active': currentCollectionSlug === collection.slug }"
          >
            <span class="fab-option-icon">{{ getCollectionIcon(collection) }}</span>
            <span class="fab-option-label">{{ collection.name }}</span>
          </a>

          <div v-if="availableCollections.length === 0" class="fab-empty">
            No collections available
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vitepress';
import { data as collectionsData } from '../../loaders/collections.data.js';

const props = defineProps({
  currentCollectionSlug: {
    type: String,
    default: null
  }
});

const route = useRoute();
const isExpanded = ref(false);

function toggleExpanded() {
  isExpanded.value = !isExpanded.value;
}

// Get available collections from data loader
const availableCollections = computed(() => {
  return collectionsData.collections || [];
});

// Simple icon mapping based on collection name or tags
function getCollectionIcon(collection) {
  const name = collection.name.toLowerCase();

  // Common collection types
  if (name.includes('music') || name.includes('sound')) return '🎵';
  if (name.includes('video') || name.includes('film')) return '🎬';
  if (name.includes('photo') || name.includes('image')) return '📷';
  if (name.includes('code') || name.includes('dev')) return '💻';
  if (name.includes('art') || name.includes('design')) return '🎨';
  if (name.includes('book') || name.includes('read')) return '📚';
  if (name.includes('note') || name.includes('writing')) return '📝';

  // Default
  return '📂';
}
</script>

<style scoped>
.collection-switcher-fab {
  position: relative;
}

/* Main FAB Button */
.fab-main {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--vp-c-brand);
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fab-main:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}

.fab-main.expanded {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}

.fab-icon {
  font-size: 24px;
  line-height: 1;
}

.fab-icon-close {
  font-size: 20px;
}

/* Expanded Menu */
.fab-menu {
  position: absolute;
  bottom: calc(100% + 0.75rem);
  right: 0;
  min-width: 220px;
  max-width: 280px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  backdrop-filter: blur(8px);
}

.fab-menu-header {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}

.fab-menu-title {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--vp-c-text-2);
}

.fab-menu-scroll {
  max-height: 300px;
  overflow-y: auto;
}

.fab-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: background 0.2s ease;
  border-bottom: 1px solid var(--vp-c-divider);
}

.fab-option:last-child {
  border-bottom: none;
}

.fab-option:hover {
  background: var(--vp-c-bg);
}

.fab-option.active {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand);
}

.fab-option-icon {
  font-size: 18px;
  line-height: 1;
  min-width: 20px;
  text-align: center;
}

.fab-option-label {
  font-size: 14px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fab-empty {
  padding: 2rem 1rem;
  text-align: center;
  color: var(--vp-c-text-3);
  font-size: 14px;
}

/* Scrollbar styling */
.fab-menu-scroll::-webkit-scrollbar {
  width: 6px;
}

.fab-menu-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.fab-menu-scroll::-webkit-scrollbar-thumb {
  background: var(--vp-c-divider);
  border-radius: 3px;
}

.fab-menu-scroll::-webkit-scrollbar-thumb:hover {
  background: var(--vp-c-text-3);
}

/* Menu transition */
.fab-menu-enter-active,
.fab-menu-leave-active {
  transition: all 0.2s ease;
}

.fab-menu-enter-from,
.fab-menu-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.95);
}

/* Responsive */
@media (max-width: 768px) {
  .fab-main {
    width: 48px;
    height: 48px;
  }

  .fab-icon {
    font-size: 20px;
  }

  .fab-menu {
    min-width: 200px;
    max-width: 240px;
  }

  .fab-menu-scroll {
    max-height: 240px;
  }

  .fab-option {
    padding: 0.625rem 0.875rem;
  }

  .fab-option-icon {
    font-size: 16px;
  }

  .fab-option-label {
    font-size: 13px;
  }
}
</style>
