<template>
  <div class="collection-manager">
    <h2>Collections Manager</h2>

    <!-- Create New Collection -->
    <section class="create-section">
      <h3>Save Search as Collection</h3>

      <form @submit.prevent="saveCollection" class="create-form">
        <div class="form-group">
          <label for="collection-name">Collection Name</label>
          <input
            id="collection-name"
            v-model="newCollection.name"
            placeholder="My Music Collection"
            required
            type="text"
          />
        </div>

        <div class="form-group">
          <label for="collection-slug">Slug (URL)</label>
          <input
            id="collection-slug"
            v-model="newCollection.slug"
            placeholder="my-music-collection"
            required
            pattern="[a-z0-9-]+"
            type="text"
          />
          <p class="hint">Lowercase letters, numbers, and hyphens only</p>
        </div>

        <div class="form-group">
          <label for="collection-description">Description (optional)</label>
          <textarea
            id="collection-description"
            v-model="newCollection.description"
            placeholder="A collection of my favorite music pieces..."
            rows="3"
          ></textarea>
        </div>

        <div class="form-group">
          <label>Tag Query</label>
          <TagQueryBuilder v-model="newCollection.tagQuery" />
        </div>

        <div class="form-group">
          <label class="checkbox-label">
            <input
              v-model="isPublic"
              type="checkbox"
            />
            <span>Make Public (visible in production build)</span>
          </label>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-primary">
            Save Collection
          </button>
          <button type="button" @click="resetForm" class="btn-secondary">
            Reset
          </button>
        </div>
      </form>

      <!-- Status Messages -->
      <div v-if="statusMessage" :class="['status-message', statusType]">
        {{ statusMessage }}
      </div>
    </section>

    <!-- List Existing Collections -->
    <section class="collections-list">
      <h3>Existing Collections ({{ collections.length }})</h3>

      <div v-if="collections.length === 0" class="empty-state">
        No collections yet. Create your first one above!
      </div>

      <div v-else class="collections-grid">
        <div
          v-for="collection in collections"
          :key="collection.id"
          class="collection-card"
        >
          <div class="collection-header">
            <h4>{{ collection.name }}</h4>
            <span :class="['visibility-badge', collection.public ? 'public' : 'private']">
              {{ collection.public ? 'Public' : 'Private' }}
            </span>
          </div>
          
          <p v-if="collection.description" class="collection-description">
            {{ collection.description }}
          </p>

          <div class="collection-meta">
            <span class="slug">/collections/{{ collection.slug }}</span>
            <span class="date">{{ formatDate(collection.created_at) }}</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { collectionAPI } from '../../api/collectionAPI.js';
import TagQueryBuilder from './TagQueryBuilder.vue';

const collections = ref([]);
const newCollection = ref({
  name: '',
  slug: '',
  description: '',
  tagQuery: { type: 'tag', value: '' }
});
const isPublic = ref(false);
const statusMessage = ref('');
const statusType = ref(''); // 'success' or 'error'

onMounted(() => {
  loadCollections();
});

async function loadCollections() {
  try {
    collections.value = await collectionAPI.getAllCollections();
  } catch (error) {
    console.error('Error loading collections:', error);
    showStatus('Failed to load collections', 'error');
    collections.value = [];
  }
}

async function saveCollection() {
  const result = await collectionAPI.createCollection({
    name: newCollection.value.name,
    slug: newCollection.value.slug,
    description: newCollection.value.description,
    tagQuery: newCollection.value.tagQuery,
    visibility: isPublic.value ? 'public' : 'private'
  });

  if (result.success) {
    showStatus('Collection saved successfully!', 'success');
    loadCollections();
    resetForm();
  } else {
    showStatus(`Error: ${result.error}`, 'error');
  }
}

function resetForm() {
  newCollection.value = {
    name: '',
    slug: '',
    description: '',
    tagQuery: { type: 'tag', value: '' }
  };
  isPublic.value = false;
}

function showStatus(message, type) {
  statusMessage.value = message;
  statusType.value = type;
  
  // Clear after 5 seconds
  setTimeout(() => {
    statusMessage.value = '';
    statusType.value = '';
  }, 5000);
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

// Auto-generate slug from name
function generateSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 50);
}

// Watch name and auto-generate slug if slug is empty
watch(() => newCollection.value.name, (newName) => {
  if (!newCollection.value.slug || newCollection.value.slug === generateSlug(newCollection.value.name)) {
    newCollection.value.slug = generateSlug(newName);
  }
});
</script>

<style scoped>
.collection-manager {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.collection-manager h2 {
  margin-top: 0;
  margin-bottom: 2rem;
  color: var(--vp-c-text-1);
}

.create-section {
  margin-bottom: 3rem;
  padding: 2rem;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
}

.create-section h3 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  color: var(--vp-c-text-1);
}

.create-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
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
  padding: 0.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  font-size: 1rem;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: inherit;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--vp-c-brand);
}

.hint {
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: var(--vp-c-text-3);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  cursor: pointer;
}

.form-actions {
  display: flex;
  gap: 1rem;
}

.btn-primary,
.btn-secondary {
  padding: 0.5rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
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
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
}

.btn-secondary:hover {
  background: var(--vp-c-bg-soft);
}

.status-message {
  margin-top: 1rem;
  padding: 0.75rem;
  border-radius: 4px;
  font-weight: 500;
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

.collections-list h3 {
  margin-bottom: 1.5rem;
  color: var(--vp-c-text-1);
}

.empty-state {
  padding: 2rem;
  text-align: center;
  color: var(--vp-c-text-3);
  font-style: italic;
}

.collections-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.collection-card {
  padding: 1.5rem;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
}

.collection-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 0.75rem;
}

.collection-header h4 {
  margin: 0;
  color: var(--vp-c-text-1);
}

.visibility-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.visibility-badge.public {
  background: #d4edda;
  color: #155724;
}

.visibility-badge.private {
  background: #f8d7da;
  color: #721c24;
}

.collection-description {
  margin: 0.75rem 0;
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  line-height: 1.5;
}

.collection-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
}

.slug {
  font-family: monospace;
}
</style>
