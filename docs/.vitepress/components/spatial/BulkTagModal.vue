<template>
  <Transition name="fade">
    <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-content" ref="modalRef" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">
        <div class="modal-header">
          <h2 id="modal-title">{{ mode === 'add' ? 'Add Tags' : 'Remove Tags' }}</h2>
          <button @click="$emit('close')" class="close-button" aria-label="Close">
            <X :size="20" />
          </button>
        </div>

        <div class="modal-body">
          <!-- Selection Summary -->
          <div class="selection-summary">
            <p class="summary-text">
              <strong>{{ selectedItems.size }}</strong> item{{ selectedItems.size === 1 ? '' : 's' }} selected
            </p>
          </div>

          <!-- Common Tags Info -->
          <div v-if="commonTags.length > 0" class="tag-info">
            <h3>Common Tags</h3>
            <p class="info-text">
              All {{ selectedItems.size }} items have these tags:
            </p>
            <div class="tag-list">
              <span
                v-for="tag in commonTags"
                :key="tag"
                class="tag tag-common"
              >#{{ tag }}</span>
            </div>
          </div>

          <!-- Partial Tags Info -->
          <div v-if="partialTags.length > 0" class="tag-info">
            <h3>Partial Tags</h3>
            <p class="info-text">Some items have these tags:</p>
            <div class="tag-list">
              <span
                v-for="tagInfo in partialTags"
                :key="tagInfo.tag"
                class="tag tag-partial"
                :title="`${tagInfo.count} of ${selectedItems.size} items`"
              >
                #{{ tagInfo.tag }} ({{ tagInfo.count }}/{{ selectedItems.size }})
              </span>
            </div>
          </div>

          <!-- Add Tags Mode -->
          <div v-if="mode === 'add'" class="tag-input-section">
            <h3>Add Tags</h3>
            <p class="section-description">
              Tags will be added to all {{ selectedItems.size }} selected items
            </p>
            <TagListInput
              v-model="tagsToAdd"
              :available-tags="availableTags"
              placeholder="Enter tags to add..."
            />
          </div>

          <!-- Remove Tags Mode -->
          <div v-else class="tag-input-section">
            <h3>Remove Tags</h3>
            <p class="section-description">
              Select tags to remove from selected items
            </p>
            <TagListInput
              v-model="tagsToRemove"
              :available-tags="allTagsInSelection"
              placeholder="Enter tags to remove..."
            />
            <p v-if="tagsToRemove.length > 0" class="warning-text">
              Note: Tags will only be removed from items that have them
            </p>
          </div>

          <!-- Preview -->
          <div v-if="showPreview" class="preview-section">
            <h3>Preview</h3>
            <div v-if="mode === 'add' && tagsToAdd.length > 0" class="preview-content">
              <p>
                Will add <strong>{{ tagsToAdd.length }}</strong> tag{{ tagsToAdd.length === 1 ? '' : 's' }}
                to <strong>{{ selectedItems.size }}</strong> item{{ selectedItems.size === 1 ? '' : 's' }}:
              </p>
              <div class="tag-list">
                <span v-for="tag in tagsToAdd" :key="tag" class="tag tag-add">#{{ tag }}</span>
              </div>
            </div>
            <div v-if="mode === 'remove' && tagsToRemove.length > 0" class="preview-content">
              <p>
                Will remove <strong>{{ tagsToRemove.length }}</strong> tag{{ tagsToRemove.length === 1 ? '' : 's' }}
                from selected items:
              </p>
              <div class="tag-list">
                <span v-for="tag in tagsToRemove" :key="tag" class="tag tag-remove">#{{ tag }}</span>
              </div>
            </div>
          </div>

          <!-- Loading State -->
          <div v-if="isLoading" class="loading-section">
            <div class="spinner"></div>
            <p>{{ loadingMessage }}</p>
          </div>
        </div>

        <div class="modal-footer">
          <button
            @click="$emit('close')"
            class="btn btn-secondary"
            :disabled="isLoading"
          >
            Cancel
          </button>
          <button
            @click="handleApply"
            class="btn btn-primary"
            :disabled="isLoading || !canApply"
          >
            {{ isLoading ? 'Applying...' : 'Apply Changes' }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { useModalA11y } from '../../composables/useModalA11y.js'
import { ref, computed, watch } from 'vue'
import { X } from 'lucide-vue-next'
import TagListInput from '../TagListInput.vue'

const props = defineProps({
  visible: {
    type: Boolean,
    required: true
  },
  mode: {
    type: String,
    required: true,
    validator: (value) => ['add', 'remove'].includes(value)
  },
  selectedItems: {
    type: Set,
    required: true
  },
  items: {
    type: Array,
    required: true
  },
  availableTags: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['close', 'apply'])

const modalRef = ref(null)
useModalA11y(() => props.visible, modalRef, () => emit('close'))

// State
const tagsToAdd = ref([])
const tagsToRemove = ref([])
const isLoading = ref(false)
const loadingMessage = ref('')

// Reset state when modal opens
watch(() => props.visible, (visible) => {
  if (visible) {
    tagsToAdd.value = []
    tagsToRemove.value = []
    isLoading.value = false
    loadingMessage.value = ''
  }
})

// Compute common and partial tags from selected items
const commonTags = computed(() => {
  if (props.selectedItems.size === 0) return []

  // Get selected items from items array
  const selectedItemsList = props.items.filter(item =>
    props.selectedItems.has(item.id)
  )

  if (selectedItemsList.length === 0) return []

  // Find tags that exist in ALL selected items
  const tagCounts = {}
  selectedItemsList.forEach(item => {
    const tags = item.data?.tags || []
    tags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1
    })
  })

  return Object.entries(tagCounts)
    .filter(([_, count]) => count === selectedItemsList.length)
    .map(([tag]) => tag)
    .sort()
})

const partialTags = computed(() => {
  if (props.selectedItems.size === 0) return []

  // Get selected items from items array
  const selectedItemsList = props.items.filter(item =>
    props.selectedItems.has(item.id)
  )

  if (selectedItemsList.length === 0) return []

  // Find tags that exist in SOME but not ALL selected items
  const tagCounts = {}
  selectedItemsList.forEach(item => {
    const tags = item.data?.tags || []
    tags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1
    })
  })

  return Object.entries(tagCounts)
    .filter(([_, count]) => count > 0 && count < selectedItemsList.length)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count) // Sort by count descending
})

const allTagsInSelection = computed(() => {
  // All unique tags across selected items (for remove mode autocomplete)
  const tags = new Set()
  props.items
    .filter(item => props.selectedItems.has(item.id))
    .forEach(item => {
      const itemTags = item.data?.tags || []
      itemTags.forEach(tag => tags.add(tag))
    })
  return Array.from(tags).sort()
})

const showPreview = computed(() => {
  return (props.mode === 'add' && tagsToAdd.value.length > 0) ||
         (props.mode === 'remove' && tagsToRemove.value.length > 0)
})

const canApply = computed(() => {
  return (props.mode === 'add' && tagsToAdd.value.length > 0) ||
         (props.mode === 'remove' && tagsToRemove.value.length > 0)
})

async function handleApply() {
  isLoading.value = true
  loadingMessage.value = `${props.mode === 'add' ? 'Adding' : 'Removing'} tags...`

  try {
    await emit('apply', {
      mode: props.mode,
      tags: props.mode === 'add' ? tagsToAdd.value : tagsToRemove.value
    })
  } finally {
    isLoading.value = false
    loadingMessage.value = ''
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.close-button {
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;
}

.close-button:hover {
  background: #f0f0f0;
  color: #333;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.selection-summary {
  background: #f8f9fa;
  border-left: 4px solid #4a90e2;
  padding: 12px 16px;
  border-radius: 4px;
  margin-bottom: 24px;
}

.summary-text {
  margin: 0;
  color: #333;
  font-size: 14px;
}

.tag-info {
  margin-bottom: 24px;
}

.tag-info h3 {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-text {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #666;
}

.tag-input-section {
  margin-bottom: 24px;
}

.tag-input-section h3 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.section-description {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #666;
}

.warning-text {
  margin: 12px 0 0 0;
  font-size: 13px;
  color: #e67e22;
  font-style: italic;
}

.preview-section {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 24px;
}

.preview-section h3 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.preview-content p {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #333;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
}

.tag-common {
  background: #e8f4f8;
  color: #1e88e5;
  border: 1px solid #90caf9;
}

.tag-partial {
  background: #fff9e6;
  color: #f57c00;
  border: 1px solid #ffcc80;
}

.tag-add {
  background: #e8f5e9;
  color: #2e7d32;
  border: 1px solid #81c784;
}

.tag-remove {
  background: #ffebee;
  color: #c62828;
  border: 1px solid #ef9a9a;
}

.loading-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 24px;
  text-align: center;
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

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #e0e0e0;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: #4a90e2;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #357abd;
}

.btn-secondary {
  background: #e0e0e0;
  color: #333;
}

.btn-secondary:hover:not(:disabled) {
  background: #d0d0d0;
}

/* Fade transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
