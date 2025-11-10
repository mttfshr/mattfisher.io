<template>
  <div class="spatial-toolbar">
    <div class="floating-toolbar" :class="{ 'expanded': isExpanded }" @mouseenter="isExpanded = true" @mouseleave="isExpanded = false">
      <div class="toolbar-buttons">
        <button
          v-for="action in toolbarActions"
          :key="action.id"
          @click="handleAction(action.id)"
          :title="action.label"
          :class="['toolbar-btn', { 'active': action.active }]"
        >
          <component :is="action.component" :size="20" class="icon" />
          <span v-if="isExpanded" class="label">{{ action.label }}</span>
        </button>
      </div>

      <!-- Expandable sections (like sliders, search, etc.) -->
      <div v-if="isExpanded" class="toolbar-expanded">
        <!-- Zoom Slider -->
        <div v-if="activePanel === 'zoom'" class="panel-content">
          <div class="panel-header">Zoom</div>
          <div class="zoom-display">{{ zoomPercentage }}%</div>
          <input
            type="range"
            min="10"
            max="200"
            :value="zoomPercentage"
            @input="handleZoomChange"
            class="slider"
          />
        </div>

        <!-- Search Panel -->
        <div v-if="activePanel === 'search'" class="panel-content">
          <div class="panel-header">Search</div>
          <input
            type="text"
            placeholder="Search items..."
            @input="handleSearch"
            class="search-input"
          />
        </div>

        <!-- Settings Panel -->
        <div v-if="activePanel === 'settings'" class="panel-content">
          <div class="panel-header">Settings</div>
          <label class="setting-item">
            <input type="checkbox" />
            <span>Show labels</span>
          </label>
          <label class="setting-item">
            <input type="checkbox" />
            <span>Auto-arrange</span>
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Search, Plus, Minus, RotateCcw, Settings, HelpCircle } from 'lucide-vue-next'

const props = defineProps({
  scale: {
    type: Number,
    default: 1
  }
})

const emit = defineEmits([
  'zoom-in',
  'zoom-out',
  'zoom-to',
  'reset-view',
  'search',
  'toggle-help'
])

const activePanel = ref(null)
const isExpanded = ref(false)

const zoomPercentage = computed(() => Math.round(props.scale * 100))

const toolbarActions = computed(() => [
  {
    id: 'search',
    component: Search,
    label: 'Search',
    active: activePanel.value === 'search'
  },
  {
    id: 'zoom',
    component: Plus,
    label: 'Zoom',
    active: activePanel.value === 'zoom'
  },
  {
    id: 'zoom-in',
    component: Plus,
    label: 'Zoom In'
  },
  {
    id: 'zoom-out',
    component: Minus,
    label: 'Zoom Out'
  },
  {
    id: 'reset',
    component: RotateCcw,
    label: 'Reset View'
  },
  {
    id: 'settings',
    component: Settings,
    label: 'Settings',
    active: activePanel.value === 'settings'
  },
  {
    id: 'help',
    component: HelpCircle,
    label: 'Help'
  }
])

function handleAction(actionId) {
  // Toggle panels
  if (['search', 'zoom', 'settings'].includes(actionId)) {
    activePanel.value = activePanel.value === actionId ? null : actionId
    return
  }

  // Direct actions
  switch (actionId) {
    case 'zoom-in':
      emit('zoom-in')
      break
    case 'zoom-out':
      emit('zoom-out')
      break
    case 'reset':
      activePanel.value = null
      emit('reset-view')
      break
    case 'help':
      emit('toggle-help')
      break
  }
}

function handleZoomChange(e) {
  const newScale = parseInt(e.target.value) / 100
  emit('zoom-to', newScale)
}

function handleSearch(e) {
  emit('search', e.target.value)
}
</script>

<style scoped>
.spatial-toolbar {
  /* Container for toolbar */
}

.floating-toolbar {
  position: fixed;
  bottom: 24px;
  right: 24px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(8px);
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  z-index: 1000;
  transition: all 0.2s ease;
  width: 48px;
}

.floating-toolbar.expanded {
  width: auto;
  min-width: 48px;
}

.toolbar-buttons {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 10px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #333;
  white-space: nowrap;
}

.toolbar-btn:hover {
  background: rgba(74, 144, 226, 0.1);
  color: #4a90e2;
}

.toolbar-btn:active {
  transform: scale(0.95);
}

.toolbar-btn.active {
  background: rgba(74, 144, 226, 0.15);
  color: #4a90e2;
}

.toolbar-btn .icon {
  flex-shrink: 0;
}

.toolbar-btn .label {
  font-size: 14px;
  font-weight: 500;
}

.toolbar-expanded {
  border-top: 1px solid rgba(0, 0, 0, 0.08);
  padding-top: 8px;
  margin-top: 4px;
  min-width: 200px;
}

.panel-content {
  padding: 8px;
  min-width: 200px;
}

.panel-header {
  font-size: 12px;
  font-weight: 600;
  color: #666;
  margin-bottom: 12px;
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
  background: #4a90e2;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
}

.slider::-webkit-slider-thumb:hover {
  background: #357abd;
  transform: scale(1.1);
}

.slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  background: #4a90e2;
  border: none;
  border-radius: 50%;
  cursor: pointer;
}

.search-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: #4a90e2;
}

.setting-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  cursor: pointer;
  font-size: 14px;
  color: #333;
}

.setting-item input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

/* Responsive */
@media (max-width: 768px) {
  .floating-toolbar {
    bottom: 16px;
    right: 16px;
  }
}
</style>
