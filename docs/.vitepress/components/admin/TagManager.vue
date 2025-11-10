<template>
  <div class="tag-manager">
    <div class="header">
      <h1>Tag Manager</h1>
      <p class="subtitle">Manage all tags across your content</p>
    </div>

    <!-- Action Bar -->
    <div class="action-bar">
      <div class="search-box">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search tags..."
          class="search-input"
        />
        <span class="search-icon">
          <component :is="actionIcons.search" :size="18" />
        </span>
      </div>

      <div class="action-buttons">
        <button @click="showUntaggedItems" class="btn btn-secondary">
          Find Untagged Items
        </button>
        <button
          @click="mergeTags"
          :disabled="selectedTags.length < 2"
          class="btn btn-primary"
        >
          Merge Selected ({{ selectedTags.length }})
        </button>
      </div>
    </div>

    <!-- Sort Controls -->
    <div class="sort-controls">
      <label>
        <input
          type="radio"
          v-model="sortBy"
          value="count"
          @change="sortTags"
        />
        Sort by Usage
      </label>
      <label>
        <input
          type="radio"
          v-model="sortBy"
          value="name"
          @change="sortTags"
        />
        Sort by Name
      </label>
      <span class="tag-count">{{ filteredTags.length }} tags</span>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading tags...</p>
    </div>

    <!-- Tags List -->
    <div v-else-if="filteredTags.length > 0" class="tags-list">
      <div
        v-for="tagInfo in filteredTags"
        :key="tagInfo.name"
        class="tag-row"
        :class="{ selected: selectedTags.includes(tagInfo.name) }"
        @click="toggleTagSelection(tagInfo.name)"
      >
        <div class="tag-checkbox">
          <input
            type="checkbox"
            :checked="selectedTags.includes(tagInfo.name)"
            @click.stop="toggleTagSelection(tagInfo.name)"
          />
        </div>

        <div class="tag-info">
          <span class="tag-name">#{{ tagInfo.name }}</span>
          <span class="tag-count">{{ tagInfo.count }} item{{ tagInfo.count === 1 ? '' : 's' }}</span>
        </div>

        <div class="tag-actions">
          <button
            @click.stop="viewItemsWithTag(tagInfo.name)"
            class="btn-icon"
            title="View items with this tag"
          >
            <component :is="statusIcons.visible" :size="18" />
          </button>
          <button
            @click.stop="renameTag(tagInfo.name)"
            class="btn-icon"
            title="Rename tag"
          >
            <component :is="actionIcons.edit" :size="18" />
          </button>
          <button
            @click.stop="deleteTag(tagInfo.name, tagInfo.count)"
            class="btn-icon btn-danger"
            title="Delete tag"
            :disabled="tagInfo.count > 0"
          >
            <component :is="actionIcons.delete" :size="18" />
          </button>
        </div>

        <!-- Similar tags warning -->
        <div v-if="tagInfo.similar && tagInfo.similar.length > 0" class="similar-warning">
          Similar to: {{ tagInfo.similar.join(', ') }}
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <p v-if="searchQuery">No tags match "{{ searchQuery }}"</p>
      <p v-else>No tags found</p>
    </div>

    <!-- Untagged Items Modal -->
    <UntaggedItemsModal
      v-if="showUntaggedModal"
      :visible="showUntaggedModal"
      @close="showUntaggedModal = false"
      @refresh="loadTags"
    />

    <!-- Merge Tags Modal -->
    <MergeTagsModal
      v-if="showMergeModal"
      :visible="showMergeModal"
      :tags="selectedTags"
      @close="closeMergeModal"
      @merge="handleMerge"
    />

    <!-- Rename Tag Modal -->
    <RenameTagModal
      v-if="showRenameModal"
      :visible="showRenameModal"
      :tag="tagToRename"
      @close="closeRenameModal"
      @rename="handleRename"
    />

    <!-- Toast Notifications -->
    <ToastContainer />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import UntaggedItemsModal from './UntaggedItemsModal.vue'
import MergeTagsModal from './MergeTagsModal.vue'
import RenameTagModal from './RenameTagModal.vue'
import ToastContainer from '../ToastContainer.vue'
import { useToast } from '../../composables/useToast.js'
import { findSimilarTags } from '../../utils/tagUtils.js'
import { actionIcons, statusIcons } from '../../utils/iconRegistry.js'

const { success, error, info } = useToast()

// State
const tags = ref([])
const loading = ref(true)
const searchQuery = ref('')
const sortBy = ref('count') // 'count' or 'name'
const selectedTags = ref([])

// Modals
const showUntaggedModal = ref(false)
const showMergeModal = ref(false)
const showRenameModal = ref(false)
const tagToRename = ref('')

// API helper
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

// Load tags
async function loadTags() {
  loading.value = true
  try {
    const result = await fetchJSON('/api/tags/stats')
    if (result.success) {
      // Add similar tag detection
      tags.value = result.tags.map(tag => ({
        ...tag,
        similar: findSimilarTags(tag.name, result.tags.map(t => t.name))
          .filter(s => s !== tag.name)
          .slice(0, 3) // Show max 3 similar tags
      }))
      sortTags()
    }
  } catch (err) {
    console.error('Error loading tags:', err)
    error('Failed to load tags')
  } finally {
    loading.value = false
  }
}

// Sort tags
function sortTags() {
  if (sortBy.value === 'count') {
    tags.value.sort((a, b) => b.count - a.count)
  } else {
    tags.value.sort((a, b) => a.name.localeCompare(b.name))
  }
}

// Filtered tags based on search
const filteredTags = computed(() => {
  if (!searchQuery.value) return tags.value

  const query = searchQuery.value.toLowerCase()
  return tags.value.filter(tag =>
    tag.name.toLowerCase().includes(query)
  )
})

// Toggle tag selection
function toggleTagSelection(tagName) {
  const index = selectedTags.value.indexOf(tagName)
  if (index > -1) {
    selectedTags.value.splice(index, 1)
  } else {
    selectedTags.value.push(tagName)
  }
}

// View items with tag
function viewItemsWithTag(tagName) {
  // Navigate to items page with tag filter
  window.location.href = `/items?tag=${encodeURIComponent(tagName)}`
}

// Show untagged items
function showUntaggedItems() {
  showUntaggedModal.value = true
}

// Merge tags
function mergeTags() {
  if (selectedTags.value.length < 2) {
    info('Select at least 2 tags to merge')
    return
  }
  showMergeModal.value = true
}

function closeMergeModal() {
  showMergeModal.value = false
}

async function handleMerge(targetTag) {
  try {
    const result = await postJSON('/api/tags/merge', {
      sourceTags: selectedTags.value.filter(t => t !== targetTag),
      targetTag
    })

    if (result.success) {
      success(`Merged ${result.itemsUpdated} items into #${targetTag}`)
      selectedTags.value = []
      await loadTags()
      closeMergeModal()
    } else {
      error(result.error || 'Failed to merge tags')
    }
  } catch (err) {
    console.error('Error merging tags:', err)
    error('Failed to merge tags')
  }
}

// Rename tag
function renameTag(tagName) {
  tagToRename.value = tagName
  showRenameModal.value = true
}

function closeRenameModal() {
  showRenameModal.value = false
  tagToRename.value = ''
}

async function handleRename(oldName, newName) {
  try {
    const result = await postJSON('/api/tags/rename', {
      oldName,
      newName
    })

    if (result.success) {
      success(`Renamed #${oldName} to #${newName} (${result.itemsUpdated} items)`)
      await loadTags()
      closeRenameModal()
    } else {
      error(result.error || 'Failed to rename tag')
    }
  } catch (err) {
    console.error('Error renaming tag:', err)
    error('Failed to rename tag')
  }
}

// Delete tag
async function deleteTag(tagName, count) {
  if (count > 0) {
    error('Cannot delete tag in use. Remove it from all items first.')
    return
  }

  if (!confirm(`Delete tag #${tagName}?`)) {
    return
  }

  try {
    // Since tag has 0 usage, just reload - it won't appear
    success(`Tag #${tagName} removed`)
    await loadTags()
  } catch (err) {
    console.error('Error deleting tag:', err)
    error('Failed to delete tag')
  }
}

// Lifecycle
onMounted(() => {
  loadTags()
})
</script>

<style scoped>
.tag-manager {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.header {
  margin-bottom: 32px;
}

.header h1 {
  margin: 0 0 8px 0;
  font-size: 32px;
  color: #333;
}

.subtitle {
  margin: 0;
  color: #666;
  font-size: 16px;
}

.action-bar {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.search-box {
  position: relative;
  flex: 1;
  min-width: 250px;
}

.search-input {
  width: 100%;
  padding: 10px 40px 10px 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #4a90e2;
}

.search-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn:disabled {
  opacity: 0.4;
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

.sort-controls {
  display: flex;
  gap: 24px;
  align-items: center;
  margin-bottom: 16px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
}

.sort-controls label {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 14px;
  color: #555;
}

.tag-count {
  margin-left: auto;
  font-size: 13px;
  color: #999;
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

.tags-list {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.tag-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-bottom: 1px solid #e0e0e0;
  transition: background 0.2s;
  cursor: pointer;
}

.tag-row:last-child {
  border-bottom: none;
}

.tag-row:hover {
  background: #f8f9fa;
}

.tag-row.selected {
  background: #e3f2fd;
}

.tag-checkbox {
  flex-shrink: 0;
}

.tag-checkbox input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.tag-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tag-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.tag-count {
  font-size: 13px;
  color: #999;
}

.tag-actions {
  display: flex;
  gap: 8px;
}

.btn-icon {
  background: none;
  border: none;
  padding: 6px;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
}

.btn-icon:hover:not(:disabled) {
  background: rgba(0, 0, 0, 0.05);
}

.btn-icon:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.btn-icon.btn-danger:hover:not(:disabled) {
  background: rgba(231, 76, 60, 0.1);
}

.similar-warning {
  width: 100%;
  margin-top: 8px;
  padding: 8px 12px;
  background: #fff9e6;
  border-left: 3px solid #f57c00;
  font-size: 13px;
  color: #f57c00;
  border-radius: 4px;
}

.empty-state {
  text-align: center;
  padding: 48px;
  color: #999;
}

/* Responsive */
@media (max-width: 768px) {
  .action-bar {
    flex-direction: column;
  }

  .search-box {
    min-width: 100%;
  }

  .tag-row {
    flex-wrap: wrap;
  }

  .tag-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
