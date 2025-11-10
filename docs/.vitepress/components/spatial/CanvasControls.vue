<template>
  <div class="canvas-controls">
    <!-- Search Bar (if enabled) -->
    <div v-if="showSearch" class="control-section search-section">
      <SearchBar
        :collection-id="collectionId"
        :results="searchResults"
        :is-searching="isSearching"
        :search-duration="searchDuration"
        @search="handleSearch"
        @clear="handleClearSearch"
      />
    </div>

    <!-- Zoom Controls -->
    <div class="control-section">
      <div class="control-group">
        <button @click="$emit('zoom-in')" class="control-btn" title="Zoom In">
          <Plus size="20" />
        </button>
        <button @click="$emit('zoom-out')" class="control-btn" title="Zoom Out">
          <Minus size="20" />
        </button>
        <button @click="$emit('recenter')" class="control-btn" title="Re-center View">
          <ZoomIn size="20" />
        </button>
        <button @click="$emit('reset-view')" class="control-btn" title="Reset View">
          <RotateCcw size="20" />
        </button>
      </div>

      <div class="zoom-display">
        {{ zoomPercentage }}%
      </div>

      <div class="zoom-slider-container">
        <input
          type="range"
          min="10"
          max="200"
          :value="zoomPercentage"
          @input="handleZoomSlider"
          class="zoom-slider"
        />
      </div>
    </div>

    <!-- Thumbnail Size Control (Create Mode) -->
    <div v-if="showSizeControl" class="control-section">
      <label class="control-label">Thumbnail Size</label>
      <div class="size-display">
        {{ thumbnailSize }}px
      </div>
      <div class="zoom-slider-container">
        <input
          type="range"
          min="100"
          max="300"
          step="25"
          :value="thumbnailSize"
          @input="handleSizeSlider"
          class="zoom-slider"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Plus, Minus, ZoomIn, RotateCcw } from 'lucide-vue-next'
import SearchBar from './SearchBar.vue'

const props = defineProps({
  scale: {
    type: Number,
    default: 1
  },
  thumbnailSize: {
    type: Number,
    default: 150
  },
  showSizeControl: {
    type: Boolean,
    default: true
  },
  showSearch: {
    type: Boolean,
    default: false
  },
  collectionId: {
    type: Number,
    default: null
  },
  searchResults: {
    type: Array,
    default: () => []
  },
  isSearching: {
    type: Boolean,
    default: false
  },
  searchDuration: {
    type: Number,
    default: null
  }
})

const emit = defineEmits([
  'zoom-in',
  'zoom-out',
  'reset-view',
  'recenter',
  'zoom-to',
  'size-change',
  'search',
  'clear-search'
])

const zoomPercentage = computed(() => {
  return Math.round(props.scale * 100)
})

function handleZoomSlider(e) {
  const newScale = parseInt(e.target.value) / 100
  emit('zoom-to', newScale)
}

function handleSizeSlider(e) {
  const newSize = parseInt(e.target.value)
  emit('size-change', newSize)
}

function handleSearch(query) {
  emit('search', query)
}

function handleClearSearch() {
  emit('clear-search')
}
</script>

<style scoped>
.canvas-controls {
  position: fixed;
  top: 20px;
  right: 20px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  gap: 16px;
  z-index: 1000;
  min-width: 160px;
}

.control-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eee;
}

.control-section:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.search-section {
  min-width: 300px;
}

.control-group {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.control-label {
  font-size: 12px;
  font-weight: 500;
  color: #666;
  text-align: center;
}

.size-display {
  text-align: center;
  font-size: 14px;
  font-weight: 500;
  color: #666;
}

.control-btn {
  width: 40px;
  height: 40px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  padding: 0;
}

.control-btn:hover {
  background: #f5f5f5;
  border-color: #4a90e2;
}

.control-btn:active {
  transform: scale(0.95);
}

.control-btn :deep(svg) {
  stroke: #333;
  stroke-width: 2;
}

.zoom-display {
  text-align: center;
  font-size: 14px;
  font-weight: 500;
  color: #666;
}

.zoom-slider-container {
  padding: 0 4px;
}

.zoom-slider {
  width: 100%;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: #ddd;
  border-radius: 2px;
  outline: none;
  cursor: pointer;
}

.zoom-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  background: #4a90e2;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
}

.zoom-slider::-webkit-slider-thumb:hover {
  background: #357abd;
  transform: scale(1.1);
}

.zoom-slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  background: #4a90e2;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
}

.zoom-slider::-moz-range-thumb:hover {
  background: #357abd;
  transform: scale(1.1);
}
</style>
