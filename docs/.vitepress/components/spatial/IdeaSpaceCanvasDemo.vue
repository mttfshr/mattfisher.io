<template>
  <div class="idea-space-canvas" ref="containerRef">
    <CanvasControls
      :scale="scale"
      :thumbnail-size="thumbnailSize"
      :show-size-control="true"
      @zoom-in="zoomIn"
      @zoom-out="zoomOut"
      @reset-view="resetView"
      @recenter="recenterView"
      @zoom-to="zoomTo"
      @size-change="handleSizeChange"
    />

    <div class="canvas-wrapper">
      <v-stage
        ref="stageRef"
        :config="stageConfig"
        @wheel="handleWheel"
        @dragend="handleStageDragEnd"
      >
        <v-layer ref="staticLayerRef">
          <IdeaThumbnail
            v-for="item in items"
            :key="item.id"
            :item="item"
            :x="getItemPosition(item.id).x"
            :y="getItemPosition(item.id).y"
            :z-index="getItemPosition(item.id).zIndex"
            :size="thumbnailSize"
            :selected="selectedItemId === item.id"
            @dragend="handleDragEnd"
            @click="handleItemClick"
          />
        </v-layer>
      </v-stage>
    </div>

    <div v-if="items.length === 0" class="empty-state">
      <p>Demo canvas with mock data</p>
      <button @click="loadMockData" class="load-btn">Load Mock Items</button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import CanvasControls from './CanvasControls.vue'
import IdeaThumbnail from './IdeaThumbnail.vue'

// Refs
const containerRef = ref(null)
const stageRef = ref(null)
const staticLayerRef = ref(null)

// State
const items = ref([])
const positions = ref(new Map())
const selectedItemId = ref(null)
const thumbnailSize = ref(150)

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
  draggable: true
})

// Constants
const GRID_SPACING = 200
const ITEMS_PER_ROW = 10
const ZOOM_STEP = 0.1
const MIN_ZOOM = 0.1
const MAX_ZOOM = 2.0

// Methods

function loadMockData() {
  // Create 20 mock items
  const mockItems = []
  const types = ['video', 'image', 'sound', 'post', 'note', 'pin', 'log']

  for (let i = 0; i < 20; i++) {
    mockItems.push({
      id: i + 1,
      title: `Demo Item ${i + 1}`,
      type: types[i % types.length],
      thumbnail: null
    })
  }

  items.value = mockItems

  // Auto-layout with grid
  const posMap = new Map()
  mockItems.forEach((item, index) => {
    const row = Math.floor(index / ITEMS_PER_ROW)
    const col = index % ITEMS_PER_ROW
    posMap.set(item.id, {
      x: col * GRID_SPACING,
      y: row * GRID_SPACING,
      zIndex: 0
    })
  })

  positions.value = posMap
}

function getItemPosition(itemId) {
  return positions.value.get(itemId) || { x: 0, y: 0, zIndex: 0 }
}

function handleDragEnd(event) {
  const { itemId, x, y } = event
  const currentPos = positions.value.get(itemId) || { zIndex: 0 }
  positions.value.set(itemId, { x, y, zIndex: currentPos.zIndex })
  console.log(`Item ${itemId} moved to (${x}, ${y})`)
}

function handleItemClick(itemId) {
  selectedItemId.value = itemId

  let maxZ = 0
  positions.value.forEach(pos => {
    if (pos.zIndex > maxZ) maxZ = pos.zIndex
  })

  const currentPos = positions.value.get(itemId) || { x: 0, y: 0, zIndex: 0 }
  const newZIndex = maxZ + 1

  positions.value.set(itemId, { ...currentPos, zIndex: newZIndex })
  console.log(`Item ${itemId} brought to front (z-index: ${newZIndex})`)
}

// Zoom controls
function zoomIn() {
  scale.value = Math.min(scale.value + ZOOM_STEP, MAX_ZOOM)
  updateStageConfig()
}

function zoomOut() {
  scale.value = Math.max(scale.value - ZOOM_STEP, MIN_ZOOM)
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

function recenterView() {
  if (items.value.length === 0) {
    resetView()
    return
  }

  let sumX = 0
  let sumY = 0
  items.value.forEach(item => {
    const pos = getItemPosition(item.id)
    sumX += pos.x
    sumY += pos.y
  })

  const centerX = sumX / items.value.length
  const centerY = sumY / items.value.length

  stageX.value = stageConfig.width / 2 - centerX * scale.value
  stageY.value = stageConfig.height / 2 - centerY * scale.value

  updateStageConfig()
}

function handleSizeChange(newSize) {
  thumbnailSize.value = newSize
}

function handleWheel(e) {
  e.evt.preventDefault()

  const oldScale = scale.value
  const pointer = e.target.getStage().getPointerPosition()

  const mousePointTo = {
    x: (pointer.x - stageX.value) / oldScale,
    y: (pointer.y - stageY.value) / oldScale
  }

  const direction = e.evt.deltaY > 0 ? -1 : 1
  const newScale = Math.max(
    MIN_ZOOM,
    Math.min(MAX_ZOOM, oldScale + direction * ZOOM_STEP * 0.5)
  )

  scale.value = newScale
  stageX.value = pointer.x - mousePointTo.x * newScale
  stageY.value = pointer.y - mousePointTo.y * newScale

  updateStageConfig()
}

function handleStageDragEnd(e) {
  const stage = e.target
  stageX.value = stage.x()
  stageY.value = stage.y()
}

function updateStageConfig() {
  stageConfig.x = stageX.value
  stageConfig.y = stageY.value
  stageConfig.scaleX = scale.value
  stageConfig.scaleY = scale.value
}

function resizeCanvas() {
  if (containerRef.value) {
    const rect = containerRef.value.getBoundingClientRect()
    stageConfig.width = rect.width
    stageConfig.height = rect.height
  }
}

onMounted(() => {
  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)
})
</script>

<style scoped>
.idea-space-canvas {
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

.empty-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #666;
}

.load-btn {
  margin-top: 16px;
  padding: 10px 20px;
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.2s;
}

.load-btn:hover {
  background: #357abd;
}
</style>
