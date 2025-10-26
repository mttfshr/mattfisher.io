<!-- Enhanced PinOrganizer with PrimeVue DataTable integration -->
<template>
  <div class="pin-organizer">
    <div class="organizer-header">
      <h2 class="organizer-title">
        <Icon name="Pin" />
        Pin Organizer
      </h2>
      <div class="organizer-stats">
        {{ totalPins }} pins across {{ fileCount }} files
      </div>
    </div>
    
    <div class="organizer-controls">
      <div class="view-controls">
        <button 
          v-for="view in viewModes" 
          :key="view.id"
          :class="['view-btn', { active: currentView === view.id }]"
          @click="currentView = view.id"
        >
          <Icon :name="view.icon" />
          {{ view.label }}
          <span v-if="view.count" class="view-count">{{ view.count }}</span>
        </button>
      </div>
      
      <!-- Global filter for DataTable view -->
      <div v-if="currentView === 'datatable'" class="datatable-controls">
        <PrimeIconField iconPosition="left">
          <PrimeInputIcon class="pi pi-search" />
          <PrimeInputText 
            v-model="globalFilter"
            placeholder="Search pins..."
            class="search-input"
          />
        </PrimeIconField>
        
        <PrimeMultiSelect 
          v-model="selectedFileTypes"
          :options="fileTypeOptions"
          placeholder="Filter by file type"
          class="file-type-filter"
          display="chip"
        />
        
        <PrimeMultiSelect 
          v-model="selectedCollections"
          :options="availableCollections"
          placeholder="Filter by collections"
          class="collections-filter"
          display="chip"
        />
      </div>
    </div>

    <!-- DataTable View - NEW: High-performance pin management -->
    <div v-if="currentView === 'datatable'" class="datatable-view">
      <PrimeDataTable 
        v-model:selection="selectedPins"
        :value="filteredPins"
        :lazy="false"
        paginator
        :rows="50"
        :rowsPerPageOptions="[25, 50, 100, 200]"
        :totalRecords="filteredPins.length"
        :globalFilterFields="['title', 'url', 'description', 'tags', 'collections']"
        :globalFilter="globalFilter"
        dataKey="url"
        selectionMode="multiple"
        :metaKeySelection="false"
        scrollable
        scrollHeight="600px"
        :virtualScrollerOptions="{ itemSize: 72 }"
        class="pins-datatable"
        :loading="loading"
        showGridlines
        stripedRows
        responsiveLayout="stack"
        breakpoint="768px"
      >
        <!-- Header with bulk actions -->
        <template #header>
          <div class="datatable-header">
            <div class="header-left">
              <h3>Pin Management</h3>
              <span class="record-count">{{ filteredPins.length }} pins</span>
              <span v-if="selectedPins.length > 0" class="selection-count">
                {{ selectedPins.length }} selected
              </span>
            </div>
            <div class="header-actions">
              <!-- Bulk Tag Operations -->
              <PrimeButton 
                icon="pi pi-plus"
                label="Add Tags"
                @click="showAddTagsDialog = true"
                severity="success"
                size="small"
                :disabled="selectedPins.length === 0"
              />
              <PrimeButton 
                icon="pi pi-minus"
                label="Remove Tags"
                @click="showRemoveTagsDialog = true"
                severity="warning"
                size="small"
                :disabled="selectedPins.length === 0"
              />
              
              <!-- Existing buttons -->
              <PrimeButton 
                icon="pi pi-refresh" 
                label="Refresh" 
                @click="refreshData"
                severity="secondary"
                size="small"
              />
              <PrimeButton 
                icon="pi pi-download" 
                label="Export" 
                @click="exportPins"
                severity="secondary"
                size="small"
                :disabled="!selectedPins.length"
              />
              <PrimeButton 
                icon="pi pi-trash" 
                label="Delete Selected" 
                @click="deleteSelected"
                severity="danger"
                size="small"
                :disabled="!selectedPins.length"
              />
            </div>
          </div>
        </template>

        <!-- Selection column -->
        <PrimeColumn selectionMode="multiple" headerStyle="width: 3rem" />
        
        <!-- Thumbnail column -->
        <PrimeColumn header="Preview" headerStyle="width: 80px" bodyStyle="text-align: center">
          <template #body="slotProps">
            <div class="pin-thumbnail-cell">
              <img 
                v-if="slotProps.data.imageUrl" 
                :src="slotProps.data.imageUrl" 
                :alt="slotProps.data.title || 'Pin thumbnail'"
                class="pin-thumbnail-small"
                @error="handleImageError"
              />
              <div v-else class="pin-thumbnail-placeholder-small">
                <Icon name="Link" :size="16" />
              </div>
            </div>
          </template>
        </PrimeColumn>
        
        <!-- Title/URL column -->
        <PrimeColumn field="title" header="Title/URL" sortable class="title-column">
          <template #body="slotProps">
            <div class="pin-title-cell">
              <div class="pin-title">
                {{ slotProps.data.title || getUrlDomain(slotProps.data.url) }}
              </div>
              <div class="pin-url">{{ slotProps.data.url }}</div>
            </div>
          </template>
        </PrimeColumn>
        
        <!-- File source column -->
        <PrimeColumn field="sourceFile" header="Source" sortable headerStyle="width: 120px">
          <template #body="slotProps">
            <span class="pin-source">{{ getFileSource(slotProps.data.sourceFile) }}</span>
          </template>
        </PrimeColumn>
        
        <!-- Type column -->
        <PrimeColumn field="contentType" header="Type" sortable headerStyle="width: 100px">
          <template #body="slotProps">
            <span class="pin-type">{{ slotProps.data.contentType || 'general' }}</span>
          </template>
        </PrimeColumn>
        
        <!-- Collections column -->
        <PrimeColumn header="Collections" headerStyle="width: 200px">
          <template #body="slotProps">
            <div class="pin-collections-cell">
              <span 
                v-for="collection in slotProps.data.collections" 
                :key="collection"
                class="collection-badge"
              >
                {{ collection }}
              </span>
              <PrimeButton 
                icon="pi pi-plus" 
                @click="editPinCollections(slotProps.data)"
                text
                rounded
                size="small"
                class="add-collection-btn"
              />
            </div>
          </template>
        </PrimeColumn>
        
        <!-- Actions column -->
        <PrimeColumn header="Actions" headerStyle="width: 120px">
          <template #body="slotProps">
            <div class="pin-actions">
              <PrimeButton 
                icon="pi pi-external-link" 
                @click="openPin(slotProps.data.url)"
                text
                rounded
                size="small"
                severity="secondary"
                title="Open URL"
              />
              <PrimeButton 
                icon="pi pi-pencil" 
                @click="editPin(slotProps.data)"
                text
                rounded
                size="small"
                severity="secondary"
                title="Edit pin"
              />
              <PrimeButton 
                icon="pi pi-trash" 
                @click="deletePin(slotProps.data)"
                text
                rounded
                size="small"
                severity="danger"
                title="Delete pin"
              />
            </div>
          </template>
        </PrimeColumn>
        
        <!-- Empty state -->
        <template #empty>
          <div class="empty-state">
            <Icon name="Pin" :size="48" />
            <h3>No pins found</h3>
            <p>Try adjusting your search or filter criteria.</p>
          </div>
        </template>
        
        <!-- Loading template -->
        <template #loading>
          <div class="loading-state">
            <Icon name="Loader2" :size="32" class="loading-spinner" />
            <p>Loading pins...</p>
          </div>
        </template>
      </PrimeDataTable>
    </div>

    <!-- Existing Collections View (preserved) -->
    <div v-else-if="currentView === 'collections'" class="collections-view">
      <!-- Your existing collections drag-and-drop interface -->
      <div class="info-banner">
        <Icon name="Info" />
        <span>Drag and drop functionality coming soon! Use DataTable view for advanced pin management.</span>
      </div>
    </div>

    <!-- Existing List View (preserved) -->
    <div v-else-if="currentView === 'list'" class="list-view">
      <!-- Your existing list interface -->
      <div class="info-banner">
        <Icon name="Info" />
        <span>Enhanced list view coming soon! Use DataTable view for full functionality.</span>
      </div>
    </div>

    <!-- Save Controls (shows when changes detected) -->
    <div v-if="hasChanges" class="save-controls">
      <div class="save-status">
        <Icon name="AlertCircle" />
        <span>{{ changesCount }} unsaved changes</span>
      </div>
      <div class="save-actions">
        <PrimeButton 
          label="Discard" 
          @click="discardChanges"
          severity="secondary"
          size="small"
        />
        <PrimeButton 
          label="Save Changes" 
          @click="saveChanges"
          size="small"
          :loading="saving"
        />
      </div>
    </div>

    <!-- Add Tags Dialog -->
    <PrimeDialog 
      v-model:visible="showAddTagsDialog"
      header="Add Tags"
      :modal="true"
      :style="{ width: '500px' }"
    >
      <div class="tag-dialog-content">
        <p class="dialog-description">
          Add tags to <strong>{{ selectedPins.length }}</strong> selected pins
        </p>
        
        <label for="tags-to-add" class="form-label">Tags to add:</label>
        <PrimeChips 
          id="tags-to-add"
          v-model="tagsToAdd"
          placeholder="Type tag and press Enter"
          separator=","
          class="tag-chips-input"
        />
        
        <small class="form-hint">
          Press Enter or comma to add each tag. Tags can only contain letters, numbers, underscores, and colons.
        </small>
      </div>
      
      <template #footer>
        <PrimeButton 
          label="Cancel" 
          @click="showAddTagsDialog = false"
          severity="secondary"
          text
        />
        <PrimeButton 
          label="Add Tags" 
          @click="addTagsToPins"
          :disabled="tagsToAdd.length === 0"
          :loading="tagOperationInProgress"
        />
      </template>
    </PrimeDialog>

    <!-- Remove Tags Dialog -->
    <PrimeDialog 
      v-model:visible="showRemoveTagsDialog"
      header="Remove Tags"
      :modal="true"
      :style="{ width: '500px' }"
    >
      <div class="tag-dialog-content">
        <p class="dialog-description">
          Remove tags from <strong>{{ selectedPins.length }}</strong> selected pins
        </p>
        
        <label for="tags-to-remove" class="form-label">Tags to remove:</label>
        <PrimeChips 
          id="tags-to-remove"
          v-model="tagsToRemove"
          placeholder="Type tag and press Enter"
          separator=","
          class="tag-chips-input"
        />
        
        <small class="form-hint">
          Press Enter or comma to add each tag to remove. Only tags that exist on the selected pins will be removed.
        </small>
      </div>
      
      <template #footer>
        <PrimeButton 
          label="Cancel" 
          @click="showRemoveTagsDialog = false"
          severity="secondary"
          text
        />
        <PrimeButton 
          label="Remove Tags" 
          @click="removeTagsFromPins"
          severity="warning"
          :disabled="tagsToRemove.length === 0"
          :loading="tagOperationInProgress"
        />
      </template>
    </PrimeDialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import Icon from '../common/Icon.vue'

// Props
const props = defineProps({
  pins: {
    type: Array,
    default: () => []
  },
  collections: {
    type: Array,
    default: () => []
  }
})

// Emits
const emit = defineEmits(['update-pins'])

// State
const currentView = ref('datatable') // Default to new DataTable view
const globalFilter = ref('')
const selectedPins = ref([])
const selectedFileTypes = ref([])
const selectedCollections = ref([])
const loading = ref(false)
const saving = ref(false)
const hasChanges = ref(false)
const changesCount = ref(0)

// Tag operation dialogs
const showAddTagsDialog = ref(false)
const showRemoveTagsDialog = ref(false)
const tagsToAdd = ref([])
const tagsToRemove = ref([])
const tagOperationInProgress = ref(false)

// View modes with DataTable as primary option
const viewModes = computed(() => [
  {
    id: 'datatable',
    label: 'DataTable',
    icon: 'Table',
    count: filteredPins.value.length
  },
  {
    id: 'collections',
    label: 'Collections',
    icon: 'FolderOpen',
    count: availableCollections.value.length
  },
  {
    id: 'list',
    label: 'List',
    icon: 'List',
    count: props.pins.length
  }
])

// Computed data for DataTable
const totalPins = computed(() => props.pins.length)
const fileCount = computed(() => {
  const sources = new Set(props.pins.map(pin => pin.source))
  return sources.size
})

// Available collections for filtering
const availableCollections = computed(() => {
  const collections = new Set()
  props.pins.forEach(pin => {
    if (pin.collections && Array.isArray(pin.collections)) {
      pin.collections.forEach(collection => collections.add(collection))
    }
  })
  return Array.from(collections).sort()
})

// File type options for filtering
const fileTypeOptions = computed(() => {
  const types = new Set()
  props.pins.forEach(pin => {
    if (pin.sourceFile) {
      // Extract file type from sourceFile (e.g., "spotify.md" -> "spotify")
      const type = pin.sourceFile.replace('.md', '')
      types.add(type)
    }
  })
  return Array.from(types).sort()
})

// Filtered pins for DataTable
const filteredPins = computed(() => {
  let filtered = [...props.pins]
  
  // Filter by file types
  if (selectedFileTypes.value.length > 0) {
    filtered = filtered.filter(pin => {
      const fileType = pin.sourceFile?.replace('.md', '')
      return selectedFileTypes.value.includes(fileType)
    })
  }
  
  // Filter by collections
  if (selectedCollections.value.length > 0) {
    filtered = filtered.filter(pin => {
      if (!pin.collections || !Array.isArray(pin.collections)) return false
      return selectedCollections.value.some(collection => 
        pin.collections.includes(collection)
      )
    })
  }
  
  return filtered
})

// Utility functions
const getUrlDomain = (url) => {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

const getFileSource = (source) => {
  return source?.replace('.md', '') || 'unknown'
}

const handleImageError = (event) => {
  // Hide broken images gracefully
  event.target.style.display = 'none'
}

// DataTable actions
const refreshData = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 1000)
}

const exportPins = () => {
  const dataToExport = selectedPins.value.length > 0 ? selectedPins.value : filteredPins.value
  const jsonData = JSON.stringify(dataToExport, null, 2)
  
  const blob = new Blob([jsonData], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `pins-export-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

const deleteSelected = () => {
  if (selectedPins.value.length === 0) return
  
  if (confirm(`Delete ${selectedPins.value.length} selected pins?`)) {
    // Remove selected pins from the data
    const updatedPins = props.pins.filter(pin => 
      !selectedPins.value.some(selected => selected.url === pin.url)
    )
    
    emit('update-pins', updatedPins)
    selectedPins.value = []
    hasChanges.value = true
    changesCount.value = selectedPins.value.length
  }
}

// Tag operations
const addTagsToPins = async () => {
  if (tagsToAdd.value.length === 0 || selectedPins.value.length === 0) return
  
  tagOperationInProgress.value = true
  
  try {
    const urls = selectedPins.value.map(pin => pin.url)
    const tags = tagsToAdd.value
    
    const response = await fetch('/api/admin/tags/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ urls, tags })
    })
    
    const result = await response.json()
    
    if (response.ok && result.success) {
      // Success! Show toast notification
      console.log('✅ Tags added successfully:', result)
      
      // Close dialog and reset
      showAddTagsDialog.value = false
      tagsToAdd.value = []
      
      // Trigger reload to show updated data
      setTimeout(() => refreshData(), 500)
      
      alert(`✅ Successfully added ${tags.length} tags to ${selectedPins.value.length} pins`)
    } else {
      alert(`❌ Error: ${result.error}`)
    }
  } catch (error) {
    console.error('Error adding tags:', error)
    alert(`❌ Failed to add tags: ${error.message}`)
  } finally {
    tagOperationInProgress.value = false
  }
}

const removeTagsFromPins = async () => {
  if (tagsToRemove.value.length === 0 || selectedPins.value.length === 0) return
  
  tagOperationInProgress.value = true
  
  try {
    const urls = selectedPins.value.map(pin => pin.url)
    const tags = tagsToRemove.value
    
    const response = await fetch('/api/admin/tags/remove', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ urls, tags })
    })
    
    const result = await response.json()
    
    if (response.ok && result.success) {
      // Success! Show toast notification
      console.log('✅ Tags removed successfully:', result)
      
      // Close dialog and reset
      showRemoveTagsDialog.value = false
      tagsToRemove.value = []
      
      // Trigger reload to show updated data
      setTimeout(() => refreshData(), 500)
      
      alert(`✅ Successfully removed ${tags.length} tags from ${selectedPins.value.length} pins`)
    } else {
      alert(`❌ Error: ${result.error}`)
    }
  } catch (error) {
    console.error('Error removing tags:', error)
    alert(`❌ Failed to remove tags: ${error.message}`)
  } finally {
    tagOperationInProgress.value = false
  }
}

const openPin = (url) => {
  window.open(url, '_blank')
}

const editPin = (pin) => {
  console.log('Edit pin:', pin)
  // TODO: Implement pin editing modal
}

const deletePin = (pin) => {
  if (confirm(`Delete pin: ${pin.title || pin.url}?`)) {
    const updatedPins = props.pins.filter(p => p.url !== pin.url)
    emit('update-pins', updatedPins)
    hasChanges.value = true
    changesCount.value++
  }
}

const editPinCollections = (pin) => {
  console.log('Edit collections for pin:', pin)
  // TODO: Implement collection editing modal
}

// Save/discard changes
const saveChanges = async () => {
  saving.value = true
  try {
    // Simulate save operation
    await new Promise(resolve => setTimeout(resolve, 1500))
    hasChanges.value = false
    changesCount.value = 0
  } finally {
    saving.value = false
  }
}

const discardChanges = () => {
  if (confirm('Discard all unsaved changes?')) {
    hasChanges.value = false
    changesCount.value = 0
    selectedPins.value = []
    // Reset to original data
    emit('update-pins', [...props.pins])
  }
}

// Watch for selection changes
watch(selectedPins, (newSelection) => {
  console.log(`Selected ${newSelection.length} pins`)
}, { deep: true })

onMounted(() => {
  console.log(`PinOrganizer mounted with ${totalPins.value} pins`)
})
</script>

<style scoped>
.pin-organizer {
  padding: var(--space-6);
}

.organizer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-6);
}

.organizer-title {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--text-xl);
  font-weight: 400;
  margin: 0;
  color: var(--text-primary);
}

.organizer-stats {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.organizer-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-6);
  gap: var(--space-4);
}

.view-controls {
  display: flex;
  gap: var(--space-2);
}

.view-btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--surface-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: var(--transition-base);
}

.view-btn:hover {
  color: var(--text-primary);
  border-color: var(--vp-c-brand);
}

.view-btn.active {
  background: var(--vp-c-brand);
  color: white;
  border-color: var(--vp-c-brand);
}

.view-count {
  background: rgba(255, 255, 255, 0.2);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-family: var(--font-mono);
  min-width: 20px;
  text-align: center;
}

.datatable-controls {
  display: flex;
  gap: var(--space-3);
  align-items: center;
}

.search-input {
  min-width: 300px;
}

.file-type-filter,
.collections-filter {
  min-width: 200px;
}

/* DataTable customization */
.pins-datatable {
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.datatable-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  background: var(--surface-secondary);
  border-bottom: 1px solid var(--border-primary);
}

.header-left h3 {
  margin: 0;
  font-size: var(--text-lg);
  color: var(--text-primary);
}

.record-count {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-left: var(--space-3);
}

.header-actions {
  display: flex;
  gap: var(--space-2);
}

/* Pin cells styling */
.pin-thumbnail-cell {
  display: flex;
  justify-content: center;
}

.pin-thumbnail-small {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: var(--radius-sm);
}

.pin-thumbnail-placeholder-small {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--surface-secondary);
  border-radius: var(--radius-sm);
  color: var(--text-tertiary);
}

.pin-title-cell {
  min-width: 0; /* Allow text truncation */
}

.pin-title {
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: var(--space-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pin-url {
  font-size: var(--text-xs);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pin-source {
  background: var(--surface-tertiary);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-family: var(--font-mono);
  color: var(--text-secondary);
}

.pin-type {
  text-transform: capitalize;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.pin-collections-cell {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  align-items: center;
}

.collection-badge {
  background: var(--vp-c-brand);
  color: white;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
}

.pin-actions {
  display: flex;
  gap: var(--space-1);
}

/* Empty and loading states */
.empty-state,
.loading-state {
  text-align: center;
  padding: var(--space-16);
  color: var(--text-secondary);
}

.empty-state h3 {
  margin: var(--space-4) 0 var(--space-2);
  color: var(--text-primary);
}

.loading-spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Info banners for placeholder views */
.info-banner {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--surface-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-lg);
  color: var(--text-secondary);
  margin: var(--space-6) 0;
}

/* Save controls */
.save-controls {
  position: fixed;
  bottom: var(--space-6);
  right: var(--space-6);
  background: var(--surface-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  display: flex;
  align-items: center;
  gap: var(--space-4);
  box-shadow: var(--shadow-lg);
  z-index: 1000;
}

.save-status {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.save-actions {
  display: flex;
  gap: var(--space-2);
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .organizer-header {
    padding: var(--space-4);
  }
  
  .organizer-title {
    font-size: var(--text-lg);
  }
  
  .organizer-controls {
    flex-direction: column;
    align-items: stretch;
    padding: var(--space-4);
  }
  
  .datatable-controls {
    flex-direction: column;
    gap: var(--space-3);
  }
  
  .search-input,
  .file-type-filter,
  .collections-filter {
    min-width: auto;
    width: 100%;
  }
  
  .bulk-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .bulk-actions button {
    flex: 1;
    justify-content: center;
  }
  
  .save-controls {
    left: var(--space-4);
    right: var(--space-4);
    flex-direction: column;
    padding: var(--space-3);
  }
  
  .save-actions {
    width: 100%;
  }
  
  .save-actions button {
    flex: 1;
  }
}

/* Touch-friendly improvements */
@media (max-width: 768px) and (pointer: coarse) {
  .bulk-actions button,
  .save-actions button {
    min-height: 44px;
    min-width: 44px;
  }
  
  .search-input,
  .file-type-filter,
  .collections-filter {
    min-height: 44px;
  }
}

/* Tag Dialog Styles */
.tag-dialog-content {
  padding: var(--space-4) 0;
}

.dialog-description {
  margin-bottom: var(--space-4);
  color: var(--text-secondary);
}

.form-label {
  display: block;
  margin-bottom: var(--space-2);
  font-weight: 500;
  color: var(--text-primary);
}

.tag-chips-input {
  width: 100%;
  margin-bottom: var(--space-2);
}

.form-hint {
  display: block;
  color: var(--text-tertiary);
  font-size: var(--text-sm);
  line-height: 1.4;
}

.selection-count {
  margin-left: var(--space-3);
  padding: var(--space-1) var(--space-3);
  background: var(--color-success);
  color: white;
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  font-weight: 500;
}

.header-actions {
  display: flex;
  gap: var(--space-2);
}
</style>
