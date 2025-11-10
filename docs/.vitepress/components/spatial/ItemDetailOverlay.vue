<template>
  <Teleport to="body">
    <Transition name="overlay-fade">
      <div v-if="visible" class="overlay-backdrop" @click="handleBackdropClick">
        <div class="overlay-content" @click.stop>
          <!-- Close button -->
          <button class="close-btn" @click="$emit('close')" title="Close (ESC)">
            <X :size="20" />
          </button>

          <!-- Item Header -->
          <div class="item-header">
            <component :is="TypeIconComponent" class="type-icon" :size="32" />
            <h2>{{ item.title }}</h2>
          </div>

          <!-- Item Tags -->
          <div v-if="itemTags.length > 0" class="item-tags">
            <span v-for="tag in itemTags" :key="tag" class="tag">
              {{ tag }}
            </span>
          </div>

          <!-- Public/Private Toggle (Create Mode Only) -->
          <div v-if="isDevMode" class="public-toggle">
            <label class="toggle-label">
              <input
                type="checkbox"
                :checked="isPublic"
                @change="togglePublic"
                class="toggle-checkbox"
              />
              <span class="toggle-slider"></span>
              <span class="toggle-text">
                <component :is="isPublic ? PublicIconComponent : PrivateIconComponent" :size="16" class="toggle-icon" />
                {{ isPublic ? 'Public' : 'Private' }}
              </span>
            </label>
            <span class="toggle-hint">
              {{ isPublic ? 'Visible on /items page' : 'Only visible in dev mode' }}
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
                <component v-else :is="ArrowRightIconComponent" :size="18" class="nav-icon" />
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
              <component :is="LinkIconComponent" :size="18" class="icon" />
              Visit Source
            </a>

            <!-- For own work: view details -->
            <button
              v-else
              class="action-btn view-details"
              @click="$emit('view-details', item.id)"
            >
              <component :is="ExternalIconComponent" :size="18" class="icon" />
              View Details
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { isDevMode } from '../../composables/useDevMode.js'
import { getTypeIcon, statusIcons, actionIcons, navigationIcons } from '../../utils/iconRegistry.js'
import { X } from 'lucide-vue-next'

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

// Public/private state
const isPublic = ref(Boolean(props.item.public))

// Watch for item changes
watch(() => props.item, (newItem) => {
  isPublic.value = Boolean(newItem.public)
}, { immediate: true })

// Toggle public state
async function togglePublic() {
  const newState = !isPublic.value

  try {
    const response = await fetch(`/api/items/${props.item.id}/public`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ public: newState })
    })

    if (response.ok) {
      isPublic.value = newState
      // Update the item object
      props.item.public = newState
    } else {
      console.error('Failed to toggle public state')
    }
  } catch (error) {
    console.error('Error toggling public state:', error)
  }
}

const TypeIconComponent = computed(() => {
  return getTypeIcon(props.item.type)
})

const PublicIconComponent = computed(() => statusIcons.public)
const PrivateIconComponent = computed(() => statusIcons.private)
const LinkIconComponent = actionIcons.link
const ExternalIconComponent = actionIcons.external
const ArrowRightIconComponent = navigationIcons.forward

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
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4a90e2;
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

/* Public/Private Toggle */
.public-toggle {
  margin-bottom: 24px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #4a90e2;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  user-select: none;
}

.toggle-checkbox {
  display: none;
}

.toggle-slider {
  position: relative;
  width: 48px;
  height: 24px;
  background: #ccc;
  border-radius: 24px;
  transition: background 0.3s;
}

.toggle-slider::before {
  content: '';
  position: absolute;
  width: 20px;
  height: 20px;
  left: 2px;
  top: 2px;
  background: white;
  border-radius: 50%;
  transition: transform 0.3s;
}

.toggle-checkbox:checked + .toggle-slider {
  background: #4a90e2;
}

.toggle-checkbox:checked + .toggle-slider::before {
  transform: translateX(24px);
}

.toggle-text {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.toggle-icon {
  display: flex;
  align-items: center;
  color: #666;
}

.toggle-hint {
  display: block;
  margin-top: 8px;
  font-size: 12px;
  color: #666;
  font-style: italic;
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
  display: flex;
  align-items: center;
  color: #999;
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
  display: flex;
  align-items: center;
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
