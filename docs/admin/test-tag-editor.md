---
title: Tag Editor Test
description: Test page for tag editing functionality (Spec 015)
---

<script setup>
import { ref, onMounted } from 'vue'
import { isDevMode } from '../.vitepress/composables/useDevMode.js'
import { useToast } from '../.vitepress/composables/useToast.js'
import TagListInput from '../.vitepress/components/TagListInput.vue'
import ToastContainer from '../.vitepress/components/ToastContainer.vue'

const devMode = isDevMode()
const { success, error } = useToast()

// State
const items = ref([])
const selectedItem = ref(null)
const availableTags = ref([])
const loading = ref(true)

// Fetch items and tags on mount
onMounted(async () => {
  await loadData()
})

async function loadData() {
  try {
    loading.value = true

    // Fetch all items
    const itemsRes = await fetch('/api/items')
    const itemsData = await itemsRes.json()
    if (itemsData.success) {
      items.value = itemsData.items.slice(0, 20) // Show first 20
    }

    // Fetch available tags
    const tagsRes = await fetch('/api/tags/stats')
    const tagsData = await tagsRes.json()
    if (tagsData.success) {
      availableTags.value = tagsData.tags.map(t => t.name)
    }

    loading.value = false
  } catch (err) {
    error('Failed to load data: ' + err.message)
    loading.value = false
  }
}

function selectItem(item) {
  selectedItem.value = {
    ...item,
    currentTags: [...(item.data.tags || [])]
  }
}

async function saveTags() {
  if (!selectedItem.value) return

  try {
    // Calculate changes
    const originalTags = new Set(selectedItem.value.data.tags || [])
    const newTags = new Set(selectedItem.value.currentTags)

    const add = [...newTags].filter(tag => !originalTags.has(tag))
    const remove = [...originalTags].filter(tag => !newTags.has(tag))

    // Send update
    const res = await fetch(`/api/items/${selectedItem.value.id}/tags`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ add, remove })
    })

    const data = await res.json()

    if (data.success) {
      success(`Tags updated! Added: ${add.length}, Removed: ${remove.length}`)

      // Update local data
      const item = items.value.find(i => i.id === selectedItem.value.id)
      if (item) {
        item.data.tags = data.tags
      }

      selectedItem.value = null

      // Refresh available tags
      await loadData()
    } else {
      error('Failed to update tags: ' + data.error)
    }
  } catch (err) {
    error('Failed to save tags: ' + err.message)
  }
}

function cancel() {
  selectedItem.value = null
}
</script>

# Tag Editor Test

<div v-if="!devMode" class="warning">
  <p>⚠️ This page is only available in development mode.</p>
  <p>Run <code>npm run dev</code> to access this feature.</p>
</div>

<div v-if="devMode">

## Select an Item to Edit Tags

<div v-if="loading" class="loading">Loading items...</div>

<div v-else-if="!selectedItem" class="item-list">
  <div
    v-for="item in items"
    :key="item.id"
    class="item-card"
    @click="selectItem(item)"
  >
    <div class="item-header">
      <h3>{{ item.title }}</h3>
      <span class="item-type">{{ item.type }}</span>
    </div>
    <div class="item-tags">
      <span
        v-for="tag in item.data.tags || []"
        :key="tag"
        class="tag"
      >#{{ tag }}</span>
    </div>
  </div>
</div>

<div v-else class="editor">
  <h2>Edit Tags: {{ selectedItem.title }}</h2>

  <div class="editor-content">
    <label class="label">Tags</label>
    <TagListInput
      v-model="selectedItem.currentTags"
      :available-tags="availableTags"
      placeholder="Add tags..."
    />

    <div class="button-group">
      <button @click="saveTags" class="btn-primary">Save Tags</button>
      <button @click="cancel" class="btn-secondary">Cancel</button>
    </div>
  </div>
</div>

<ToastContainer />

</div>

<style scoped>
.warning {
  background: #fef3c7;
  border-left: 4px solid #f59e0b;
  padding: 16px;
  margin: 24px 0;
  border-radius: 4px;
}

.warning code {
  background: #fbbf24;
  padding: 2px 6px;
  border-radius: 3px;
}

.loading {
  text-align: center;
  padding: 40px;
  color: var(--vp-c-text-2);
}

.item-list {
  display: grid;
  gap: 16px;
  margin-top: 24px;
}

.item-card {
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.item-card:hover {
  border-color: var(--vp-c-brand);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.item-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.item-type {
  padding: 4px 8px;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
  font-size: 12px;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.item-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  padding: 2px 8px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-dark);
  border-radius: 4px;
  font-size: 13px;
}

.editor {
  max-width: 800px;
  margin: 24px auto;
}

.editor h2 {
  margin-bottom: 24px;
}

.editor-content {
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 24px;
}

.label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.button-group {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.btn-primary,
.btn-secondary {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: var(--vp-c-brand);
  color: white;
}

.btn-primary:hover {
  background: var(--vp-c-brand-dark);
}

.btn-secondary {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}

.btn-secondary:hover {
  background: var(--vp-c-divider);
}
</style>
