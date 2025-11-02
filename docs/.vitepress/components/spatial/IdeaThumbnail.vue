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
        width: size,
        height: size,
        fill: cardBackground,
        cornerRadius: 8,
        shadowColor: highlighted ? '#ffd54f' : 'black',
        shadowBlur: highlighted ? 20 : (selected ? 15 : 10),
        shadowOpacity: highlighted ? 0.8 : (selected ? 0.4 : 0.3),
        shadowOffsetX: 2,
        shadowOffsetY: 2,
        stroke: highlighted ? '#ffd54f' : (selected ? '#4a90e2' : 'transparent'),
        strokeWidth: highlighted ? 4 : (selected ? 3 : 0)
      }"
    />

    <!-- Type indicator icon (top-left corner) -->
    <v-text
      :config="{
        x: size * 0.05,
        y: size * 0.05,
        text: typeIcon,
        fontSize: size * 0.13,
        fill: '#666'
      }"
    />

    <!-- Own work indicator (subtle badge for non-pins) -->
    <v-circle
      v-if="!isPin"
      :config="{
        x: size * 0.95,
        y: size * 0.05,
        radius: size * 0.027,
        fill: '#4a90e2'
      }"
    />

    <!-- Thumbnail or placeholder -->
    <v-rect
      v-if="!item.thumbnail"
      :config="{
        x: size * 0.1,
        y: size * 0.27,
        width: size * 0.8,
        height: size * 0.53,
        fill: '#f0f0f0',
        cornerRadius: 4
      }"
    />

    <!-- TODO: Add v-image when thumbnail URL exists -->
    <!-- For MVP, we'll use placeholder rectangles -->

    <!-- Title text (truncated) -->
    <v-text
      :config="{
        x: size * 0.05,
        y: size * 0.85,
        text: truncatedTitle,
        fontSize: size * 0.08,
        fill: '#333',
        width: size * 0.9,
        align: 'center',
        ellipsis: true
      }"
    />

    <!-- Info FAB (top-right corner, visible on hover) - hidden in readonly mode -->
    <v-group
      v-if="isHovered && !isResizing && !readonly"
      :config="{
        x: size - 15,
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
          text: 'ℹ️',
          fontSize: 16,
          fill: 'white'
        }"
      />
    </v-group>

    <!-- Resize handle (bottom-right corner, visible on hover) - hidden in readonly mode -->
    <v-group
      v-if="showResizeHandle && !readonly"
      :config="{
        x: size - 10,
        y: size - 10,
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

      <!-- Resize icon (diagonal arrows) -->
      <v-text
        :config="{
          x: -6,
          y: -7,
          text: '⇲',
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
        y: size - 25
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
          cornerRadius: 10,
          opacity: 0.95
        }"
      />

      <!-- Badge icon and text -->
      <v-text
        :config="{
          x: 5,
          y: 3,
          text: item.public ? '🌐' : '🔒',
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
import { computed, ref } from 'vue'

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
  size: {
    type: Number,
    default: 150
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

// Hover and resize state
const isHovered = ref(false)
const isResizing = ref(false)
const resizeStartSize = ref(0)
const resizeStartPos = ref({ x: 0, y: 0 })

// Show resize handle when hovered
const showResizeHandle = computed(() => isHovered.value || isResizing.value)

// Compute type-specific properties
const isPin = computed(() => props.item.type === 'pin')

const cardBackground = computed(() => {
  // Subtle distinction: pins slightly lighter
  return isPin.value ? '#ffffff' : '#fafafa'
})

const typeIcon = computed(() => {
  // Map item types to emoji icons
  const iconMap = {
    video: '🎬',
    image: '🖼️',
    sound: '🎵',
    interactive: '🎮',
    post: '📝',
    note: '📄',
    pin: '📌',
    log: '📅'
  }
  return iconMap[props.item.type] || '📋'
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
  resizeStartSize.value = props.size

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

  // Calculate new size (min: 100, max: 300)
  const newSize = Math.max(100, Math.min(300, resizeStartSize.value + delta))

  console.log('Resizing to:', newSize)

  // Emit resize event with new size
  emit('resize', {
    itemId: props.item.id,
    size: newSize
  })

  // Reset handle position to corner
  handle.position({ x: newSize - 10, y: newSize - 10 })

  e.cancelBubble = true
}

function handleResizeEnd(e) {
  console.log('Resize end')
  isResizing.value = false
  isHovered.value = false
  e.cancelBubble = true
}
</script>
