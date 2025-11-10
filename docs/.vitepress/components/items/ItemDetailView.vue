<template>
  <div class="item-detail-view">
    <!-- Private indicator (dev mode only) -->
    <div v-if="isDev && !item.public" class="private-indicator" title="Private - not visible in production">
      <component :is="statusIcons.private" :size="24" />
    </div>

    <!-- Breadcrumb navigation -->
    <nav class="breadcrumb-nav" v-if="breadcrumbLink">
      <a :href="breadcrumbLink.url" class="breadcrumb-link">
        <component :is="navigationIcons.back" :size="16" />
        {{ breadcrumbLink.label }}
      </a>
    </nav>

    <!-- Sequential navigation -->
    <div class="sequential-nav" v-if="hasSequentialNav">
      <button
        class="nav-button prev"
        @click="navigatePrevious"
        :disabled="!previousItem"
        :title="previousItem ? `Previous: ${previousItem.title}` : 'No previous item'"
      >
        <component :is="navigationIcons.back" :size="16" />
        Previous
      </button>
      <button
        class="nav-button next"
        @click="navigateNext"
        :disabled="!nextItem"
        :title="nextItem ? `Next: ${nextItem.title}` : 'No next item'"
      >
        Next
        <component :is="navigationIcons.forward" :size="16" />
      </button>
    </div>

    <!-- Item content (type-specific renderer) -->
    <div class="item-content">
      <component :is="detailComponent" :item="item" />

      <!-- Metadata card (expands inline) -->
      <ItemMetadataPanel
        :item="item"
        :is-visible="showMetadata"
        :collections="itemCollections"
      />
    </div>

    <!-- Metadata toggle FAB -->
    <button
      class="metadata-fab"
      @click="toggleMetadata"
      :aria-label="showMetadata ? 'Hide metadata' : 'Show metadata'"
      :class="{ active: showMetadata }"
    >
      <X v-if="showMetadata" :size="20" class="fab-icon" />
      <Info v-else :size="20" class="fab-icon" />
    </button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vitepress';
import { useDevMode } from '../../composables/useDevMode.js';
import { data as items } from '../../loaders/items.data.js';
import { data as collectionsData } from '../../loaders/collections.data.js';
import { evaluateTagQuery } from '@utils/tagQueryUtils.js';
import { statusIcons, navigationIcons } from '@utils/iconRegistry.js';
import { X, Info } from 'lucide-vue-next';
import VideoDetail from './VideoDetail.vue';
import ImageDetail from './ImageDetail.vue';
import SoundDetail from './SoundDetail.vue';
import InteractiveDetail from './InteractiveDetail.vue';
import PostDetail from './PostDetail.vue';
import NoteDetail from './NoteDetail.vue';
import PinDetail from './PinDetail.vue';
import LogDetail from './LogDetail.vue';
import ItemMetadataPanel from './ItemMetadataPanel.vue';

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
});

const route = useRoute();
const router = useRouter();
const { isDev } = useDevMode();

// Metadata visibility state
const showMetadata = ref(false);

// Toggle metadata panel
function toggleMetadata() {
  showMetadata.value = !showMetadata.value;
}

// Map item type to detail component
const detailComponent = computed(() => {
  const typeMap = {
    video: VideoDetail,
    image: ImageDetail,
    sound: SoundDetail,
    interactive: InteractiveDetail,
    post: PostDetail,
    note: NoteDetail,
    pin: PinDetail,
    log: LogDetail
  };

  return typeMap[props.item.type] || NoteDetail;
});

// Context detection from query params
const contextFrom = computed(() => {
  return route.query?.from || null;
});

const viewMode = computed(() => {
  return route.query?.view || null;
});

// Breadcrumb link based on context
const breadcrumbLink = computed(() => {
  if (contextFrom.value) {
    // From collection
    const collection = collectionsData.collections.find(c => c.slug === contextFrom.value);
    if (collection) {
      const url = `/collections/${collection.slug}${viewMode.value ? `?view=${viewMode.value}` : ''}`;
      return { url, label: collection.name };
    }
  }
  // Default: back to all items
  return { url: '/items/', label: 'All Items' };
});

// Find collections this item belongs to
const itemCollections = computed(() => {
  return collectionsData.collections.filter(collection => {
    const itemTags = props.item.data.tags || [];
    return evaluateTagQuery(itemTags, collection.tag_query);
  });
});

// Sequential navigation: calculate item sequence based on context
const itemSequence = computed(() => {
  if (contextFrom.value) {
    // Get items from specific collection
    const collection = collectionsData.collections.find(c => c.slug === contextFrom.value);
    if (collection) {
      return items.filter(item => {
        const itemTags = item.data.tags || [];
        return evaluateTagQuery(itemTags, collection.tag_query);
      });
    }
  }
  // Default: all items in chronological order
  return items;
});

const currentIndex = computed(() => {
  return itemSequence.value.findIndex(i => i.slug === props.item.slug);
});

const previousItem = computed(() => {
  if (currentIndex.value > 0) {
    return itemSequence.value[currentIndex.value - 1];
  }
  return null;
});

const nextItem = computed(() => {
  if (currentIndex.value < itemSequence.value.length - 1) {
    return itemSequence.value[currentIndex.value + 1];
  }
  return null;
});

const hasSequentialNav = computed(() => {
  return itemSequence.value.length > 1;
});

// Navigate to previous/next item
function navigatePrevious() {
  if (previousItem.value) {
    const query = contextFrom.value ? { from: contextFrom.value } : {};
    if (viewMode.value) query.view = viewMode.value;
    router.go(`/items/${previousItem.value.slug}${buildQueryString(query)}`);
  }
}

function navigateNext() {
  if (nextItem.value) {
    const query = contextFrom.value ? { from: contextFrom.value } : {};
    if (viewMode.value) query.view = viewMode.value;
    router.go(`/items/${nextItem.value.slug}${buildQueryString(query)}`);
  }
}

function buildQueryString(params) {
  const keys = Object.keys(params);
  if (keys.length === 0) return '';
  return '?' + keys.map(key => `${key}=${encodeURIComponent(params[key])}`).join('&');
}

// Keyboard shortcuts
function handleKeydown(e) {
  // Arrow left = previous
  if (e.key === 'ArrowLeft' && previousItem.value && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    navigatePrevious();
  }
  // Arrow right = next
  if (e.key === 'ArrowRight' && nextItem.value && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    navigateNext();
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.item-detail-view {
  width: 100%;
  min-height: 100vh;
  padding: 2rem;
}

/* Private indicator - simple icon */
.private-indicator {
  position: fixed;
  top: 1rem;
  left: 1rem;
  font-size: 24px;
  opacity: 0.6;
  z-index: 100;
  cursor: help;
}

/* Breadcrumb navigation */
.breadcrumb-nav {
  max-width: 1400px;
  margin: 0 auto 2rem auto;
}

.breadcrumb-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  color: var(--vp-c-text-1);
  text-decoration: none;
  font-size: 0.95rem;
  transition: all 0.2s ease;
}

.breadcrumb-link svg {
  flex-shrink: 0;
}

.breadcrumb-link:hover {
  background: var(--vp-c-brand-soft);
  border-color: var(--vp-c-brand);
  color: var(--vp-c-brand);
}

/* Sequential navigation */
.sequential-nav {
  max-width: 1400px;
  margin: 0 auto 2rem auto;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.nav-button {
  flex: 1;
  max-width: 200px;
  padding: 0.75rem 1.5rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  color: var(--vp-c-text-1);
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
}

.nav-button svg {
  flex-shrink: 0;
}

.nav-button:hover:not(:disabled) {
  background: var(--vp-c-brand);
  border-color: var(--vp-c-brand);
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.nav-button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.nav-button.prev {
  flex-direction: row;
}

.nav-button.next {
  flex-direction: row-reverse;
}

/* Item content - full-screen layout */
.item-content {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
}

/* Metadata FAB */
.metadata-fab {
  position: fixed;
  bottom: 6.5rem;
  right: 2rem;
  width: 56px;
  height: 56px;
  background: var(--vp-c-brand);
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.2s ease;
  z-index: 1000;
}

.metadata-fab:hover {
  background: var(--vp-c-brand-dark);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}

.metadata-fab.active {
  background: var(--vp-c-text-1);
}

.fab-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Responsive */
@media (max-width: 768px) {
  .item-detail-view {
    padding: 1rem;
  }

  .metadata-fab {
    bottom: 1.5rem;
    right: 1.5rem;
    width: 48px;
    height: 48px;
  }

}
</style>
