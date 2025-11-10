<!--
  SpatialControlsFAB - Floating Action Button for Spatial Canvas Controls

  Provides zoom, search, and help controls for the spatial view.
  Communicates with IdeaSpaceCanvas via useSpatialControls composable.
-->

<template>
  <div class="spatial-controls-fab">
    <!-- Main FAB Button -->
    <button
      class="fab-main"
      :class="{ 'expanded': isExpanded }"
      @click="toggleExpanded"
      :title="isExpanded ? 'Close' : 'Canvas Controls'"
    >
      <component
        :is="isExpanded ? actionIcons.close : actionIcons.add"
        class="fab-icon"
        :class="{ 'fab-icon-close': isExpanded }"
        size="24"
      />
    </button>

    <!-- Control Options (shown when expanded) -->
    <transition name="fab-menu">
      <div v-if="isExpanded" class="fab-menu">
        <!-- Zoom Display -->
        <div class="control-panel">
          <div class="control-header">Zoom</div>
          <div class="zoom-display">{{ zoomPercentage }}%</div>
          <input
            type="range"
            min="10"
            max="200"
            :value="zoomPercentage"
            @input="handleZoomSlider"
            class="slider"
          />
        </div>

        <!-- Quick Actions -->
        <button
          class="fab-option"
          @click="handleZoomIn"
          title="Zoom In"
        >
          <component :is="controlIcons.zoomIn" class="fab-option-icon" size="20" />
          <span class="fab-option-label">Zoom In</span>
        </button>

        <button
          class="fab-option"
          @click="handleZoomOut"
          title="Zoom Out"
        >
          <component :is="controlIcons.zoomOut" class="fab-option-icon" size="20" />
          <span class="fab-option-label">Zoom Out</span>
        </button>

        <button
          class="fab-option"
          @click="handleResetView"
          title="Reset View"
        >
          <component :is="controlIcons.reset" class="fab-option-icon" size="20" />
          <span class="fab-option-label">Reset View</span>
        </button>

        <!-- Search Panel -->
        <div class="control-panel">
          <div class="control-header">Search</div>
          <input
            type="text"
            placeholder="Search items..."
            @input="handleSearch"
            class="search-input"
          />
        </div>

        <!-- Help Button -->
        <button
          class="fab-option"
          @click="handleToggleHelp"
          title="Keyboard Shortcuts"
        >
          <span class="fab-option-icon">?</span>
          <span class="fab-option-label">Shortcuts</span>
        </button>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useSpatialControls } from '../../composables/useSpatialControls.js'
import { actionIcons, controlIcons } from '../../utils/iconRegistry.js'

const isExpanded = ref(false)

const {
  scale,
  zoomIn,
  zoomOut,
  resetView,
  zoomTo,
  search,
  toggleHelp
} = useSpatialControls()

const zoomPercentage = computed(() => Math.round(scale.value * 100))

function toggleExpanded() {
  isExpanded.value = !isExpanded.value
}

function handleZoomIn() {
  zoomIn()
}

function handleZoomOut() {
  zoomOut()
}

function handleResetView() {
  resetView()
  isExpanded.value = false
}

function handleZoomSlider(e) {
  const newScale = parseInt(e.target.value) / 100
  zoomTo(newScale)
}

function handleSearch(e) {
  search(e.target.value)
}

function handleToggleHelp() {
  toggleHelp()
  isExpanded.value = false
}
</script>

<style scoped>
.spatial-controls-fab {
  position: relative;
}

/* Main FAB Button */
.fab-main {
  width: 56px;
  height: 56px;
  border: none;
  border-radius: 50%;
  background: var(--vp-c-brand);
  color: white;
  font-size: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fab-main:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}

.fab-main:active {
  transform: scale(0.95);
}

.fab-main.expanded {
  background: var(--vp-c-text-1);
  transform: rotate(90deg);
}

.fab-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  color: white;
  stroke-width: 2;
}

.fab-icon-close {
  transform: rotate(-90deg);
}

/* FAB Menu */
.fab-menu {
  position: absolute;
  bottom: 70px;
  right: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 200px;
  max-height: 70vh;
  overflow-y: auto;
}

/* Control Panels */
.control-panel {
  background: white;
  padding: 1rem;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.control-header {
  font-size: 12px;
  font-weight: 600;
  color: #666;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.zoom-display {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.slider {
  width: 100%;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: #ddd;
  border-radius: 2px;
  outline: none;
  cursor: pointer;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  background: var(--vp-c-brand);
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
}

.slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  background: var(--vp-c-brand);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
}

.slider::-moz-range-thumb:hover {
  transform: scale(1.2);
}

.search-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: var(--vp-c-brand);
}

/* Option Buttons */
.fab-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 28px;
  background: white;
  color: var(--vp-c-text-1);
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: all 0.2s;
  white-space: nowrap;
}

.fab-option:hover {
  background: var(--vp-c-bg-soft);
  transform: translateX(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
}

.fab-option-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--vp-c-text-1);
  stroke-width: 2;
  flex-shrink: 0;
}

.fab-option-label {
  font-size: 14px;
  font-weight: 500;
}

/* Animations */
.fab-menu-enter-active,
.fab-menu-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fab-menu-enter-from,
.fab-menu-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.8);
}

.fab-menu-enter-to,
.fab-menu-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .control-panel,
  .fab-option {
    background: var(--vp-c-bg-soft);
    color: var(--vp-c-text-1);
  }

  .fab-option:hover {
    background: var(--vp-c-bg);
  }

  .control-header {
    color: var(--vp-c-text-2);
  }

  .zoom-display {
    color: var(--vp-c-text-1);
  }

  .search-input {
    background: var(--vp-c-bg);
    color: var(--vp-c-text-1);
    border-color: var(--vp-c-divider);
  }
}

/* Mobile adjustments */
@media (max-width: 768px) {
  .fab-main {
    width: 48px;
    height: 48px;
    font-size: 20px;
  }

  .fab-menu {
    bottom: 60px;
    min-width: 180px;
  }

  .fab-option {
    padding: 0.5rem 0.75rem;
  }

  .fab-option-label {
    font-size: 13px;
  }

  .control-panel {
    padding: 0.75rem;
  }
}
</style>
