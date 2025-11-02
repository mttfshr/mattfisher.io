<template>
  <div class="idea-space-canvas" ref="containerRef">
    <!-- Collection Selector -->
    <div class="collection-header">
      <div class="collection-selector">
        <label for="collection-select">Collection:</label>
        <select
          id="collection-select"
          v-model="selectedCollectionId"
          @change="handleCollectionChange"
          class="collection-dropdown"
        >
          <option value="" disabled>Select a collection...</option>
          <option
            v-for="collection in collections"
            :key="collection.id"
            :value="collection.id"
          >
            {{ collection.name }} ({{ collection.item_count || 0 }} items)
          </option>
        </select>
      </div>

      <div v-if="currentCollection" class="collection-info">
        <h3>{{ currentCollection.name }}</h3>
        <p v-if="currentCollection.description" class="description">
          {{ currentCollection.description }}
        </p>
        <p class="item-count">{{ items.length }} items in this collection</p>
        <a
          href="/admin/collections"
          class="edit-link"
          title="Edit collection settings"
        >
          Edit Collection
        </a>
      </div>
    </div>

    <CanvasControls
      :scale="scale"
      :thumbnail-size="thumbnailSize"
      :show-size-control="true"
      :show-search="true"
      :collection-id="selectedCollectionId ? parseInt(selectedCollectionId) : null"
      :search-results="searchResults"
      :is-searching="isSearching"
      :search-duration="searchDuration"
      @zoom-in="zoomIn"
      @zoom-out="zoomOut"
      @reset-view="resetView"
      @recenter="recenterView"
      @zoom-to="zoomTo"
      @size-change="handleSizeChange"
      @search="handleSearch"
      @clear-search="handleClearSearch"
    />

    <div class="canvas-wrapper">
      <v-stage
        ref="stageRef"
        :config="stageConfig"
        @wheel="handleWheel"
        @mousedown="handleStageMouseDown"
        @mousemove="handleStageMouseMove"
        @mouseup="handleStageMouseUp"
        @mouseleave="handleStageMouseUp"
      >
        <!-- Static layer for non-dragged items (cached for performance) -->
        <v-layer
          ref="staticLayerRef"
          :config="{
            listening: true,
            imageSmoothingEnabled: false
          }"
        >
          <IdeaThumbnail
            v-for="item in visibleItems"
            :key="item.id"
            :item="item"
            :x="getItemPosition(item.id).x"
            :y="getItemPosition(item.id).y"
            :z-index="getItemPosition(item.id).zIndex"
            :size="getItemSize(item.id)"
            :selected="selectedItemId === item.id || selectedItems.has(item.id)"
            :highlighted="highlightedItemId === item.id"
            :dev-mode="devMode"
            @dragend="handleDragEnd"
            @info-click="handleItemClick"
            @click="handleThumbnailClick"
            @resize="handleResize"
          />
        </v-layer>
      </v-stage>
    </div>

    <!-- Search Results -->
    <SearchResults
      :results="searchResults"
      :has-searched="searchResults.length > 0 || isSearching"
      @result-click="handleResultClick"
      @result-hover="handleResultHover"
      @result-leave="handleResultLeave"
    />

    <div v-if="loading" class="loading-overlay">
      <div class="spinner"></div>
      <p>Loading collection...</p>
    </div>

    <div v-if="!loading && items.length === 0 && selectedCollectionId" class="empty-state">
      <p>No items in this collection yet.</p>
      <p class="hint">
        This collection's tag query doesn't match any items yet.
      </p>
      <p class="hint">
        Try adjusting the collection's tag rules or tagging items to match the query.
      </p>
      <a
        href="/admin/collections"
        class="btn-link"
      >
        Edit Collection Rules
      </a>
    </div>

    <div v-if="!loading && !selectedCollectionId" class="empty-state">
      <p>Select a collection to begin.</p>
      <p class="hint">
        Choose a collection from the dropdown above to view and arrange its items.
      </p>
    </div>

    <!-- Item Detail Overlay -->
    <ItemDetailOverlay
      v-if="overlayItem"
      :item="overlayItem"
      :collections="overlayCollections"
      :current-collection-id="selectedCollectionId ? parseInt(selectedCollectionId) : null"
      :visible="overlayVisible"
      @close="closeOverlay"
      @navigate-to-collection="handleNavigateToCollection"
      @view-details="handleViewDetails"
    />

    <!-- Bulk Tag Modal -->
    <BulkTagModal
      :visible="showBulkTagModal"
      :mode="bulkTagMode"
      :selected-items="selectedItems"
      :items="items"
      :available-tags="availableTags"
      @close="showBulkTagModal = false"
      @apply="handleBulkTagApply"
    />

    <!-- Selection Toolbar -->
    <SelectionToolbar
      :selected-items="selectedItems"
      @add-tags="openBulkTagModal('add')"
      @remove-tags="openBulkTagModal('remove')"
      @make-public="bulkSetPublic(true)"
      @make-private="bulkSetPublic(false)"
      @clear="clearSelection"
    />

    <!-- Toast Notifications -->
    <ToastContainer />

    <!-- Keyboard Shortcuts Help -->
    <KeyboardShortcutsHelp
      :visible="showKeyboardHelp"
      @close="showKeyboardHelp = false"
    />

    <!-- Help Button -->
    <button
      class="help-button"
      @click="showKeyboardHelp = !showKeyboardHelp"
      title="Keyboard shortcuts (?)"
      aria-label="Show keyboard shortcuts"
    >
      ?
    </button>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import CanvasControls from './CanvasControls.vue'
import IdeaThumbnail from './IdeaThumbnail.vue'
import ItemDetailOverlay from './ItemDetailOverlay.vue'
import SearchResults from './SearchResults.vue'
import SelectionToolbar from './SelectionToolbar.vue'
import BulkTagModal from './BulkTagModal.vue'
import ToastContainer from '../ToastContainer.vue'
import KeyboardShortcutsHelp from './KeyboardShortcutsHelp.vue'
import { useToast } from '../../composables/useToast.js'
import { isDevMode } from '../../composables/useDevMode.js'

const { success, error, info } = useToast()
const devMode = isDevMode()

const props = defineProps({
  collectionId: {
    type: Number,
    required: false,
    default: null
  }
})

// API helper functions
async function fetchJSON(url, options = {}) {
  const response = await fetch(url, options)
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }
  return await response.json()
}

async function postJSON(url, data) {
  return fetchJSON(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
}

// Refs
const containerRef = ref(null)
const stageRef = ref(null)
const staticLayerRef = ref(null)

// State
const loading = ref(true)
const collections = ref([])
const selectedCollectionId = ref(props.collectionId || '')
const currentCollection = ref(null)
const items = ref([])
const positions = ref(new Map()) // itemId -> {x, y, zIndex, size}
const selectedItemId = ref(null)
const selectedItems = ref(new Set()) // Multi-select state (Spec 015 Phase 2)
const thumbnailSize = ref(150) // Default size for thumbnails (now per-item)

// Detail overlay state
const overlayVisible = ref(false)
const overlayItem = ref(null)
const overlayCollections = ref([])

// Search state
const searchResults = ref([])
const isSearching = ref(false)
const searchDuration = ref(null)
const highlightedItemId = ref(null)

// Viewport state
const stageX = ref(0)
const stageY = ref(0)
const scale = ref(1)
const isPanMode = ref(false) // Track if space bar is held for panning
const isSpacePressed = ref(false) // Track space bar state

// History state for undo/redo
const positionHistory = ref([]) // Array of position snapshots
const historyIndex = ref(-1) // Current position in history
const MAX_HISTORY = 50 // Maximum undo steps

// Help overlay state
const showKeyboardHelp = ref(false)

// Bulk tag modal state (Spec 015 Phase 2)
const showBulkTagModal = ref(false)
const bulkTagMode = ref('add') // 'add' or 'remove'
const availableTags = ref([]) // All available tags for autocomplete

// Stage config
const stageConfig = reactive({
  width: 800,
  height: 600,
  x: 0,
  y: 0,
  scaleX: 1,
  scaleY: 1,
  draggable: false // Don't make stage draggable - would prevent item dragging
})

// Pan state
const isPanning = ref(false)
const lastMousePos = ref({ x: 0, y: 0 })

// Debounce timers
let savePositionTimer = null
let saveViewportTimer = null

// Constants
const GRID_SPACING = 200
const ITEMS_PER_ROW = 10
const ZOOM_STEP = 0.1
const MIN_ZOOM = 0.1
const MAX_ZOOM = 2.0
const CULLING_MARGIN = 0.2 // 20% margin around viewport

// Computed
const visibleItems = computed(() => {
  // Viewport culling: only render items within visible bounds + margin
  if (items.value.length === 0) return []

  // Calculate viewport bounds in canvas coordinates
  const viewportBounds = {
    left: -stageX.value / scale.value,
    right: (-stageX.value + stageConfig.width) / scale.value,
    top: -stageY.value / scale.value,
    bottom: (-stageY.value + stageConfig.height) / scale.value
  }

  // Add 20% margin for smoother panning
  const marginX = (viewportBounds.right - viewportBounds.left) * CULLING_MARGIN
  const marginY = (viewportBounds.bottom - viewportBounds.top) * CULLING_MARGIN

  viewportBounds.left -= marginX
  viewportBounds.right += marginX
  viewportBounds.top -= marginY
  viewportBounds.bottom += marginY

  // Item dimensions (from IdeaThumbnail.vue)
  const ITEM_WIDTH = 150
  const ITEM_HEIGHT = 150

  // Filter items within viewport
  return items.value.filter(item => {
    const pos = getItemPosition(item.id)

    // Check if item intersects with viewport bounds
    return !(
      pos.x + ITEM_WIDTH < viewportBounds.left ||
      pos.x > viewportBounds.right ||
      pos.y + ITEM_HEIGHT < viewportBounds.top ||
      pos.y > viewportBounds.bottom
    )
  })
})

// Methods

/**
 * Load all collections (T031)
 */
async function loadCollections() {
  try {
    collections.value = await fetchJSON('/api/collections')

    // If a collectionId prop was provided, select it
    if (props.collectionId) {
      selectedCollectionId.value = props.collectionId
      await loadCollection()
    }
  } catch (err) {
    console.error('Error loading collections:', err)
    error('Failed to load collections. Please refresh the page.')
    collections.value = []
  }
}

/**
 * Handle collection change (T032)
 */
async function handleCollectionChange() {
  if (selectedCollectionId.value) {
    clearSelection() // Clear selection when switching collections
    await loadCollection()
  }
}

/**
 * Load collection data: items and their positions (T033, T034)
 */
async function loadCollection() {
  if (!selectedCollectionId.value) {
    return
  }

  loading.value = true

  try {
    // Get collection details
    const collectionData = collections.value.find(
      c => c.id === parseInt(selectedCollectionId.value)
    )
    currentCollection.value = collectionData

    // Load items for this collection via API
    const fetchedItems = await fetchJSON(
      `/api/collections/${selectedCollectionId.value}/items`
    )
    items.value = fetchedItems

    // Load positions from spatial service via API
    const savedPositions = await fetchJSON(
      `/api/collections/${selectedCollectionId.value}/positions`
    )

    // Convert to Map for fast lookup (including size)
    const posMap = new Map()
    savedPositions.forEach(pos => {
      posMap.set(pos.itemId, {
        x: pos.x,
        y: pos.y,
        zIndex: pos.zIndex,
        size: pos.size || 150 // Default to 150 if not set
      })
    })

    // Auto-layout items that don't have positions (T028)
    let nextSlot = 0
    items.value.forEach(item => {
      if (!posMap.has(item.id)) {
        const pos = getGridPosition(nextSlot)
        posMap.set(item.id, { x: pos.x, y: pos.y, zIndex: 0, size: 150 })
        nextSlot++
      }
    })

    positions.value = posMap

    // Initialize history with loaded positions
    positionHistory.value = [new Map(posMap)]
    historyIndex.value = 0

    // Load viewport state (T037 - per-collection viewport)
    const viewportState = await fetchJSON(
      `/api/collections/${selectedCollectionId.value}/viewport`
    )
    if (viewportState) {
      stageX.value = viewportState.x
      stageY.value = viewportState.y
      scale.value = viewportState.scale
      updateStageConfig()
    } else {
      // Reset to default viewport for this collection
      resetView()
    }

    // Load available tags for autocomplete (Spec 015 Phase 2)
    const tagsData = await fetchJSON('/api/tags/stats')
    if (tagsData.success) {
      availableTags.value = tagsData.tags.map(t => t.name)
    }

  } catch (err) {
    console.error('Error loading collection:', err)
    error('Failed to load collection. Please try again.')
  } finally {
    loading.value = false

    // Enable layer caching for performance after initial load
    nextTick(() => {
      enableLayerCaching()
    })
  }
}

/**
 * Enable layer caching for performance optimization
 * Cache static layer to avoid re-rendering all items on every frame
 *
 * NOTE: Caching disabled for now because it blocks mouse events on items.
 * For better performance with large numbers of items, we'd need to use
 * Konva's hit regions or a different caching strategy.
 */
function enableLayerCaching() {
  // Temporarily disabled - caching blocks mouse events
  // TODO: Re-enable with proper hit region support for large collections
  /*
  if (staticLayerRef.value) {
    const layer = staticLayerRef.value.getNode()
    if (layer && layer.cache) {
      layer.cache()
      layer.getCanvas().setPixelRatio(1) // Use 1:1 pixel ratio for better performance
    }
  }
  */
}

/**
 * Get position for an item (with fallback to origin)
 */
function getItemPosition(itemId) {
  return positions.value.get(itemId) || { x: 0, y: 0, zIndex: 0, size: 150 }
}

/**
 * Get size for an item
 */
function getItemSize(itemId) {
  const pos = positions.value.get(itemId)
  const size = pos ? pos.size : 150
  // Uncomment for debugging:
  // console.log('getItemSize for', itemId, ':', size)
  return size
}

/**
 * Calculate grid position for auto-layout
 */
function getGridPosition(slotIndex) {
  const row = Math.floor(slotIndex / ITEMS_PER_ROW)
  const col = slotIndex % ITEMS_PER_ROW
  return {
    x: col * GRID_SPACING,
    y: row * GRID_SPACING
  }
}

/**
 * Handle item drag end - save position with debouncing
 */
function handleDragEnd(event) {
  const { itemId, x, y } = event

  // Save to history for undo/redo
  saveToHistory()

  // Optimistic update - immediately update UI
  const currentPos = positions.value.get(itemId) || { zIndex: 0 }
  positions.value.set(itemId, {
    x,
    y,
    zIndex: currentPos.zIndex,
    size: currentPos.size || 150
  })

  // Debounced DB save (300ms)
  if (savePositionTimer) {
    clearTimeout(savePositionTimer)
  }

  savePositionTimer = setTimeout(async () => {
    try {
      await postJSON('/api/positions', {
        collectionId: parseInt(selectedCollectionId.value),
        itemId,
        x,
        y,
        zIndex: currentPos.zIndex,
        size: currentPos.size || 150
      })
    } catch (error) {
      console.error('Error saving position:', error)
    }
  }, 300)
}

/**
 * Handle item resize - save size with debouncing
 */
function handleResize(event) {
  const { itemId, size } = event

  console.log('IdeaSpaceCanvas handleResize:', itemId, size)

  // Save to history for undo/redo
  saveToHistory()

  // Optimistic update - immediately update UI
  const currentPos = positions.value.get(itemId) || { x: 0, y: 0, zIndex: 0 }

  // Create new Map to trigger Vue reactivity
  const newPositions = new Map(positions.value)
  newPositions.set(itemId, {
    ...currentPos,
    size
  })
  positions.value = newPositions

  // Note: Layer caching is disabled, so no need to clear cache
  // Vue's reactivity will trigger re-render automatically

  // Debounced DB save (300ms)
  if (savePositionTimer) {
    clearTimeout(savePositionTimer)
  }

  savePositionTimer = setTimeout(async () => {
    try {
      await postJSON('/api/positions', {
        collectionId: parseInt(selectedCollectionId.value),
        itemId,
        x: currentPos.x,
        y: currentPos.y,
        zIndex: currentPos.zIndex,
        size
      })
      console.log('Size saved to DB:', itemId, size)
    } catch (error) {
      console.error('Error saving size:', error)
    }
  }, 300)
}

/**
 * Handle thumbnail click for multi-select (Spec 015 Phase 2, T2.1)
 */
function handleThumbnailClick(event) {
  const itemId = event.itemId

  // Check if Cmd (Mac) or Ctrl (Windows/Linux) is pressed
  const isMultiSelect = event.evt?.metaKey || event.evt?.ctrlKey

  if (isMultiSelect) {
    // Multi-select mode: toggle selection
    const newSelection = new Set(selectedItems.value)
    if (newSelection.has(itemId)) {
      newSelection.delete(itemId)
    } else {
      newSelection.add(itemId)
    }
    selectedItems.value = newSelection
  } else {
    // Single select mode: clear multi-select and set single item
    selectedItems.value = new Set()
    selectedItemId.value = itemId
  }
}

/**
 * Handle item click - show detail overlay
 */
async function handleItemClick(itemId) {
  console.log('IdeaSpaceCanvas handleItemClick called:', itemId)
  selectedItemId.value = itemId

  // Clear multi-select when opening overlay
  selectedItems.value = new Set()

  // Find the clicked item
  const item = items.value.find(i => i.id === itemId)
  console.log('Found item:', item)
  if (!item) {
    console.error('Item not found:', itemId)
    return
  }

  // Fetch collections this item belongs to
  try {
    console.log('Fetching collections for item:', itemId)
    const itemCollections = await fetchJSON(`/api/items/${itemId}/collections`)
    console.log('Collections fetched:', itemCollections)
    overlayCollections.value = itemCollections
    overlayItem.value = item
    overlayVisible.value = true
    console.log('Overlay should be visible now. overlayVisible:', overlayVisible.value, 'overlayItem:', overlayItem.value)
  } catch (error) {
    console.error('Error fetching item collections:', error)
    overlayCollections.value = []
    overlayItem.value = item
    overlayVisible.value = true
    console.log('Overlay visible (with error):', overlayVisible.value)
  }
}

/**
 * Close the detail overlay
 */
function closeOverlay() {
  overlayVisible.value = false
  overlayItem.value = null
  overlayCollections.value = []
  selectedItemId.value = null
  selectedItems.value = new Set() // Clear multi-select when closing overlay
}

/**
 * Clear all selections (Spec 015 Phase 2)
 */
function clearSelection() {
  selectedItemId.value = null
  selectedItems.value = new Set()
}

/**
 * Open bulk tag modal (Spec 015 Phase 2, T2.3)
 */
function openBulkTagModal(mode) {
  if (selectedItems.value.size === 0) {
    info('Please select items first')
    return
  }
  bulkTagMode.value = mode
  showBulkTagModal.value = true
}

/**
 * Handle bulk tag apply (Spec 015 Phase 2, T2.4, T2.5)
 */
async function handleBulkTagApply(payload) {
  const { mode, tags } = payload
  const itemIds = Array.from(selectedItems.value)

  try {
    // Prepare API payload
    const apiPayload = {
      itemIds,
      add: mode === 'add' ? tags : [],
      remove: mode === 'remove' ? tags : []
    }

    // Call bulk tag API endpoint
    const result = await postJSON('/api/items/bulk/tags', apiPayload)

    if (result.success) {
      // Update local items data
      items.value.forEach(item => {
        if (itemIds.includes(item.id)) {
          // Parse data if it's a string
          const data = typeof item.data === 'string' ? JSON.parse(item.data) : item.data
          const itemTags = new Set(data.tags || [])

          if (mode === 'add') {
            tags.forEach(tag => itemTags.add(tag))
          } else {
            tags.forEach(tag => itemTags.delete(tag))
          }

          data.tags = Array.from(itemTags)

          // Update item with modified data
          item.data = data
        }
      })

      // Refresh available tags
      const tagsData = await fetchJSON('/api/tags/stats')
      if (tagsData.success) {
        availableTags.value = tagsData.tags.map(t => t.name)
      }

      // Show success message
      const action = mode === 'add' ? 'added to' : 'removed from'
      success(`${tags.length} tag${tags.length === 1 ? '' : 's'} ${action} ${itemIds.length} item${itemIds.length === 1 ? '' : 's'}`)

      // Close modal and clear selection
      showBulkTagModal.value = false
      clearSelection()
    } else {
      error('Failed to update tags: ' + (result.error || 'Unknown error'))
    }
  } catch (err) {
    console.error('Error applying bulk tags:', err)
    error('Failed to update tags. Please try again.')
  }
}

/**
 * Bulk set public/private state (Spec 015 Phase 3)
 */
async function bulkSetPublic(isPublic) {
  if (selectedItems.value.size === 0) {
    info('Please select items first')
    return
  }

  const itemIds = Array.from(selectedItems.value)

  try {
    // Call bulk public API endpoint
    const result = await postJSON('/api/items/bulk/public', {
      itemIds,
      public: isPublic
    })

    if (result.success) {
      // Update local items data
      items.value.forEach(item => {
        if (itemIds.includes(item.id)) {
          item.public = isPublic
        }
      })

      // Show success message
      const state = isPublic ? 'public' : 'private'
      success(`${itemIds.length} item${itemIds.length === 1 ? '' : 's'} marked as ${state}`)

      // Clear selection
      clearSelection()
    } else {
      error('Failed to update items: ' + (result.error || 'Unknown error'))
    }
  } catch (err) {
    console.error('Error setting public state:', err)
    error('Failed to update items. Please try again.')
  }
}

/**
 * Navigate to a different collection from overlay
 */
async function handleNavigateToCollection(collectionId) {
  closeOverlay()
  selectedCollectionId.value = collectionId
  await loadCollection()
}

/**
 * View item details page (external navigation)
 */
function handleViewDetails(itemId) {
  // For now, just close overlay
  // In production, this would navigate to the item's detail page
  const item = items.value.find(i => i.id === itemId)
  if (item && item.slug) {
    window.location.href = `/${item.type}s/${item.slug}`
  }
  closeOverlay()
}

/**
 * Zoom controls
 */
function zoomIn() {
  const newScale = Math.min(scale.value + ZOOM_STEP, MAX_ZOOM)
  scale.value = newScale
  updateStageConfig()
  saveViewportDebounced()
}

function zoomOut() {
  const newScale = Math.max(scale.value - ZOOM_STEP, MIN_ZOOM)
  scale.value = newScale
  updateStageConfig()
  saveViewportDebounced()
}

function zoomTo(newScale) {
  scale.value = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newScale))
  updateStageConfig()
  saveViewportDebounced()
}

function resetView() {
  stageX.value = 0
  stageY.value = 0
  scale.value = 1
  updateStageConfig()
  saveViewportDebounced()
}

/**
 * Re-center view on items (average position)
 */
function recenterView() {
  if (items.value.length === 0) {
    resetView()
    return
  }

  // Calculate center point of all items
  let sumX = 0
  let sumY = 0
  items.value.forEach(item => {
    const pos = getItemPosition(item.id)
    sumX += pos.x
    sumY += pos.y
  })

  const centerX = sumX / items.value.length
  const centerY = sumY / items.value.length

  // Position stage so center point is in middle of viewport
  stageX.value = stageConfig.width / 2 - centerX * scale.value
  stageY.value = stageConfig.height / 2 - centerY * scale.value

  updateStageConfig()
  saveViewportDebounced()
}

/**
 * Handle thumbnail size change
 */
function handleSizeChange(newSize) {
  thumbnailSize.value = newSize
}

/**
 * Handle mouse wheel for zoom
 */
function handleWheel(e) {
  e.evt.preventDefault()

  const oldScale = scale.value
  const pointer = e.target.getStage().getPointerPosition()

  const mousePointTo = {
    x: (pointer.x - stageX.value) / oldScale,
    y: (pointer.y - stageY.value) / oldScale
  }

  // Zoom in or out
  const direction = e.evt.deltaY > 0 ? -1 : 1
  const newScale = Math.max(
    MIN_ZOOM,
    Math.min(MAX_ZOOM, oldScale + direction * ZOOM_STEP * 0.5)
  )

  scale.value = newScale

  // Adjust position to zoom towards cursor
  stageX.value = pointer.x - mousePointTo.x * newScale
  stageY.value = pointer.y - mousePointTo.y * newScale

  updateStageConfig()
  saveViewportDebounced()
}

/**
 * Handle mouse down on stage - start panning if clicking empty space or space bar is held
 */
function handleStageMouseDown(e) {
  // Only start panning if clicking on the stage/layer (not on an item) OR if space bar is held
  const clickedOnEmpty = e.target === e.target.getStage() || e.target === e.target.getLayer()

  if (clickedOnEmpty || isSpacePressed.value) {
    isPanning.value = true
    const stage = e.target.getStage()
    const pointerPos = stage.getPointerPosition()
    lastMousePos.value = { x: pointerPos.x, y: pointerPos.y }

    // Change cursor when panning with space
    if (isSpacePressed.value) {
      e.target.getStage().container().style.cursor = 'grabbing'
    }
  }
}

/**
 * Handle mouse move on stage - pan if panning is active
 */
function handleStageMouseMove(e) {
  if (!isPanning.value) return

  const stage = e.target.getStage()
  const pointerPos = stage.getPointerPosition()

  // Calculate delta
  const dx = pointerPos.x - lastMousePos.value.x
  const dy = pointerPos.y - lastMousePos.value.y

  // Update stage position
  stageX.value += dx
  stageY.value += dy
  updateStageConfig()

  // Update last mouse position
  lastMousePos.value = { x: pointerPos.x, y: pointerPos.y }
}

/**
 * Handle mouse up on stage - stop panning
 */
function handleStageMouseUp(e) {
  if (isPanning.value) {
    isPanning.value = false
    saveViewportDebounced()
  }
}

/**
 * Update stage config reactive object
 */
function updateStageConfig() {
  stageConfig.x = stageX.value
  stageConfig.y = stageY.value
  stageConfig.scaleX = scale.value
  stageConfig.scaleY = scale.value
}

/**
 * Save viewport state with debouncing (500ms)
 */
function saveViewportDebounced() {
  if (saveViewportTimer) {
    clearTimeout(saveViewportTimer)
  }

  saveViewportTimer = setTimeout(async () => {
    try {
      await postJSON('/api/viewport', {
        collectionId: parseInt(selectedCollectionId.value),
        viewportState: {
          x: stageX.value,
          y: stageY.value,
          scale: scale.value
        }
      })
    } catch (error) {
      console.error('Error saving viewport state:', error)
    }
  }, 500)
}

/**
 * Resize canvas to fit container
 */
function resizeCanvas() {
  if (containerRef.value) {
    const rect = containerRef.value.getBoundingClientRect()
    stageConfig.width = rect.width
    stageConfig.height = rect.height
  }
}

/**
 * Handle search query (T048, T049)
 */
async function handleSearch(query) {
  if (!selectedCollectionId.value) {
    console.warn('No collection selected for search')
    return
  }

  isSearching.value = true
  searchResults.value = []

  try {
    const startTime = performance.now()

    // Search within the current collection via API
    const results = await postJSON(
      `/api/collections/${selectedCollectionId.value}/search`,
      { query, options: { limit: 20 } }
    )

    const endTime = performance.now()
    searchDuration.value = Math.round(endTime - startTime)

    searchResults.value = results

    console.log(`Found ${results.length} results in ${searchDuration.value}ms`)

    if (results.length === 0) {
      info('No results found for your search')
    }
  } catch (err) {
    console.error('Error searching:', err)
    error('Search failed. Please try again.')
    searchResults.value = []
  } finally {
    isSearching.value = false
  }
}

/**
 * Clear search results
 */
function handleClearSearch() {
  searchResults.value = []
  searchDuration.value = null
  highlightedItemId.value = null
}

/**
 * Handle search result click - pan to item with animation (T054)
 */
function handleResultClick(result) {
  const itemId = result.id

  // Check if item is in current collection
  const pos = positions.value.get(itemId)
  if (!pos) {
    console.warn('Item not in current collection:', itemId)
    return
  }

  // Pan to item with smooth animation
  panToItem(itemId)

  // Highlight the item
  highlightedItemId.value = itemId

  // Clear highlight after 3 seconds
  setTimeout(() => {
    if (highlightedItemId.value === itemId) {
      highlightedItemId.value = null
    }
  }, 3000)
}

/**
 * Handle search result hover - temporary highlight
 */
function handleResultHover(result) {
  highlightedItemId.value = result.id
}

/**
 * Handle search result leave - clear temporary highlight
 */
function handleResultLeave() {
  highlightedItemId.value = null
}

/**
 * Pan to an item with smooth animation (T054)
 */
function panToItem(itemId) {
  const pos = positions.value.get(itemId)
  if (!pos) return

  // Calculate target stage position (center item in viewport)
  const targetX = stageConfig.width / 2 - pos.x * scale.value
  const targetY = stageConfig.height / 2 - pos.y * scale.value

  // Smooth animation using requestAnimationFrame
  const startX = stageX.value
  const startY = stageY.value
  const duration = 500 // milliseconds
  const startTime = performance.now()

  function animate(currentTime) {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)

    // Easing function (ease-in-out)
    const eased = progress < 0.5
      ? 2 * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 2) / 2

    // Interpolate position
    stageX.value = startX + (targetX - startX) * eased
    stageY.value = startY + (targetY - startY) * eased

    updateStageConfig()

    if (progress < 1) {
      requestAnimationFrame(animate)
    } else {
      // Save final viewport state
      saveViewportDebounced()
    }
  }

  requestAnimationFrame(animate)
}

/**
 * Save current positions to history for undo/redo (T078)
 */
function saveToHistory() {
  // Create a snapshot of current positions
  const snapshot = new Map(positions.value)

  // Remove any history after current index (when undoing then making new changes)
  positionHistory.value = positionHistory.value.slice(0, historyIndex.value + 1)

  // Add new snapshot
  positionHistory.value.push(snapshot)

  // Limit history size
  if (positionHistory.value.length > MAX_HISTORY) {
    positionHistory.value.shift()
  } else {
    historyIndex.value++
  }
}

/**
 * Undo last position change (T078)
 */
function undo() {
  if (historyIndex.value <= 0) {
    info('Nothing to undo')
    return
  }

  historyIndex.value--
  positions.value = new Map(positionHistory.value[historyIndex.value])

  // Save to database
  bulkSavePositions()
  info('Undo successful')
}

/**
 * Redo last undone change (T078)
 */
function redo() {
  if (historyIndex.value >= positionHistory.value.length - 1) {
    info('Nothing to redo')
    return
  }

  historyIndex.value++
  positions.value = new Map(positionHistory.value[historyIndex.value])

  // Save to database
  bulkSavePositions()
  info('Redo successful')
}

/**
 * Bulk save all positions to database
 */
async function bulkSavePositions() {
  if (!selectedCollectionId.value) return

  try {
    const positionsArray = Array.from(positions.value.entries()).map(([itemId, pos]) => ({
      itemId,
      x: pos.x,
      y: pos.y,
      zIndex: pos.zIndex,
      size: pos.size || 150
    }))

    await postJSON('/api/positions/bulk', {
      collectionId: parseInt(selectedCollectionId.value),
      positions: positionsArray
    })
  } catch (error) {
    console.error('Error bulk saving positions:', error)
  }
}

/**
 * Manual save trigger (T077)
 */
async function manualSave() {
  if (!selectedCollectionId.value) {
    info('No collection selected')
    return
  }

  info('Saving...')
  await bulkSavePositions()
  success('All changes saved!')
}

/**
 * Handle keyboard shortcuts (T077)
 */
function handleKeyDown(e) {
  // Space bar - enable pan mode
  if (e.code === 'Space' && !e.repeat && !isInputFocused()) {
    e.preventDefault()
    isSpacePressed.value = true
    isPanMode.value = true
    return
  }

  // Escape - Clear selection (Spec 015 Phase 2)
  if (e.key === 'Escape' && !isInputFocused()) {
    e.preventDefault()
    clearSelection()
    return
  }

  // Ctrl/Cmd + Z - Undo
  if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
    e.preventDefault()
    undo()
    return
  }

  // Ctrl/Cmd + Shift + Z - Redo
  if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
    e.preventDefault()
    redo()
    return
  }

  // Ctrl/Cmd + S - Save
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault()
    manualSave()
    return
  }

  // ? - Show keyboard shortcuts help
  if (e.key === '?' && !isInputFocused()) {
    e.preventDefault()
    showKeyboardHelp.value = !showKeyboardHelp.value
    return
  }
}

/**
 * Handle keyboard shortcuts release
 */
function handleKeyUp(e) {
  // Space bar - disable pan mode
  if (e.code === 'Space') {
    e.preventDefault()
    isSpacePressed.value = false
    isPanMode.value = false

    // If was panning, save viewport
    if (isPanning.value) {
      isPanning.value = false
      saveViewportDebounced()
    }
  }
}

/**
 * Check if an input element is focused (to avoid capturing shortcuts when typing)
 */
function isInputFocused() {
  const activeElement = document.activeElement
  return (
    activeElement &&
    (activeElement.tagName === 'INPUT' ||
     activeElement.tagName === 'TEXTAREA' ||
     activeElement.tagName === 'SELECT' ||
     activeElement.isContentEditable)
  )
}

// Lifecycle
onMounted(() => {
  loadCollections() // Load all collections first
  resizeCanvas()

  // Add event listeners
  window.addEventListener('resize', resizeCanvas)
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)

  // Cleanup
  return () => {
    window.removeEventListener('resize', resizeCanvas)
    window.removeEventListener('keydown', handleKeyDown)
    window.removeEventListener('keyup', handleKeyUp)
    if (savePositionTimer) clearTimeout(savePositionTimer)
    if (saveViewportTimer) clearTimeout(saveViewportTimer)
  }
})

// Watch for collection changes
watch(() => props.collectionId, (newId) => {
  if (newId) {
    selectedCollectionId.value = newId
    loadCollection()
  }
})
</script>

<style scoped>
.idea-space-canvas {
  position: relative;
  width: 100%;
  height: 100vh;
  background: linear-gradient(to bottom right, #f8f9fa, #e9ecef);
  overflow: hidden;
}

.canvas-wrapper {
  width: 100%;
  height: 100%;
  cursor: grab;
}

.canvas-wrapper:active {
  cursor: grabbing;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.9);
  z-index: 999;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4a90e2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #666;
}

.empty-state p {
  margin: 8px 0;
}

.empty-state .hint {
  font-size: 14px;
  color: #999;
  margin: 4px 0;
}

.empty-state .btn-link {
  display: inline-block;
  margin-top: 16px;
  padding: 8px 16px;
  background: #4a90e2;
  color: white;
  text-decoration: none;
  border-radius: 4px;
  transition: background 0.2s;
}

.empty-state .btn-link:hover {
  background: #357abd;
}

/* Collection Header Styles */
.collection-header {
  position: absolute;
  top: 20px;
  left: 20px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  max-width: 400px;
}

.collection-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.collection-selector label {
  font-weight: 500;
  color: #333;
}

.collection-dropdown {
  flex: 1;
  padding: 6px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  background: white;
  cursor: pointer;
}

.collection-dropdown:focus {
  outline: none;
  border-color: #4a90e2;
}

.collection-info h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  color: #333;
}

.collection-info .description {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #666;
}

.collection-info .item-count {
  margin: 0 0 8px 0;
  font-size: 13px;
  color: #999;
}

.collection-info .edit-link {
  display: inline-block;
  font-size: 13px;
  color: #4a90e2;
  text-decoration: none;
  transition: color 0.2s;
}

.collection-info .edit-link:hover {
  color: #357abd;
  text-decoration: underline;
}

/* Help Button */
.help-button {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #4a90e2;
  color: white;
  border: none;
  font-size: 24px;
  font-weight: bold;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(74, 144, 226, 0.4);
  transition: all 0.2s;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.help-button:hover {
  background: #357abd;
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(74, 144, 226, 0.5);
}

.help-button:active {
  transform: scale(0.95);
}
</style>
