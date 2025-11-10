<template>
  <div class="workbook-viewer">
    <!-- Loading State -->
    <div v-if="loading" class="workbook-loading">
      <div class="spinner"></div>
      <p>Loading workbook...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="workbook-error">
      <p>{{ error }}</p>
      <button @click="handleExit" class="btn-back">
        <ArrowLeft :size="16" />
        Back to Collection
      </button>
    </div>

    <!-- Empty State (no media items) -->
    <div v-else-if="mediaItems.length === 0" class="workbook-empty">
      <p>No media items in this collection</p>
      <button @click="handleExit" class="btn-back">
        <ArrowLeft :size="16" />
        Back to Collection
      </button>
    </div>

    <!-- Workbook Content -->
    <template v-else-if="currentItem">
      <!-- Media Content -->
      <div class="workbook-content">
        <component
          :is="currentMediaComponent"
          :item="currentItem"
          class="media-component"
        />
      </div>

      <!-- Controls Overlay -->
      <WorkbookControls
        :current="progress.current"
        :total="progress.total"
        :has-previous="!!previousItem"
        :has-next="!!nextItem"
        :collection-name="props.collection.name"
        @navigate-previous="handleNavigatePrevious"
        @navigate-next="handleNavigateNext"
      />

      <!-- Metadata Overlay (controlled by MetadataFAB in parent) -->
      <transition name="metadata-slide">
        <div v-if="props.metadataVisible" class="metadata-overlay">
          <h3>{{ currentItem.title || currentItem.data?.title || 'Untitled' }}</h3>

          <div class="metadata-grid">
            <div class="metadata-item">
              <span class="metadata-label">Type:</span>
              <span class="metadata-value">{{ currentItem.type }}</span>
            </div>

            <div v-if="currentItem.created_at || currentItem.date" class="metadata-item">
              <span class="metadata-label">Date:</span>
              <span class="metadata-value">{{ formatDate(currentItem.created_at || currentItem.date) }}</span>
            </div>

            <div v-if="currentItem.data?.tags && currentItem.data.tags.length > 0" class="metadata-item">
              <span class="metadata-label">Tags:</span>
              <span class="metadata-value">{{ currentItem.data.tags.join(', ') }}</span>
            </div>

            <div v-if="currentItem.data?.description" class="metadata-item full-width">
              <span class="metadata-label">Description:</span>
              <p class="metadata-description">{{ currentItem.data.description }}</p>
            </div>
          </div>
        </div>
      </transition>
    </template>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useKeyboardNav } from '../../composables/useKeyboardNav'
import { ArrowLeft } from 'lucide-vue-next'
import WorkbookControls from './WorkbookControls.vue'

// Import media components from spec 010
import VideoDetail from '../items/VideoDetail.vue'
import ImageDetail from '../items/ImageDetail.vue'
import InteractiveDetail from '../items/InteractiveDetail.vue'

const props = defineProps({
  collection: {
    type: Object,
    required: true
  },
  items: {
    type: Array,
    required: true
  },
  metadataVisible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:metadataVisible'])

// Filter for media items only (exclude pins)
const mediaItems = computed(() => {
  const mediaTypes = ['video', 'image', 'sound', 'interactive', 'post', 'note']

  return props.items
    .filter(item => mediaTypes.includes(item.type))
    .sort((a, b) => {
      // Reverse chronological order
      const dateA = new Date(a.created_at || a.date || 0)
      const dateB = new Date(b.created_at || b.date || 0)
      return dateB - dateA
    })
})

// Current index state (start at first item)
const currentIndex = ref(0)

// Loading and error states (no async loading needed since data is passed as props)
const loading = ref(false)
const error = ref(null)

// Current, previous, and next items
const currentItem = computed(() => {
  if (currentIndex.value < 0 || currentIndex.value >= mediaItems.value.length) {
    return null
  }
  return mediaItems.value[currentIndex.value]
})

const previousItem = computed(() => {
  if (currentIndex.value <= 0) return null
  return mediaItems.value[currentIndex.value - 1]
})

const nextItem = computed(() => {
  if (currentIndex.value >= mediaItems.value.length - 1) return null
  return mediaItems.value[currentIndex.value + 1]
})

// Progress info
const progress = computed(() => {
  if (mediaItems.value.length === 0) {
    return { current: 0, total: 0, percentage: 0 }
  }

  return {
    current: currentIndex.value + 1,
    total: mediaItems.value.length,
    percentage: Math.round(((currentIndex.value + 1) / mediaItems.value.length) * 100)
  }
})

// Determine which component to render based on item type
const currentMediaComponent = computed(() => {
  if (!currentItem.value) return null

  const componentMap = {
    video: VideoDetail,
    image: ImageDetail,
    interactive: InteractiveDetail,
    // For sound/post/note, we could create simple components or reuse existing ones
    sound: 'div', // Placeholder - create SoundDetail component if needed
    post: 'div',  // Placeholder - create PostDetail component if needed
    note: 'div'   // Placeholder - create NoteDetail component if needed
  }

  return componentMap[currentItem.value.type] || 'div'
})

// Navigation handlers - update index instead of navigating
function handleNavigateNext() {
  if (currentIndex.value < mediaItems.value.length - 1) {
    currentIndex.value++
  }
}

function handleNavigatePrevious() {
  if (currentIndex.value > 0) {
    currentIndex.value--
  }
}

// Exit and view switching handled by ViewSwitcherFAB in parent component

// Keyboard navigation
useKeyboardNav({
  onNext: handleNavigateNext,
  onPrevious: handleNavigatePrevious,
  onPlayPause: () => {
    // Toggle play/pause for video/audio
    const media = document.querySelector('video, audio')
    if (media) {
      media.paused ? media.play() : media.pause()
    }
  },
  onHelp: () => {
    // Could show keyboard shortcuts overlay
    console.log('Keyboard shortcuts:', {
      '←/→': 'Navigate items',
      'ESC': 'Exit workbook',
      'Space': 'Play/pause',
      '?': 'Show help'
    })
  }
})

// Format date helper
function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
</script>

<style scoped>
.workbook-viewer {
  position: fixed;
  inset: 0;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

/* Loading State */
.workbook-loading {
  color: white;
  text-align: center;
}

.spinner {
  width: 3rem;
  height: 3rem;
  border: 4px solid rgba(255,255,255,0.2);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Error/Empty States */
.workbook-error,
.workbook-empty {
  color: white;
  text-align: center;
  padding: 2rem;
}

.workbook-error p,
.workbook-empty p {
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
}

.btn-back {
  padding: 0.75rem 1.5rem;
  background: rgba(255,255,255,0.2);
  border: 1px solid rgba(255,255,255,0.3);
  color: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-back:hover {
  background: rgba(255,255,255,0.3);
  transform: translateY(-1px);
}

/* Media Content */
.workbook-content {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
}

.media-component {
  max-width: 100%;
  max-height: 100%;
}

/* Metadata Overlay */
.metadata-overlay {
  position: fixed;
  bottom: 4rem;
  right: 2rem;
  max-width: 400px;
  background: rgba(0,0,0,0.9);
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 8px;
  padding: 1.5rem;
  color: white;
  backdrop-filter: blur(10px);
  z-index: 1001;
}

.metadata-overlay h3 {
  margin: 0 0 1rem 0;
  font-size: 1.2rem;
  font-weight: 600;
}

.metadata-grid {
  display: grid;
  gap: 0.75rem;
}

.metadata-item {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.5rem;
  align-items: start;
}

.metadata-item.full-width {
  grid-column: 1 / -1;
  grid-template-columns: 1fr;
}

.metadata-label {
  font-weight: 600;
  color: rgba(255,255,255,0.7);
  font-size: 0.875rem;
}

.metadata-value {
  font-size: 0.875rem;
}

.metadata-description {
  margin: 0.5rem 0 0 0;
  font-size: 0.875rem;
  line-height: 1.5;
  color: rgba(255,255,255,0.9);
}

/* Metadata slide transition */
.metadata-slide-enter-active,
.metadata-slide-leave-active {
  transition: all 0.3s ease;
}

.metadata-slide-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.metadata-slide-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

/* Responsive */
@media (max-width: 768px) {
  .workbook-content {
    padding: 3rem 1rem;
  }

  .metadata-overlay {
    right: 1rem;
    left: 1rem;
    max-width: none;
    bottom: 3.5rem;
  }
}
</style>
