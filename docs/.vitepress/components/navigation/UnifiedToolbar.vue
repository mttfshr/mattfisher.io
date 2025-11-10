<!--
  UnifiedToolbar - Single unified toolbar for all navigation and controls

  Combines section navigation, collection switching, view mode, spatial controls,
  and metadata visibility into one cohesive, context-aware toolbar.
-->

<template>
  <div class="unified-toolbar">
    <!-- Toolbar buttons -->
    <div class="toolbar-buttons">
      <button
        v-for="action in visibleActions"
        :key="action.id"
        @click="handleAction(action)"
        :title="action.label"
        :class="['toolbar-btn', { 'active': action.active }]"
      >
        <component :is="action.icon" :size="20" class="icon" />
        <span class="label">{{ action.label }}</span>
      </button>
    </div>

    <!-- Expanded panels -->
    <transition name="panel">
      <div v-if="expandedPanel" class="toolbar-panel">
        <!-- Collection Switcher Panel -->
        <div v-if="expandedPanel === 'collections'" class="panel-content">
          <div class="panel-header">Collections</div>
          <div class="collection-list">
            <button
              v-for="collection in collections"
              :key="collection.slug"
              @click="switchCollection(collection.slug)"
              :class="['collection-item', { 'active': currentCollectionSlug === collection.slug }]"
            >
              {{ collection.name }}
            </button>
          </div>
        </div>

        <!-- View Mode Panel -->
        <div v-if="expandedPanel === 'view'" class="panel-content">
          <div class="panel-header">View Mode</div>
          <div class="view-options">
            <button
              v-for="view in views"
              :key="view.value"
              @click="selectView(view.value)"
              :class="['view-option', { 'active': viewMode === view.value }]"
            >
              <component :is="view.icon" :size="20" class="option-icon" />
              <span class="option-label">{{ view.label }}</span>
            </button>
          </div>
        </div>

        <!-- Zoom Panel (Spatial View) -->
        <div v-if="expandedPanel === 'zoom'" class="panel-content">
          <div class="panel-header">Zoom</div>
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

        <!-- Search Panel (Spatial View) -->
        <div v-if="expandedPanel === 'search'" class="panel-content">
          <div class="panel-header">Search</div>
          <input
            type="text"
            placeholder="Search items..."
            @input="handleSearch"
            class="search-input"
          />
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vitepress'
import { useSpatialControls } from '../../composables/useSpatialControls.js'
import { data as collectionsData } from '../../loaders/collections.data.js'
import { actionIcons, controlIcons, viewModeIcons } from '../../utils/iconRegistry.js'
import { Layers, LayoutGrid, HelpCircle, SquareStack, PanelRightOpen, PanelRightClose } from 'lucide-vue-next'

const props = defineProps({
  isCollectionPage: {
    type: Boolean,
    default: false
  },
  currentCollectionSlug: {
    type: String,
    default: null
  },
  viewMode: {
    type: String,
    default: 'grid'
  },
  isSpatialView: {
    type: Boolean,
    default: false
  },
  isFolioView: {
    type: Boolean,
    default: false
  },
  metadataVisible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:viewMode', 'update:metadataVisible'])

const router = useRouter()
const spatialControls = useSpatialControls()

const expandedPanel = ref(null)

// Collections data
const collections = computed(() => collectionsData || [])

// View modes
const views = [
  { value: 'grid', label: 'Grid', icon: viewModeIcons.grid },
  { value: 'list', label: 'List', icon: viewModeIcons.list },
  { value: 'spatial', label: 'Spatial', icon: viewModeIcons.spatial },
  { value: 'folio', label: 'Folio', icon: viewModeIcons.folio }
]

// Spatial controls
const zoomPercentage = computed(() => Math.round(spatialControls.scale.value * 100))

// Build dynamic action list based on context
const visibleActions = computed(() => {
  const actions = [
    // Section Navigator (always visible)
    {
      id: 'sections',
      icon: Layers,
      label: 'Sections',
      action: () => router.go('/')
    }
  ]

  // Collection page actions
  if (props.isCollectionPage) {
    actions.push({
      id: 'collections',
      icon: SquareStack,
      label: 'Collections',
      expandsPanel: true,
      active: expandedPanel.value === 'collections'
    })

    actions.push({
      id: 'view',
      icon: views.find(v => v.value === props.viewMode)?.icon || viewModeIcons.grid,
      label: 'View',
      expandsPanel: true,
      active: expandedPanel.value === 'view'
    })
  }

  // Spatial view actions
  if (props.isSpatialView) {
    actions.push({
      id: 'search',
      icon: actionIcons.search,
      label: 'Search',
      expandsPanel: true,
      active: expandedPanel.value === 'search'
    })

    actions.push({
      id: 'zoom',
      icon: actionIcons.add,
      label: 'Zoom',
      expandsPanel: true,
      active: expandedPanel.value === 'zoom'
    })

    actions.push({
      id: 'zoom-in',
      icon: controlIcons.zoomIn,
      label: 'Zoom In',
      action: () => spatialControls.zoomIn()
    })

    actions.push({
      id: 'zoom-out',
      icon: controlIcons.zoomOut,
      label: 'Zoom Out',
      action: () => spatialControls.zoomOut()
    })

    actions.push({
      id: 'reset',
      icon: controlIcons.reset,
      label: 'Reset',
      action: () => {
        spatialControls.resetView()
        expandedPanel.value = null
      }
    })

    actions.push({
      id: 'help',
      icon: HelpCircle,
      label: 'Help',
      action: () => spatialControls.toggleHelp()
    })
  }

  // Folio view actions
  if (props.isFolioView) {
    actions.push({
      id: 'metadata',
      icon: props.metadataVisible ? PanelRightClose : PanelRightOpen,
      label: props.metadataVisible ? 'Hide Metadata' : 'Show Metadata',
      action: () => emit('update:metadataVisible', !props.metadataVisible),
      active: props.metadataVisible
    })
  }

  return actions
})

function handleAction(action) {
  if (action.expandsPanel) {
    // Toggle panel
    if (expandedPanel.value === action.id) {
      expandedPanel.value = null
    } else {
      expandedPanel.value = action.id
    }
  } else if (action.action) {
    // Direct action
    action.action()
  }
}

function switchCollection(slug) {
  router.go(`/collections/${slug}`)
  expandedPanel.value = null
}

function selectView(view) {
  emit('update:viewMode', view)
  expandedPanel.value = null
}

function handleZoomSlider(e) {
  const newScale = parseInt(e.target.value) / 100
  spatialControls.zoomTo(newScale)
}

function handleSearch(e) {
  spatialControls.search(e.target.value)
}
</script>

<style scoped>
.unified-toolbar {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
}

.toolbar-buttons {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(8px);
  border-radius: 28px;
  padding: 0.5rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.toolbar-btn {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border: none;
  background: transparent;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: var(--vp-c-text-1);
  white-space: nowrap;
  justify-content: flex-start;
}

.toolbar-btn:hover {
  background: rgba(74, 144, 226, 0.1);
  color: var(--vp-c-brand);
}

.toolbar-btn:active {
  transform: scale(0.95);
}

.toolbar-btn.active {
  background: rgba(74, 144, 226, 0.15);
  color: var(--vp-c-brand);
}

.toolbar-btn .icon {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  color: currentColor;
  flex-shrink: 0;
}

.toolbar-btn .label {
  font-size: 14px;
  font-weight: 500;
  display: block;
}

/* Toolbar Panel */
.toolbar-panel {
  background: white;
  border-radius: 16px;
  padding: 1rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  min-width: 240px;
  max-width: 320px;
  max-height: 60vh;
  overflow-y: auto;
}

.panel-content {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.panel-header {
  font-size: 12px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 0.5rem;
}

/* Collection List */
.collection-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.collection-item {
  padding: 0.75rem 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
  font-size: 14px;
  color: var(--vp-c-text-1);
}

.collection-item:hover {
  background: var(--vp-c-bg-soft);
  border-color: var(--vp-c-brand);
}

.collection-item.active {
  background: var(--vp-c-brand-soft);
  border-color: var(--vp-c-brand);
  color: var(--vp-c-brand);
  font-weight: 600;
}

/* View Options */
.view-options {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.view-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.view-option:hover {
  background: var(--vp-c-bg-soft);
  border-color: var(--vp-c-brand);
}

.view-option.active {
  background: var(--vp-c-brand-soft);
  border-color: var(--vp-c-brand);
  color: var(--vp-c-brand);
  font-weight: 600;
}

.option-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  color: currentColor;
  flex-shrink: 0;
}

.option-label {
  font-size: 14px;
  font-weight: 500;
}

/* Zoom Controls */
.zoom-display {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.5rem;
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

/* Search Input */
.search-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: var(--vp-c-brand);
}

/* Panel Animation */
.panel-enter-active,
.panel-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.95);
}

.panel-enter-to,
.panel-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .toolbar-buttons,
  .toolbar-panel,
  .collection-item,
  .view-option {
    background: var(--vp-c-bg-soft);
    color: var(--vp-c-text-1);
  }

  .collection-item,
  .view-option {
    border-color: var(--vp-c-divider);
  }

  .panel-header {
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
  .unified-toolbar {
    bottom: 1rem;
    right: 1rem;
  }

  .toolbar-panel {
    max-width: calc(100vw - 3rem);
  }
}
</style>
