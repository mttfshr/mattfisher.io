<template>
  <div class="collection-view">
    <!-- Dev Mode: Preview Toggle -->
    <div v-if="isDev" class="dev-tools">
      <label class="preview-toggle">
        <input 
          type="checkbox" 
          v-model="previewAsVisitor"
        />
        <span>Preview as Visitor (public only)</span>
      </label>
    </div>

    <!-- Collection Content (conditionally shown) -->
    <div v-if="shouldShowCollection">
      <!-- Header (hidden for full-screen views) -->
      <header v-if="!isFullscreenView" class="collection-header">
        <div class="header-main">
          <h1>{{ collection.name }}</h1>
        </div>
        <p v-if="collection.description" class="collection-description">
          {{ collection.description }}
        </p>
        <div class="collection-meta">
          <span class="item-count">{{ items.length }} items</span>
          <span v-if="collection.public" class="visibility-badge public">Public</span>
          <span v-else class="visibility-badge private">Private</span>
        </div>
      </header>

      <!-- Items Display (with conditional full-screen wrapper) -->
      <div
        v-if="items.length > 0"
        :class="['items-container', { 'fullscreen': isFullscreenView }]"
      >
        <!-- Spatial View - Editable Canvas (Dev Mode) -->
        <IdeaSpaceCanvas
          v-if="viewMode === 'spatial' && isDev"
          :collection-id="collection.id"
        />

        <!-- Spatial View - Read-Only Viewer (Production) -->
        <IdeaSpaceViewer
          v-else-if="viewMode === 'spatial'"
          :collection-id="collection.id"
          :items="items"
          :positions="spatialPositions"
        />

        <!-- List/Grid Views -->
        <CollectionListView
          v-else-if="viewMode === 'grid' || viewMode === 'list'"
          :items="items"
          :view-mode="viewMode"
        />

        <!-- Workbook View -->
        <WorkbookViewer
          v-else-if="viewMode === 'folio'"
          :collection="collection"
          :items="items"
          v-model:metadata-visible="workbookMetadataVisible"
        />
      </div>

      <!-- Empty State -->
      <div v-else class="empty-state">
        <p>No items match this collection's tag query yet.</p>
        <p class="hint">Tag query: <code>{{ formatTagQuery(collection.tag_query) }}</code></p>
      </div>
    </div>

    <!-- Hidden in Preview Mode -->
    <div v-else class="preview-hidden">
      <h1>Collection Hidden in Preview Mode</h1>
      <p>This collection is private and would not be visible to visitors.</p>
      <p class="hint">
        Uncheck "Preview as Visitor" to view private collections.
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject } from 'vue';
import { useDevMode } from '@composables/useDevMode.js';
import CollectionListView from './CollectionListView.vue';
import IdeaSpaceViewer from '../spatial/IdeaSpaceViewer.vue';
import IdeaSpaceCanvas from '../spatial/IdeaSpaceCanvas.vue';
import WorkbookViewer from '../workbook/WorkbookViewer.vue';

const props = defineProps({
  collection: {
    type: Object,
    required: true
  },
  items: {
    type: Array,
    default: () => []
  }
});

// View mode state - injected from global Layout
const viewMode = inject('globalViewMode', ref('grid'));

// Workbook metadata visibility - injected from global Layout
const workbookMetadataVisible = inject('globalMetadataVisible', ref(false));

// Check if current view should be full-screen
const isFullscreenView = computed(() =>
  viewMode.value === 'spatial' || viewMode.value === 'folio'
);

// Spatial positions state
const spatialPositions = ref([]);

// Dev mode detection
const { isDev } = useDevMode();

// Preview as visitor toggle (dev mode only)
const previewAsVisitor = ref(false);

// Show collection based on preview mode
const shouldShowCollection = computed(() => {
  if (!isDev.value) {
    // Production: only show if public
    return props.collection.public;
  }
  
  if (previewAsVisitor.value) {
    // Dev mode with preview: simulate visitor experience
    return props.collection.public;
  }
  
  // Dev mode without preview: show all collections
  return true;
});

function formatTagQuery(query) {
  if (query.type === 'tag') {
    return query.value;
  }
  if (query.operator) {
    return `${query.operator}(...)`;
  }
  return JSON.stringify(query);
}

// Load spatial positions for the collection
async function loadSpatialPositions() {
  try {
    const response = await fetch(`/api/collections/${props.collection.id}/positions`);
    if (response.ok) {
      spatialPositions.value = await response.json();
    }
  } catch (error) {
    console.error('Error loading spatial positions:', error);
    spatialPositions.value = [];
  }
}

// Lifecycle
onMounted(() => {
  loadSpatialPositions();
});
</script>

<style scoped>
.collection-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

/* Dev Tools */
.dev-tools {
  position: sticky;
  top: 0;
  z-index: 10;
  padding: 0.75rem 1rem;
  margin: -2rem -2rem 2rem -2rem;
  background: var(--vp-c-bg-soft);
  border-bottom: 2px solid var(--vp-c-brand);
  backdrop-filter: blur(8px);
}

.preview-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--vp-c-text-1);
}

.preview-toggle input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.preview-toggle span {
  user-select: none;
}

.collection-header {
  margin-bottom: 3rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid var(--vp-c-divider);
}

.header-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  gap: 1rem;
}

.collection-header h1 {
  margin: 0;
  color: var(--vp-c-text-1);
}

.collection-description {
  font-size: 1.125rem;
  color: var(--vp-c-text-2);
  margin: 0 0 1rem 0;
  line-height: 1.6;
}

.collection-meta {
  display: flex;
  gap: 1rem;
  align-items: center;
  font-size: 0.875rem;
}

.item-count {
  color: var(--vp-c-text-3);
}

.visibility-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.75rem;
}

.visibility-badge.public {
  background: #d4edda;
  color: #155724;
}

.visibility-badge.private {
  background: #f8d7da;
  color: #721c24;
}

.empty-state {
  padding: 4rem 2rem;
  text-align: center;
  color: var(--vp-c-text-3);
}

.empty-state p {
  margin: 0.5rem 0;
}

.empty-state .hint {
  font-size: 0.875rem;
}

.empty-state code {
  background: var(--vp-c-bg-soft);
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-family: monospace;
}

/* Preview Hidden State */
.preview-hidden {
  padding: 4rem 2rem;
  text-align: center;
  background: var(--vp-c-bg-soft);
  border: 2px dashed var(--vp-c-divider);
  border-radius: 8px;
}

.preview-hidden h1 {
  color: var(--vp-c-text-2);
  margin-bottom: 1rem;
}

.preview-hidden p {
  color: var(--vp-c-text-3);
  margin: 0.5rem 0;
}

.preview-hidden .hint {
  font-size: 0.875rem;
  margin-top: 1rem;
}

/* Shared full-screen container for spatial and workbook views */
.items-container.fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  z-index: 1000;
  background: var(--vp-c-bg);
  margin: 0;
  padding: 0;
}

/* Responsive */
@media (max-width: 768px) {
  .header-main {
    flex-direction: column;
    align-items: flex-start;
  }

  .dev-tools {
    margin: -2rem -1rem 1rem -1rem;
  }
}
</style>
