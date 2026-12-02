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

      <!-- Metadata card (expands inline). Pins show their facts on the page itself. -->
      <ItemMetadataPanel
        v-if="hasMetadataPanel"
        :item="item"
        :is-visible="showMetadata"
        :collections="itemCollections"
      />
    </div>

  </div>
</template>

<script setup>
import { ref, computed, inject, watchEffect, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vitepress';
import { useDevMode } from '../../composables/useDevMode.js';
import { data as items } from '../../loaders/items.data.js';
import { data as collectionsData } from '../../loaders/collections.data.js';
import { evaluateTagQuery } from '@utils/tagQueryUtils.js';
import { statusIcons, navigationIcons } from '@utils/iconRegistry.js';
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

// Metadata visibility state - injected from global Layout
const showMetadata = inject('globalMetadataVisible', ref(false));

// Pins show their facts on the page, so the metadata panel and its menu toggle are off for them
const metadataAvailable = inject('globalMetadataAvailable', ref(true));
const hasMetadataPanel = computed(() => props.item.type !== 'pin');
watchEffect(() => { metadataAvailable.value = hasMetadataPanel.value; });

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
  metadataAvailable.value = true;
  document.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.item-detail-view {
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 1.25rem 2rem 3rem;
}

/* Private indicator - simple icon */
.private-indicator {
  position: fixed;
  top: 1rem;
  left: 1rem;
  opacity: 0.5;
  z-index: 100;
  cursor: help;
}

/* Breadcrumb and previous/next sit on one compact row */
.breadcrumb-nav,
.sequential-nav {
  max-width: 1400px;
  margin: 0 auto;
  display: inline-flex;
}

.breadcrumb-nav { margin-right: 0.5rem; }

.sequential-nav {
  float: right;
  gap: 0.4rem;
}

.breadcrumb-link,
.nav-button {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.25rem 0.7rem;
  background: transparent;
  border: 1px solid var(--vibrant-line);
  border-radius: var(--radius-sm);
  color: var(--vibrant-text-secondary);
  font: inherit;
  font-size: 0.8125rem;
  text-decoration: none;
  cursor: pointer;
  transition: background var(--transition-fast), color var(--transition-fast), border-color var(--transition-fast);
}

.breadcrumb-link svg,
.nav-button svg { flex-shrink: 0; }

.breadcrumb-link:hover,
.nav-button:hover:not(:disabled) {
  background: var(--vibrant-tint);
  border-color: var(--vibrant-border-hover);
  color: var(--vibrant-text-primary);
}

.nav-button:disabled { opacity: 0.3; cursor: default; }
.nav-button.next { flex-direction: row-reverse; }

/* Item content */
.item-content {
  clear: both;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding-top: 1.25rem;
}

@media (max-width: 768px) {
  .item-detail-view { padding: 1rem; }
}
</style>
