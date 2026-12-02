<!--
  SaveCollectionFab Component
  Spec: 007-collection-visibility-model
  Task: T056
  
  Floating action button to save current search/filter as a collection.
  Shows modal dialog to create collection from current query.
  
  Props:
  - currentQuery: Current tag query or filter (optional)
-->

<template>
  <div class="save-collection-fab">
    <button 
      @click="showModal = true"
      class="fab-button"
      title="Save as Collection"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="fab-icon">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        <line x1="12" y1="7" x2="12" y2="13" />
        <line x1="9" y1="10" x2="15" y2="10" />
      </svg>
    </button>

    <!-- Modal Dialog -->
    <div v-if="showModal" class="modal-overlay" @click="showModal = false">
      <div class="modal-content" ref="modalRef" role="dialog" aria-modal="true" aria-label="Save collection" tabindex="-1" @click.stop>
        <div class="modal-header">
          <h3>Save as Collection</h3>
          <button @click="showModal = false" class="close-btn">
            <X :size="20" />
          </button>
        </div>

        <div class="modal-body">
          <div class="form-group">
            <label for="collection-name">Collection Name</label>
            <input
              id="collection-name"
              v-model="collectionName"
              placeholder="My Collection"
              type="text"
            />
          </div>

          <div class="form-group">
            <label for="collection-slug">Slug</label>
            <input
              id="collection-slug"
              v-model="collectionSlug"
              placeholder="my-collection"
              type="text"
            />
          </div>

          <div class="form-group">
            <label for="collection-description">Description (optional)</label>
            <textarea
              id="collection-description"
              v-model="collectionDescription"
              placeholder="Description..."
              rows="3"
            ></textarea>
          </div>

          <div class="form-group">
            <label>Tag Query</label>
            <TagQueryBuilder v-model="collectionQuery" />
          </div>

          <div class="form-group">
            <label class="checkbox-label">
              <input v-model="isPublic" type="checkbox" />
              <span>Make Public</span>
            </label>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="saveCollection" class="btn-primary" :disabled="!canSave">
            Save Collection
          </button>
          <button @click="showModal = false" class="btn-secondary">
            Cancel
          </button>
        </div>

        <div v-if="statusMessage" :class="['status-message', statusType]">
          {{ statusMessage }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { X } from 'lucide-vue-next';
import { useModalA11y } from '../../composables/useModalA11y.js';
import { collectionAPI } from '../../api/collectionAPI.js';
import TagQueryBuilder from './TagQueryBuilder.vue';

const props = defineProps({
  currentQuery: {
    type: Object,
    default: () => ({ type: 'tag', value: '' })
  }
});

const showModal = ref(false);
const modalRef = ref(null);
useModalA11y(() => showModal.value, modalRef, () => { showModal.value = false; });
const collectionName = ref('');
const collectionSlug = ref('');
const collectionDescription = ref('');
const collectionQuery = ref(props.currentQuery);
const isPublic = ref(false);
const statusMessage = ref('');
const statusType = ref('');

const canSave = computed(() => {
  return collectionName.value.trim() && collectionSlug.value.trim();
});

// Auto-generate slug from name
watch(collectionName, (newName) => {
  if (!collectionSlug.value || collectionSlug.value === generateSlug(collectionName.value)) {
    collectionSlug.value = generateSlug(newName);
  }
});

function generateSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 50);
}

async function saveCollection() {
  try {
    const result = await collectionAPI.createCollection({
      name: collectionName.value,
      slug: collectionSlug.value,
      description: collectionDescription.value,
      tagQuery: collectionQuery.value,
      visibility: isPublic.value ? 'public' : 'private'
    });

    if (result.success) {
      showStatus('Collection saved successfully!', 'success');
      setTimeout(() => {
        showModal.value = false;
        resetForm();
      }, 1500);
    } else {
      showStatus(`Error: ${result.error}`, 'error');
    }
  } catch (error) {
    showStatus(`Error: ${error.message}`, 'error');
  }
}

function resetForm() {
  collectionName.value = '';
  collectionSlug.value = '';
  collectionDescription.value = '';
  collectionQuery.value = props.currentQuery;
  isPublic.value = false;
  statusMessage.value = '';
  statusType.value = '';
}

function showStatus(message, type) {
  statusMessage.value = message;
  statusType.value = type;
}
</script>

<style scoped>
.save-collection-fab {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 100;
}

.fab-button {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--vp-c-brand);
  color: white;
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fab-button:hover {
  background: var(--vp-c-brand-dark);
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
}

.fab-icon {
  width: 24px;
  height: 24px;
  stroke-width: 2;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: var(--vp-c-bg);
  border-radius: 12px;
  max-width: 600px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--vp-c-divider);
}

.modal-header h3 {
  margin: 0;
  color: var(--vp-c-text-1);
}

.close-btn {
  background: transparent;
  border: none;
  color: var(--vp-c-text-3);
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.close-btn:hover {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.form-group input[type="text"],
.form-group textarea {
  width: 100%;
  padding: 0.625rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 0.9375rem;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: inherit;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--vp-c-brand);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.modal-footer {
  display: flex;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 1px solid var(--vp-c-divider);
}

.btn-primary,
.btn-secondary {
  padding: 0.625rem 1.25rem;
  border: none;
  border-radius: 6px;
  font-size: 0.9375rem;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

.btn-primary {
  background: var(--vp-c-brand);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: var(--vp-c-brand-dark);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-secondary {
  background: transparent;
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
}

.btn-secondary:hover {
  background: var(--vp-c-bg-soft);
}

.status-message {
  margin: 1rem 1.5rem;
  padding: 0.75rem;
  border-radius: 6px;
  font-size: 0.875rem;
}

.status-message.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status-message.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}
</style>
