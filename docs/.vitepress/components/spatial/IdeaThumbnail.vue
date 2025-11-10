<template>
  <v-group
    :config="{
      x: x,
      y: y,
      draggable: !isResizing && !readonly
    }"
    @dragend="handleDragEnd"
    @click="handleClick"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- Background card -->
    <v-rect
      :config="{
        width: width,
        height: height,
        fill: cardBackground,
        shadowColor: highlighted ? '#ffd54f' : 'black',
        shadowBlur: highlighted ? 20 : (selected ? 15 : 10),
        shadowOpacity: highlighted ? 0.8 : (selected ? 0.4 : 0.3),
        shadowOffsetX: 2,
        shadowOffsetY: 2,
        stroke: highlighted ? '#ffd54f' : (selected ? '#4a90e2' : 'transparent'),
        strokeWidth: highlighted ? 4 : (selected ? 3 : 0)
      }"
    />

    <!-- Type badge (top-left corner) -->
    <v-rect
      :config="{
        x: 8,
        y: 8,
        width: 32,
        height: 32,
        fill: 'rgba(255, 255, 255, 0.95)',
        shadowColor: 'black',
        shadowBlur: 4,
        shadowOpacity: 0.15
      }"
    />
    <v-text
      :config="{
        x: 16,
        y: 16,
        text: typeIcon,
        fontSize: 20,
        offsetX: 10,
        offsetY: 10,
        align: 'center'
      }"
    />

    <!-- Thumbnail image (if loaded) -->
    <v-image
      v-if="thumbnailImage"
      :config="{
        x: 0,
        y: 0,
        width: width,
        height: height,
        image: thumbnailImage
      }"
    />

    <!-- Placeholder rectangle (while loading or if no thumbnail) -->
    <v-rect
      v-if="!thumbnailImage"
      :config="{
        x: 0,
        y: 0,
        width: width,
        height: height,
        fill: '#f0f0f0'
      }"
    />

    <!-- Title overlay (visible on hover) -->
    <v-group v-if="isHovered && !isResizing">
      <!-- Gradient background -->
      <v-rect
        :config="{
          x: 0,
          y: height * 0.7,
          width: width,
          height: height * 0.3,
          fillLinearGradientStartPoint: { x: 0, y: 0 },
          fillLinearGradientEndPoint: { x: 0, y: height * 0.3 },
          fillLinearGradientColorStops: [
            0, 'transparent',
            0.3, 'rgba(0, 0, 0, 0.4)',
            1, 'rgba(0, 0, 0, 0.8)'
          ]
        }"
      />

      <!-- Title text -->
      <v-text
        :config="{
          x: width * 0.05,
          y: height * 0.82,
          text: truncatedTitle,
          fontSize: 15,
          fontStyle: '600',
          fill: 'white',
          width: width * 0.9,
          lineHeight: 1.3,
          wrap: 'char',
          ellipsis: true
        }"
      />
    </v-group>

    <!-- Info FAB (top-right corner, visible on hover) - hidden in readonly mode -->
    <v-group
      v-if="isHovered && !isResizing && !readonly"
      :config="{
        x: width - 15,
        y: 15,
        listening: true
      }"
      @click="handleInfoClick"
      @mousedown="stopPropagation"
    >
      <!-- FAB background circle -->
      <v-circle
        :config="{
          x: 0,
          y: 0,
          radius: 12,
          fill: '#4a90e2',
          stroke: 'white',
          strokeWidth: 2,
          opacity: 0.95
        }"
      />

      <!-- Info icon -->
      <v-text
        :config="{
          x: -5,
          y: -8,
          text: infoIcon,
          fontSize: 16,
          fill: 'white'
        }"
      />
    </v-group>

    <!-- Resize handle (bottom-right corner, visible on hover) - hidden in readonly mode -->
    <v-group
      v-if="showResizeHandle && !readonly"
      :config="{
        x: width - 10,
        y: height - 10,
        draggable: true,
        listening: true
      }"
      @dragstart="handleResizeStart"
      @dragmove="handleResizeMove"
      @dragend="handleResizeEnd"
      @mousedown="stopPropagation"
      @click="stopPropagation"
    >
      <!-- Handle background circle -->
      <v-circle
        :config="{
          x: 0,
          y: 0,
          radius: 10,
          fill: '#4a90e2',
          stroke: 'white',
          strokeWidth: 2,
          opacity: 0.9
        }"
      />

      <!-- Resize icon (grip) -->
      <v-text
        :config="{
          x: -6,
          y: -7,
          text: resizeIcon,
          fontSize: 14,
          fill: 'white'
        }"
      />
    </v-group>

    <!-- Public/Private Badge (bottom-left corner, dev mode only) -->
    <v-group
      v-if="devMode"
      :config="{
        x: 10,
        y: height - 25
      }"
    >
      <!-- Badge background -->
      <v-rect
        :config="{
          x: 0,
          y: 0,
          width: 60,
          height: 20,
          fill: item.public ? '#e3f2fd' : '#f5f5f5',
          opacity: 0.95
        }"
      />

      <!-- Badge icon and text -->
      <v-text
        :config="{
          x: 5,
          y: 3,
          text: statusIcon,
          fontSize: 12,
          fill: item.public ? '#1976d2' : '#666'
        }"
      />
      <v-text
        :config="{
          x: 20,
          y: 4,
          text: item.public ? 'Public' : 'Private',
          fontSize: 10,
          fontStyle: 'bold',
          fill: item.public ? '#1976d2' : '#666'
        }"
      />
    </v-group>
  </v-group>
</template>

<script setup>
import { computed, ref, onMounted, watch } from 'vue'
import { getTypeIcon, statusIcons, actionIcons, controlIcons } from '@utils/iconRegistry.js'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  x: {
    type: Number,
    required: true
  },
  y: {
    type: Number,
    required: true
  },
  zIndex: {
    type: Number,
    default: 0
  },
  scale: {
    type: Number,
    default: 1.0
  },
  selected: {
    type: Boolean,
    default: false
  },
  highlighted: {
    type: Boolean,
    default: false
  },
  readonly: {
    type: Boolean,
    default: false
  },
  devMode: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['dragend', 'click', 'resize', 'info-click'])

// Helper function: Convert Lucide icon component to Unicode symbol for Konva
// Since Konva cannot render Vue components, we map to professional Unicode symbols
function iconToUnicode(iconComponent) {
  const iconMap = {
    Video: '▶',        // ▶ Play symbol for video
    Image: '⬚',        // ⬚ Square for image
    Music: '♪',        // ♪ Music note
    Gamepad2: '⚄',     // ⚄ Die face (game symbol)
    FileText: '≡',     // ≡ Horizontal lines for text
    StickyNote: '⎘',   // ⎘ Note symbol
    Pin: '⚑',          // ⚑ Flag/pin symbol
    Calendar: '☷',     // ☷ Calendar-like trigram
    File: '⎘',         // ⎘ Document symbol
    Globe: '◎',        // ◎ Globe/world symbol
    Lock: '⚿',         // ⚿ Lock symbol
    Info: 'ⓘ',         // ⓘ Info symbol
    Move: '⊞',         // ⊞ Move/resize symbol
    GripVertical: '⋮'  // ⋮ Vertical dots for grip
  }

  // Get the component name (e.g., 'Video', 'Image')
  const componentName = iconComponent?.name || iconComponent?.__name || 'File'
  return iconMap[componentName] || '○'
}

// Constants
const BASE_WIDTH = 150 // Base width in pixels

// Calculate dimensions from aspect ratio and scale
const aspectRatio = computed(() => {
  const thumbWidth = props.item.data?.thumbnail_width
  const thumbHeight = props.item.data?.thumbnail_height

  // If we have thumbnail dimensions, use them
  if (thumbWidth && thumbHeight && thumbHeight > 0) {
    return thumbWidth / thumbHeight
  }

  // Default to square (1:1)
  return 1.0
})

const width = computed(() => {
  return BASE_WIDTH * props.scale
})

const height = computed(() => {
  return width.value / aspectRatio.value
})

// Hover and resize state
const isHovered = ref(false)
const isResizing = ref(false)
const resizeStartScale = ref(1.0)
const resizeStartPos = ref({ x: 0, y: 0 })

// Thumbnail image loading
const thumbnailImage = ref(null)
const thumbnailUrl = computed(() => {
  // Check for thumbnail in data (from sync scripts like YouTube, Pinterest)
  return props.item.data?.thumbnail || null
})

// Load thumbnail image when URL changes
function loadThumbnail() {
  if (!thumbnailUrl.value) {
    thumbnailImage.value = null
    return
  }

  const img = new window.Image()
  img.crossOrigin = 'anonymous' // Enable CORS for external images

  img.onload = () => {
    thumbnailImage.value = img
  }

  img.onerror = () => {
    console.warn(`Failed to load thumbnail: ${thumbnailUrl.value}`)
    thumbnailImage.value = null // Fall back to placeholder
  }

  img.src = thumbnailUrl.value
}

// Load thumbnail on mount and when URL changes
onMounted(() => {
  if (thumbnailUrl.value) {
    loadThumbnail()
  }
})

watch(thumbnailUrl, () => {
  loadThumbnail()
})

// Show resize handle when hovered
const showResizeHandle = computed(() => isHovered.value || isResizing.value)

// Compute type-specific properties
const isPin = computed(() => props.item.type === 'pin')

const cardBackground = computed(() => {
  // Subtle distinction: pins slightly lighter
  return isPin.value ? '#ffffff' : '#fafafa'
})

const typeIcon = computed(() => {
  // Get Lucide icon component from registry
  const iconComponent = getTypeIcon(props.item.type)
  // Convert to Unicode symbol for Konva rendering
  return iconToUnicode(iconComponent)
})

const statusIcon = computed(() => {
  // Get status icon from registry
  const iconComponent = props.item.public ? statusIcons.public : statusIcons.private
  return iconToUnicode(iconComponent)
})

const infoIcon = computed(() => {
  // Get info icon from registry
  return iconToUnicode(actionIcons.info)
})

const resizeIcon = computed(() => {
  // Get resize icon from registry
  return iconToUnicode(controlIcons.resize)
})

const truncatedTitle = computed(() => {
  const maxLength = 30
  if (props.item.title.length <= maxLength) {
    return props.item.title
  }
  return props.item.title.substring(0, maxLength) + '...'
})

// Event handlers
function handleDragEnd(e) {
  const node = e.target
  emit('dragend', {
    itemId: props.item.id,
    x: node.x(),
    y: node.y()
  })
}

function handleClick(e) {
  console.log('Click on thumbnail:', props.item.id, 'isResizing:', isResizing.value)
  // Don't emit click if we just finished resizing
  if (!isResizing.value) {
    emit('click', {
      itemId: props.item.id,
      evt: e.evt  // Pass the native event for multi-select detection
    })
  }
}

function handleInfoClick(e) {
  console.log('Info button clicked:', props.item.id)
  e.cancelBubble = true
  emit('info-click', props.item.id)
}

function stopPropagation(e) {
  // Stop event from bubbling to parent group
  e.cancelBubble = true
}

function handleMouseEnter() {
  isHovered.value = true
}

function handleMouseLeave() {
  if (!isResizing.value) {
    isHovered.value = false
  }
}

// Resize handlers
function handleResizeStart(e) {
  console.log('Resize start')
  isResizing.value = true
  resizeStartScale.value = props.scale

  // Get the handle's position at drag start
  const handle = e.target
  resizeStartPos.value = {
    x: handle.x(),
    y: handle.y()
  }

  // Prevent drag from moving the thumbnail
  e.cancelBubble = true
}

function handleResizeMove(e) {
  const handle = e.target

  // Calculate how much the handle has moved
  const dx = handle.x() - resizeStartPos.value.x
  const dy = handle.y() - resizeStartPos.value.y

  // Use the larger dimension change (diagonal resize)
  const delta = Math.max(dx, dy)

  // Calculate new scale based on delta
  // delta represents pixel change, convert to scale change
  const scaleChange = delta / BASE_WIDTH
  let newScale = resizeStartScale.value + scaleChange

  // Clamp scale between 0.67 (100px) and 2.67 (400px)
  newScale = Math.max(0.67, Math.min(2.67, newScale))

  console.log('Resizing to scale:', newScale)

  // Calculate new dimensions for positioning the handle
  const newWidth = BASE_WIDTH * newScale
  const newHeight = newWidth / aspectRatio.value

  // Emit resize event with new scale
  emit('resize', {
    itemId: props.item.id,
    scale: newScale
  })

  // Reset handle position to corner
  handle.position({ x: newWidth - 10, y: newHeight - 10 })

  e.cancelBubble = true
}

function handleResizeEnd(e) {
  console.log('Resize end')
  isResizing.value = false
  isHovered.value = false
  e.cancelBubble = true
}
</script>
