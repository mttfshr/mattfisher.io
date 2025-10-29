<template>
  <Teleport to="body">
    <Transition name="overlay-fade">
      <div v-if="visible" class="overlay-backdrop" @click="handleBackdropClick">
        <div class="overlay-content" @click.stop>
          <!-- Close button -->
          <button class="close-btn" @click="$emit('close')" title="Close (ESC)">
            ×
          </button>

          <!-- Item Header -->
          <div class="item-header">
            <span class="type-icon">{{ typeIcon }}</span>
            <h2>{{ item.title }}</h2>
          </div>

          <!-- Item Tags -->
          <div v-if="itemTags.length > 0" class="item-tags">
            <span v-for="tag in itemTags" :key="tag" class="tag">
              {{ tag }}
            </span>
          </div>

          <!-- Collection Membership -->
          <div v-if="collections.length > 0" class="collections-section">
            <h3>In Collections</h3>
            <div class="collections-list">
              <button
                v-for="collection in collections"
                :key="collection.id"
                class="collection-item"
                :class="{ current: collection.id === currentCollectionId }"
                @click="$emit('navigate-to-collection', collection.id)"
              >
                <span class="collection-name">{{ collection.name }}</span>
                <span v-if="collection.id === currentCollectionId" class="current-badge">
                  Current
                </span>
                <span v-else class="nav-icon">→</span>
              </button>
            </div>
          </div>

          <!-- Actions -->
          <div class="actions-section">
            <!-- For pins: external link -->
            <a
              v-if="item.type === 'pin'"
              :href="itemUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="action-btn external-link"
            >
              <span class="icon">🔗</span>
              Visit Source
            </a>

            <!-- For own work: view details -->
            <button
              v-else
              class="action-btn view-details"
              @click="$emit('view-details', item.id)"
            >
              <span class="icon">⤢</span>
              View Details
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  collections: {
    type: Array,
    default: () => []
  },
  currentCollectionId: {
    type: Number,
    default: null
  },
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close', 'navigate-to-collection', 'view-details'])

const typeIcon = computed(() => {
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

const itemTags = computed(() => {
  if (props.item.data && Array.isArray(props.item.data.tags)) {
    return props.item.data.tags
  }
  return []
})

const itemUrl = computed(() => {
  if (props.item.data && props.item.data.url) {
    return props.item.data.url
  }
  return '#'
})

function handleBackdropClick() {
  emit('close')
}

function handleEscKey(e) {
  if (e.key === 'Escape' && props.visible) {
    emit('close')
  }
}

// ESC key listener
onMounted(() => {
  document.addEventListener('keydown', handleEscKey)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleEscKey)
})

// Prevent body scroll when overlay is visible
watch(() => props.visible, (newVal) => {
  if (newVal) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})
</script>

<style scoped>
.overlay-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  padding: 20px;
}

.overlay-content {
  position: relative;
  background: white;
  border-radius: 12px;
  padding: 32px;
  max-width: 500px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  border: none;
  background: #f5f5f5;
  border-radius: 50%;
  cursor: pointer;
  font-size: 24px;
  line-height: 1;
  color: #666;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: #e0e0e0;
  color: #333;
}

.item-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.type-icon {
  font-size: 32px;
}

.item-header h2 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.item-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}

.tag {
  padding: 4px 12px;
  background: #f0f0f0;
  border-radius: 16px;
  font-size: 13px;
  color: #666;
}

.collections-section {
  margin-bottom: 24px;
}

.collections-section h3 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #666;
}

.collections-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.collection-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #f8f8f8;
  border: 2px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
  font-size: 14px;
}

.collection-item:hover {
  background: #f0f0f0;
  border-color: #4a90e2;
}

.collection-item.current {
  background: #e3f2fd;
  border-color: #4a90e2;
}

.collection-name {
  font-weight: 500;
  color: #333;
}

.current-badge {
  padding: 2px 8px;
  background: #4a90e2;
  color: white;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}

.nav-icon {
  color: #999;
  font-size: 18px;
}

.actions-section {
  display: flex;
  gap: 12px;
}

.action-btn {
  flex: 1;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-decoration: none;
}

.external-link {
  background: #4a90e2;
  color: white;
}

.external-link:hover {
  background: #357abd;
}

.view-details {
  background: #5cb85c;
  color: white;
}

.view-details:hover {
  background: #4cae4c;
}

.icon {
  font-size: 18px;
}

/* Transitions */
.overlay-fade-enter-active,
.overlay-fade-leave-active {
  transition: opacity 0.3s ease;
}

.overlay-fade-enter-from,
.overlay-fade-leave-to {
  opacity: 0;
}

.overlay-fade-enter-active .overlay-content {
  animation: scale-in 0.3s ease;
}

@keyframes scale-in {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
