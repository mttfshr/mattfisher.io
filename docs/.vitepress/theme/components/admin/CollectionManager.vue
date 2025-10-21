<template>
  <div class="collection-manager">
    <div class="manager-header">
      <h2 class="manager-title">
        <Icon name="FolderOpen" />
        Collection Manager
      </h2>
      <div class="manager-stats">
        {{ collections.length }} collections with {{ totalItems }} total items
      </div>
    </div>
    
    <div class="manager-toolbar">
      <PrimeButton 
        icon="pi pi-plus" 
        label="New Collection" 
        @click="createCollection"
        severity="primary"
      />
      <PrimeButton 
        icon="pi pi-refresh" 
        label="Refresh" 
        @click="refreshCollections"
        severity="secondary"
      />
      <PrimeButton 
        v-if="selectedNodes.length > 0"
        icon="pi pi-trash" 
        :label="`Delete Selected (${selectedNodes.length})`" 
        @click="bulkDelete"
        severity="danger"
      />
    </div>

    <!-- PrimeVue Tree Component -->
    <div class="tree-container">
      <PrimeTree
        v-model:selectionKeys="selectedNodes"
        :value="treeNodes"
        selectionMode="checkbox"
        class="collections-tree"
        :loading="loading"
      >
        <template #default="slotProps">
          <div class="tree-node-content">
            <div class="node-info">
              <Icon :name="getCollectionIcon(slotProps.node)" :size="18" />
              <span class="node-label">{{ slotProps.node.label }}</span>
              <PrimeBadge 
                :value="slotProps.node.data.count" 
                :severity="getBadgeSeverity(slotProps.node.data.count)"
              />
            </div>
            <div class="node-actions">
              <PrimeButton 
                icon="pi pi-eye" 
                @click.stop="viewCollection(slotProps.node)"
                text
                rounded
                size="small"
                severity="secondary"
                title="View collection"
              />
              <PrimeButton 
                icon="pi pi-pencil" 
                @click.stop="editCollection(slotProps.node)"
                text
                rounded
                size="small"
                severity="info"
                title="Edit collection"
              />
              <PrimeButton 
                icon="pi pi-trash" 
                @click.stop="deleteCollection(slotProps.node)"
                text
                rounded
                size="small"
                severity="danger"
                title="Delete collection"
              />
            </div>
          </div>
        </template>
      </PrimeTree>
    </div>

    <!-- Collection Details Panel -->
    <div v-if="selectedCollection" class="details-panel">
      <div class="details-header">
        <h3>{{ selectedCollection.label }}</h3>
        <PrimeButton 
          icon="pi pi-times" 
          @click="selectedCollection = null"
          text
          rounded
          size="small"
        />
      </div>
      <div class="details-content">
        <div class="detail-item">
          <span class="detail-label">Items:</span>
          <span class="detail-value">{{ selectedCollection.data.count }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Description:</span>
          <span class="detail-value">{{ selectedCollection.data.description || 'No description' }}</span>
        </div>
        <div v-if="selectedCollection.data.tagQuery" class="detail-item">
          <span class="detail-label">Tag Query:</span>
          <div class="tag-chips">
            <PrimeChip 
              v-for="tag in selectedCollection.data.tagQuery.includes" 
              :key="tag"
              :label="tag"
            />
          </div>
        </div>
        <div class="detail-item">
          <span class="detail-label">Path:</span>
          <a :href="selectedCollection.data.path" target="_blank" class="detail-link">
            {{ selectedCollection.data.path }}
            <Icon name="ExternalLink" :size="14" />
          </a>
        </div>
      </div>
    </div>

    <!-- Collection Form Dialog -->
    <PrimeDialog 
      v-model:visible="showForm"
      :header="editingNode ? 'Edit Collection' : 'Create Collection'"
      :style="{ width: '500px' }"
      modal
    >
      <div class="collection-form">
        <div class="form-field">
          <label for="collection-title">Title</label>
          <PrimeInputText 
            id="collection-title"
            v-model="formData.title"
            placeholder="Enter collection title..."
            class="w-full"
          />
        </div>

        <div class="form-field">
          <label for="collection-description">Description</label>
          <PrimeTextarea 
            id="collection-description"
            v-model="formData.description"
            placeholder="Enter collection description..."
            rows="3"
            class="w-full"
          />
        </div>

        <div class="form-field">
          <label for="collection-order">Display Order</label>
          <PrimeInputNumber 
            id="collection-order"
            v-model="formData.order"
            :min="0"
            :max="999"
            class="w-full"
          />
        </div>

        <div class="form-field">
          <label>
            <PrimeCheckbox 
              v-model="formData.featured"
              binary
            />
            Featured Collection
          </label>
        </div>
      </div>

      <template #footer>
        <PrimeButton 
          label="Cancel" 
          @click="closeForm"
          severity="secondary"
        />
        <PrimeButton 
          label="Save" 
          @click="saveCollection"
          :loading="saving"
        />
      </template>
    </PrimeDialog>

    <!-- Delete Confirmation Dialog -->
    <PrimeDialog
      v-model:visible="showDeleteConfirm"
      header="Delete Collection"
      :style="{ width: '450px' }"
      modal
    >
      <div class="delete-confirm-content">
        <Icon name="AlertTriangle" :size="48" class="warning-icon" />
        <p>Are you sure you want to delete <strong>{{ deletingNode?.label }}</strong>?</p>
        <p class="warning-text">This action cannot be undone.</p>
      </div>

      <template #footer>
        <PrimeButton 
          label="Cancel" 
          @click="cancelDelete"
          severity="secondary"
        />
        <PrimeButton 
          label="Delete" 
          @click="confirmDelete"
          severity="danger"
          :loading="deleting"
        />
      </template>
    </PrimeDialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import Icon from '../common/Icon.vue'

const props = defineProps({
  collections: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['update-collections'])

// Component state
const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const selectedNodes = ref({})
const selectedCollection = ref(null)
const showForm = ref(false)
const showDeleteConfirm = ref(false)
const editingNode = ref(null)
const deletingNode = ref(null)

const formData = ref({
  title: '',
  description: '',
  order: 0,
  featured: false
})

// Transform collections to Tree node format
const treeNodes = computed(() => {
  return props.collections.map(collection => ({
    key: collection.slug,
    label: collection.title,
    data: {
      ...collection,
      count: collection.totalItems || 0
    },
    icon: 'pi pi-folder',
    children: [] // Future: support nested collections
  }))
})

// Total items across all collections
const totalItems = computed(() => {
  return props.collections.reduce((sum, c) => sum + (c.totalItems || 0), 0)
})

// Tree node helpers
function getCollectionIcon(node) {
  if (node.data.featured) return 'Star'
  if (node.data.count > 20) return 'FolderOpen'
  return 'Folder'
}

function getBadgeSeverity(count) {
  if (count > 30) return 'success'
  if (count > 10) return 'info'
  if (count > 0) return 'secondary'
  return 'contrast'
}

// Collection actions
function createCollection() {
  editingNode.value = null
  formData.value = {
    title: '',
    description: '',
    order: props.collections.length,
    featured: false
  }
  showForm.value = true
}

function viewCollection(node) {
  selectedCollection.value = node
}

function editCollection(node) {
  editingNode.value = node
  formData.value = {
    title: node.label,
    description: node.data.description || '',
    order: node.data.order || 0,
    featured: node.data.featured || false
  }
  showForm.value = true
}

function deleteCollection(node) {
  deletingNode.value = node
  showDeleteConfirm.value = true
}

function bulkDelete() {
  const selectedCount = Object.keys(selectedNodes.value).length
  if (selectedCount === 0) return
  
  // TODO: Implement bulk delete
  console.log('Bulk delete requested for', selectedCount, 'collections')
}

function refreshCollections() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 500)
}

// Form actions
function closeForm() {
  showForm.value = false
  editingNode.value = null
}

async function saveCollection() {
  saving.value = true
  
  try {
    // TODO: Implement file system write operations
    console.log('⚙️ Collection save requested:', formData.value)
    console.log('⚠️ File system updates not yet implemented')
    
    await new Promise(resolve => setTimeout(resolve, 500))
    
    closeForm()
  } catch (error) {
    console.error('Error saving collection:', error)
  } finally {
    saving.value = false
  }
}

function cancelDelete() {
  showDeleteConfirm.value = false
  deletingNode.value = null
}

async function confirmDelete() {
  deleting.value = true
  
  try {
    // TODO: Implement file system delete operations
    console.log('⚙️ Collection delete requested:', deletingNode.value.label)
    console.log('⚠️ File system updates not yet implemented')
    
    await new Promise(resolve => setTimeout(resolve, 500))
    
    showDeleteConfirm.value = false
    deletingNode.value = null
  } catch (error) {
    console.error('Error deleting collection:', error)
  } finally {
    deleting.value = false
  }
}

// Lifecycle
onMounted(() => {
  console.log('📁 CollectionManager initialized with', props.collections.length, 'collections')
})
</script>

<style scoped>
.collection-manager {
  background: var(--surface-primary);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.manager-header {
  padding: var(--space-6);
  border-bottom: 1px solid var(--border-primary);
  background: var(--surface-secondary);
}

.manager-title {
  font-size: var(--text-xl);
  font-weight: 600;
  margin: 0;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--text-primary);
}

.manager-stats {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-top: var(--space-2);
  font-family: var(--font-mono);
}

.manager-toolbar {
  padding: var(--space-4);
  display: flex;
  gap: var(--space-2);
  border-bottom: 1px solid var(--border-primary);
  background: var(--surface-secondary);
}

.tree-container {
  padding: var(--space-4);
  max-height: 600px;
  overflow-y: auto;
}

.collections-tree {
  background: transparent !important;
  border: none !important;
}

.tree-node-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  transition: var(--transition-fast);
}

.tree-node-content:hover {
  background: var(--surface-secondary);
}

.node-info {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex: 1;
}

.node-label {
  font-weight: 500;
  color: var(--text-primary);
}

.node-actions {
  display: flex;
  gap: var(--space-1);
  opacity: 0;
  transition: var(--transition-fast);
}

.tree-node-content:hover .node-actions {
  opacity: 1;
}

.details-panel {
  border-top: 1px solid var(--border-primary);
  background: var(--surface-secondary);
  padding: var(--space-6);
}

.details-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-4);
}

.details-header h3 {
  margin: 0;
  font-size: var(--text-lg);
  color: var(--text-primary);
}

.details-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.detail-label {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.detail-value {
  color: var(--text-primary);
}

.detail-link {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--accent-primary);
  text-decoration: none;
  transition: var(--transition-fast);
}

.detail-link:hover {
  color: var(--accent-hover);
}

.tag-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.collection-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.form-field label {
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.delete-confirm-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
  text-align: center;
}

.warning-icon {
  color: var(--warning);
}

.warning-text {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin: 0;
}

.w-full {
  width: 100%;
}

/* Responsive Mobile Optimizations */
@media (max-width: 768px) {
  .manager-header {
    padding: var(--space-4);
  }
  
  .manager-title {
    font-size: var(--text-lg);
  }
  
  .manager-toolbar {
    flex-direction: column;
    align-items: stretch;
    padding: var(--space-4);
  }
  
  .manager-toolbar button {
    width: 100%;
    justify-content: center;
  }
  
  .collection-grid {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }
  
  .tree-container {
    padding: var(--space-4);
  }
  
  .node-actions {
    gap: var(--space-1);
  }
  
  .node-actions button {
    padding: var(--space-1);
  }
  
  .details-panel {
    padding: var(--space-4);
  }
  
  .collection-form {
    gap: var(--space-3);
  }
}

/* Touch-friendly improvements for mobile */
@media (max-width: 768px) and (pointer: coarse) {
  .node-actions button {
    min-width: 44px;
    min-height: 44px;
  }
  
  .tree-node-content {
    min-height: 44px;
    padding: var(--space-2);
  }
}
</style>
