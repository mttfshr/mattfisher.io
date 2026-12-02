<template>
  <Transition name="fade">
    <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-content" ref="modalRef" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">
        <div class="modal-header">
          <h2 id="modal-title">Untagged Items</h2>
          <button @click="$emit('close')" class="close-button">
            <component :is="actionIcons.close" :size="20" stroke-width="2.5" />
          </button>
        </div>

        <div class="modal-body">
          <div v-if="loading" class="loading">
            <div class="spinner"></div>
            <p>Searching for untagged items...</p>
          </div>

          <div v-else-if="items.length > 0">
            <p class="info-text">
              Found <strong>{{ items.length }}</strong> item{{ items.length === 1 ? '' : 's' }} without tags
            </p>

            <div class="items-list">
              <div
                v-for="item in items"
                :key="item.id"
                class="item-row"
                :class="{ selected: selectedItems.has(item.id) }"
                @click="toggleItem(item.id)"
              >
                <input
                  type="checkbox"
                  :checked="selectedItems.has(item.id)"
                  @click.stop="toggleItem(item.id)"
                />
                <div class="item-info">
                  <component :is="getTypeIcon(item.type)" :size="18" class="item-type-icon" stroke-width="2" />
                  <span class="item-title">{{ item.title }}</span>
                  <span class="public-badge" :class="{ 'is-public': item.public }">
                    <component
                      :is="item.public ? statusIcons.public : statusIcons.private"
                      :size="14"
                      class="status-icon"
                      stroke-width="2"
                    />
                    {{ item.public ? 'Public' : 'Private' }}
                  </span>
                </div>
              </div>
            </div>

            <div v-if="selectedItems.size > 0" class="bulk-actions">
              <p class="selected-count">{{ selectedItems.size }} item{{ selectedItems.size === 1 ? '' : 's' }} selected</p>
              <TagListInput
                v-model="tagsToAdd"
                :available-tags="availableTags"
                placeholder="Add tags to selected items..."
              />
              <button
                @click="applyTags"
                :disabled="tagsToAdd.length === 0 || isApplying"
                class="btn btn-primary"
              >
                {{ isApplying ? 'Adding Tags...' : 'Add Tags' }}
              </button>
            </div>
          </div>

          <div v-else class="empty-state">
            <component :is="feedbackIcons.success" :size="48" class="empty-state-icon" stroke-width="1.5" />
            <p>All items have tags!</p>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="$emit('close')" class="btn btn-secondary">Close</button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { useModalA11y } from '../../composables/useModalA11y.js'
import { ref, watch } from 'vue'
import TagListInput from '../TagListInput.vue'
import { useToast } from '../../composables/useToast.js'
import { getTypeIcon, statusIcons, actionIcons, feedbackIcons } from '../../utils/iconRegistry.js'

const { success, error } = useToast()

const props = defineProps({
  visible: {
    type: Boolean,
    required: true
  }
})

const emit = defineEmits(['close', 'refresh'])

const modalRef = ref(null)
useModalA11y(() => props.visible, modalRef, () => emit('close'))

const items = ref([])
const loading = ref(false)
const selectedItems = ref(new Set())
const tagsToAdd = ref([])
const availableTags = ref([])
const isApplying = ref(false)

async function fetchJSON(url, options = {}) {
  const response = await fetch(url, options)
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
  return await response.json()
}

async function postJSON(url, data) {
  return fetchJSON(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
}

async function loadUntaggedItems() {
  loading.value = true
  try {
    const result = await fetchJSON('/api/items/untagged')
    if (result.success) {
      items.value = result.items
    }

    // Load available tags
    const tagsResult = await fetchJSON('/api/tags/stats')
    if (tagsResult.success) {
      availableTags.value = tagsResult.tags.map(t => t.name)
    }
  } catch (err) {
    console.error('Error loading untagged items:', err)
    error('Failed to load untagged items')
  } finally {
    loading.value = false
  }
}

function toggleItem(itemId) {
  const newSelection = new Set(selectedItems.value)
  if (newSelection.has(itemId)) {
    newSelection.delete(itemId)
  } else {
    newSelection.add(itemId)
  }
  selectedItems.value = newSelection
}


async function applyTags() {
  if (tagsToAdd.value.length === 0 || selectedItems.value.size === 0) return

  isApplying.value = true
  try {
    const result = await postJSON('/api/items/bulk/tags', {
      itemIds: Array.from(selectedItems.value),
      add: tagsToAdd.value,
      remove: []
    })

    if (result.success) {
      success(`Added tags to ${result.updatedCount} item${result.updatedCount === 1 ? '' : 's'}`)

      // Remove tagged items from list
      items.value = items.value.filter(item => !selectedItems.value.has(item.id))

      // Clear selection and tags
      selectedItems.value = new Set()
      tagsToAdd.value = []

      // Notify parent to refresh
      emit('refresh')
    } else {
      error(result.error || 'Failed to add tags')
    }
  } catch (err) {
    console.error('Error applying tags:', err)
    error('Failed to add tags')
  } finally {
    isApplying.value = false
  }
}

watch(() => props.visible, (visible) => {
  if (visible) {
    loadUntaggedItems()
    selectedItems.value = new Set()
    tagsToAdd.value = []
  }
})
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
  max-width: 700px;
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
}

.close-button {
  background: none;
  border: none;
  font-size: 24px;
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

.loading {
  text-align: center;
  padding: 48px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4a90e2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.info-text {
  margin: 0 0 16px 0;
  font-size: 14px;
  color: #666;
}

.items-list {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 24px;
  max-height: 400px;
  overflow-y: auto;
}

.item-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #e0e0e0;
  cursor: pointer;
  transition: background 0.2s;
}

.item-row:last-child {
  border-bottom: none;
}

.item-row:hover {
  background: #f8f9fa;
}

.item-row.selected {
  background: #e3f2fd;
}

.item-row input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.item-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.item-type-icon {
  flex-shrink: 0;
  color: #666;
  display: flex;
  align-items: center;
  justify-content: center;
}

.item-title {
  flex: 1;
  font-size: 14px;
  color: #333;
}

.public-badge {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  background: #f5f5f5;
  color: #666;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 6px;
}

.public-badge.is-public {
  background: #e3f2fd;
  color: #1976d2;
}

.status-icon {
  flex-shrink: 0;
}

.bulk-actions {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid #4a90e2;
}

.selected-count {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.bulk-actions .btn {
  margin-top: 12px;
  width: 100%;
}

.empty-state {
  text-align: center;
  padding: 48px;
  color: #666;
  font-size: 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.empty-state-icon {
  color: #4caf50;
  flex-shrink: 0;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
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

.btn-secondary:hover {
  background: #d0d0d0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
