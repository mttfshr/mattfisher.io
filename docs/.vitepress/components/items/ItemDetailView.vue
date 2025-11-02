<template>
  <div class="item-detail-view">
    <!-- Private indicator (dev mode only) -->
    <div v-if="isDev && !item.public" class="private-indicator" title="Private - not visible in production">
      🔒
    </div>

    <!-- Item content (type-specific renderer) -->
    <div class="item-content">
      <component :is="detailComponent" :item="item" />

      <!-- Metadata card (expands inline) -->
      <ItemMetadataPanel
        :item="item"
        :is-visible="showMetadata"
      />
    </div>

    <!-- Metadata toggle FAB -->
    <button
      class="metadata-fab"
      @click="toggleMetadata"
      :aria-label="showMetadata ? 'Hide metadata' : 'Show metadata'"
      :class="{ active: showMetadata }"
    >
      <span class="fab-icon">{{ showMetadata ? '×' : 'i' }}</span>
    </button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useDevMode } from '../../composables/useDevMode.js';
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

  return typeMap[props.item.type] || NoteDetail; // Fallback to NoteDetail for unknown types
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
  font-size: 24px;
  font-weight: bold;
  line-height: 1;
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

  .fab-icon {
    font-size: 20px;
  }
}
</style>
