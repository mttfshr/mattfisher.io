<template>
  <div class="idea-space-viewer" ref="containerRef">
    <!-- Read-only canvas controls (zoom/pan only, no editing) -->
    <CanvasControls
      :scale="scale"
      :show-size-control="false"
      @zoom-in="zoomIn"
      @zoom-out="zoomOut"
      @reset-view="resetView"
      @recenter="recenterView"
      @zoom-to="zoomTo"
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
        <!-- Static layer for items (read-only) -->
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
            :selected="selectedItemId === item.id"
            :readonly="true"
            @click="handleItemClick"
          />
        </v-layer>
      </v-stage>
    </div>

    <div v-if="loading" class="loading-overlay">
      <div class="spinner"></div>
      <p>Loading collection...</p>
    </div>

    <div v-if="!loading && items.length === 0" class="empty-state">
      <p>This collection is empty.</p>
    </div>

    <!-- Item Detail Overlay -->
    <ItemDetailOverlay
      v-if="overlayItem"
      :item="overlayItem"
      :collections="overlayCollections"
      :current-collection-id="collectionId"
      :visible="overlayVisible"
      :readonly="true"
      @close="closeOverlay"
      @view-details="handleViewDetails"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import CanvasControls from './CanvasControls.vue'
import IdeaThumbnail from './IdeaThumbnail.vue'
import ItemDetailOverlay from './ItemDetailOverlay.vue'

const props = defineProps({
  collectionId: {
    type: Number,
    required: true
  },
  items: {
    type: Array,
    required: true
  },
  positions: {
    type: Array,
    default: () => []
  }
})

// Exit handled by ViewSwitcherFAB in parent component

// API helper functions
async function fetchJSON(url, options = {}) {
  const response = await fetch(url, options)
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }
  return await response.json()
}

// Refs
const containerRef = ref(null)
const stageRef = ref(null)
const staticLayerRef = ref(null)

// State
const loading = ref(false)
const items = ref([])
const positionsMap = ref(new Map()) // itemId -> {x, y, zIndex, size}
const selectedItemId = ref(null)

// Detail overlay state
const overlayVisible = ref(false)
const overlayItem = ref(null)
const overlayCollections = ref([])

// Viewport state
const stageX = ref(0)
const stageY = ref(0)
const scale = ref(1)

// Stage config
const stageConfig = reactive({
  width: 800,
  height: 600,
  x: 0,
  y: 0,
  scaleX: 1,
  scaleY: 1,
  draggable: false // Don't make stage draggable
})

// Pan state
const isPanning = ref(false)
const lastMousePos = ref({ x: 0, y: 0 })

// Constants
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

  // Item dimensions
  const ITEM_SIZE = 150

  // Filter items within viewport
  return items.value.filter(item => {
    const pos = getItemPosition(item.id)

    // Check if item intersects with viewport bounds
    return !(
      pos.x + ITEM_SIZE < viewportBounds.left ||
      pos.x > viewportBounds.right ||
      pos.y + ITEM_SIZE < viewportBounds.top ||
      pos.y > viewportBounds.bottom
    )
  })
})

// Methods

/**
 * Get position for an item (with fallback to origin)
 */
function getItemPosition(itemId) {
  return positionsMap.value.get(itemId) || { x: 0, y: 0, zIndex: 0, size: 150 }
}

/**
 * Get size for an item
 */
function getItemSize(itemId) {
  const pos = positionsMap.value.get(itemId)
  return pos ? pos.size : 150
}

/**
 * Handle item click - show detail overlay
 */
async function handleItemClick(itemId) {
  console.log('IdeaSpaceViewer handleItemClick:', itemId)
  selectedItemId.value = itemId

  // Find the clicked item
  const item = items.value.find(i => i.id === itemId)
  if (!item) {
    console.error('Item not found:', itemId)
    return
  }

  // Fetch collections this item belongs to
  try {
    const itemCollections = await fetchJSON(`/api/items/${itemId}/collections`)
    overlayCollections.value = itemCollections
    overlayItem.value = item
    overlayVisible.value = true
  } catch (error) {
    console.error('Error fetching item collections:', error)
    overlayCollections.value = []
    overlayItem.value = item
    overlayVisible.value = true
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
}

/**
 * View item details page (external navigation)
 */
function handleViewDetails(itemId) {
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
}

function zoomOut() {
  const newScale = Math.max(scale.value - ZOOM_STEP, MIN_ZOOM)
  scale.value = newScale
  updateStageConfig()
}

function zoomTo(newScale) {
  scale.value = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newScale))
  updateStageConfig()
}

function resetView() {
  stageX.value = 0
  stageY.value = 0
  scale.value = 1
  updateStageConfig()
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
}

/**
 * Handle mouse down on stage - start panning if clicking empty space
 */
function handleStageMouseDown(e) {
  // Only start panning if clicking on the stage/layer (not on an item)
  const clickedOnEmpty = e.target === e.target.getStage() || e.target === e.target.getLayer()

  if (clickedOnEmpty) {
    isPanning.value = true
    const stage = e.target.getStage()
    const pointerPos = stage.getPointerPosition()
    lastMousePos.value = { x: pointerPos.x, y: pointerPos.y }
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
 * Load data from props
 */
function loadData() {
  items.value = props.items

  // Convert positions array to Map
  const posMap = new Map()
  props.positions.forEach(pos => {
    posMap.set(pos.itemId, {
      x: pos.x,
      y: pos.y,
      zIndex: pos.zIndex || 0,
      size: pos.size || 150
    })
  })
  positionsMap.value = posMap

  // Auto-center view on items
  nextTick(() => {
    recenterView()
  })
}

// Lifecycle
onMounted(() => {
  loadData()
  resizeCanvas()

  window.addEventListener('resize', resizeCanvas)

  // Cleanup
  return () => {
    window.removeEventListener('resize', resizeCanvas)
  }
})

// Watch for prop changes
watch(() => [props.items, props.positions], () => {
  loadData()
}, { deep: true })
</script>

<style scoped>
.idea-space-viewer {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 500px;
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
</style>
