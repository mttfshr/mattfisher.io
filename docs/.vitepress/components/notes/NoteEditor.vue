<template>
  <div class="note-editor">
    <div class="editor-header">
      <h2>{{ isEditMode ? 'Edit Note' : 'Create Note' }}</h2>
      <button class="close-button" @click="handleClose">
        <X :size="20" />
      </button>
    </div>

    <form class="editor-form" @submit.prevent="handleSubmit">
      <!-- Title field (required for notes) -->
      <div class="form-group">
        <label for="title">Title <span class="required">*</span></label>
        <input
          id="title"
          v-model="form.title"
          type="text"
          placeholder="Title for this note"
          required
          :disabled="isSubmitting"
        />
      </div>

      <!-- Slug field (auto-generated from title) -->
      <div class="form-group">
        <label for="slug">
          Slug <span class="required">*</span>
          <span class="field-hint">(URL-friendly identifier)</span>
        </label>
        <input
          id="slug"
          v-model="form.slug"
          type="text"
          placeholder="my-note-slug"
          required
          :disabled="isSubmitting"
          pattern="[a-z0-9-]+"
        />
        <p class="field-help">
          Only lowercase letters, numbers, and hyphens allowed
        </p>
      </div>

      <!-- Content field (markdown) -->
      <div class="form-group">
        <label for="content">
          Content <span class="required">*</span>
          <span class="field-hint">(Markdown supported)</span>
        </label>
        <textarea
          id="content"
          v-model="form.content"
          rows="15"
          placeholder="Write your note here... Markdown is supported."
          required
          :disabled="isSubmitting"
        />
      </div>

      <!-- Excerpt field (optional) -->
      <div class="form-group">
        <label for="excerpt">
          Excerpt
          <span class="field-hint">(Optional - auto-generated if empty)</span>
        </label>
        <textarea
          id="excerpt"
          v-model="form.excerpt"
          rows="2"
          placeholder="Brief summary (will be auto-generated from content if left empty)"
          :disabled="isSubmitting"
        />
      </div>

      <!-- Tags field -->
      <div class="form-group">
        <label for="tags">Tags</label>
        <input
          id="tags"
          v-model="tagsInput"
          type="text"
          placeholder="tech, guide, reference (comma-separated)"
          :disabled="isSubmitting"
        />
        <div v-if="form.tags.length > 0" class="tags-preview">
          <span
            v-for="(tag, index) in form.tags"
            :key="index"
            class="tag"
          >
            {{ tag }}
            <button
              type="button"
              class="tag-remove"
              @click="removeTag(index)"
              :disabled="isSubmitting"
            >
              <X :size="14" />
            </button>
          </span>
        </div>
      </div>

      <!-- Public toggle -->
      <div class="form-group checkbox-group">
        <label>
          <input
            v-model="form.public"
            type="checkbox"
            :disabled="isSubmitting"
          />
          <span>Public (visible on published site)</span>
        </label>
      </div>

      <!-- Edit mode metadata display -->
      <div v-if="isEditMode" class="note-metadata">
        <div class="meta-item">
          <span class="meta-label">Created:</span>
          <span class="meta-value">{{ formatDate(note.created_at) }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Last modified:</span>
          <span class="meta-value">{{ formatDate(note.updated_at) }}</span>
        </div>
      </div>

      <!-- Error display -->
      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <!-- Form actions -->
      <div class="form-actions">
        <button
          type="button"
          class="button button-secondary"
          @click="handleClose"
          :disabled="isSubmitting"
        >
          Cancel
        </button>
        <button
          type="submit"
          class="button button-primary"
          :disabled="isSubmitting || !isFormValid"
        >
          {{ isSubmitting ? 'Saving...' : (isEditMode ? 'Update' : 'Create') }}
        </button>
      </div>
    </form>

    <!-- Delete button (edit mode only) -->
    <div v-if="isEditMode" class="danger-zone">
      <h3>Danger Zone</h3>
      <button
        type="button"
        class="button button-danger"
        @click="handleDelete"
        :disabled="isSubmitting"
      >
        Delete Note
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { X } from 'lucide-vue-next';

const props = defineProps({
  note: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['close', 'saved', 'deleted']);

// Form state
const isEditMode = computed(() => !!props.note);
const isSubmitting = ref(false);
const error = ref('');

// Form data
const form = ref({
  title: '',
  slug: '',
  content: '',
  excerpt: '',
  tags: [],
  public: true
});

const tagsInput = ref('');

// Initialize form from note (if editing)
onMounted(() => {
  if (props.note) {
    form.value = {
      title: props.note.title || '',
      slug: props.note.slug || '',
      content: props.note.data.content || '',
      excerpt: props.note.data.excerpt || '',
      tags: props.note.data.tags || [],
      public: props.note.public
    };
    tagsInput.value = form.value.tags.join(', ');
  }
});

// Auto-generate slug from title
watch(() => form.value.title, (newTitle) => {
  if (!isEditMode.value && newTitle) {
    form.value.slug = slugify(newTitle);
  }
});

// Parse tags from input
watch(tagsInput, (newValue) => {
  form.value.tags = newValue
    .split(',')
    .map(tag => tag.trim())
    .filter(tag => tag.length > 0);
});

// Form validation
const isFormValid = computed(() => {
  return form.value.title && form.value.slug && form.value.content;
});

// Methods
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

function removeTag(index) {
  form.value.tags.splice(index, 1);
  tagsInput.value = form.value.tags.join(', ');
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

async function handleSubmit() {
  if (!isFormValid.value) {
    return;
  }

  isSubmitting.value = true;
  error.value = '';

  try {
    const payload = {
      title: form.value.title,
      slug: form.value.slug,
      content: form.value.content,
      excerpt: form.value.excerpt || null,
      tags: form.value.tags,
      public: form.value.public
    };

    const endpoint = isEditMode.value
      ? `/api/notes/${props.note.id}`
      : '/api/notes';

    const method = isEditMode.value ? 'PUT' : 'POST';

    const response = await fetch(endpoint, {
      method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to save note');
    }

    const result = await response.json();
    emit('saved', result);
  } catch (err) {
    error.value = err.message;
    console.error('Error saving note:', err);
  } finally {
    isSubmitting.value = false;
  }
}

async function handleDelete() {
  if (!confirm('Are you sure you want to delete this note? This cannot be undone.')) {
    return;
  }

  isSubmitting.value = true;
  error.value = '';

  try {
    const response = await fetch(`/api/notes/${props.note.id}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete note');
    }

    emit('deleted', props.note.id);
  } catch (err) {
    error.value = err.message;
    console.error('Error deleting note:', err);
  } finally {
    isSubmitting.value = false;
  }
}

function handleClose() {
  if (isSubmitting.value) {
    return;
  }

  // Check for unsaved changes
  if (hasUnsavedChanges()) {
    if (!confirm('You have unsaved changes. Are you sure you want to close?')) {
      return;
    }
  }

  emit('close');
}

function hasUnsavedChanges() {
  if (isEditMode.value) {
    return form.value.content !== props.note.data.content ||
           form.value.title !== props.note.title ||
           form.value.slug !== props.note.slug;
  }
  return form.value.content.length > 0 || form.value.title.length > 0;
}
</script>

<style scoped>
.note-editor {
  background: var(--vp-c-bg);
  border-radius: 8px;
  padding: 2rem;
  max-width: 800px;
  margin: 0 auto;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--vp-c-divider);
}

.editor-header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.close-button {
  background: none;
  border: none;
  color: var(--vp-c-text-2);
  cursor: pointer;
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.close-button:hover {
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

/* Form styles */
.editor-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 500;
  color: var(--vp-c-text-1);
  font-size: 0.9rem;
}

.required {
  color: var(--vp-c-danger);
}

.field-hint {
  font-weight: 400;
  color: var(--vp-c-text-3);
  font-size: 0.85rem;
}

.field-help {
  font-size: 0.85rem;
  color: var(--vp-c-text-3);
  margin: 0;
}

.form-group input[type="text"],
.form-group textarea {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.95rem;
  font-family: inherit;
  transition: border-color 0.2s ease;
}

.form-group input[type="text"]:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--vp-c-brand);
}

.form-group textarea {
  resize: vertical;
  font-family: var(--vp-font-family-mono);
  line-height: 1.6;
}

.form-group input:disabled,
.form-group textarea:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Tags preview */
.tags-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.5rem;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand);
  border-radius: 4px;
  font-size: 0.85rem;
}

.tag-remove {
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  padding: 0;
  margin-left: 0.25rem;
  display: flex;
  align-items: center;
  opacity: 0.7;
  transition: opacity 0.2s ease;
}

.tag-remove:hover {
  opacity: 1;
}

/* Checkbox group */
.checkbox-group label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.checkbox-group input[type="checkbox"] {
  width: 1.25rem;
  height: 1.25rem;
  cursor: pointer;
}

/* Note metadata */
.note-metadata {
  padding: 1rem;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
  display: flex;
  gap: 1.5rem;
}

.meta-item {
  display: flex;
  gap: 0.5rem;
  font-size: 0.85rem;
}

.meta-label {
  color: var(--vp-c-text-2);
  font-weight: 500;
}

.meta-value {
  color: var(--vp-c-text-1);
}

/* Error message */
.error-message {
  padding: 0.75rem;
  background: var(--vp-c-danger-soft);
  border: 1px solid var(--vp-c-danger);
  border-radius: 4px;
  color: var(--vp-c-danger);
  font-size: 0.9rem;
}

/* Form actions */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--vp-c-divider);
}

.button {
  padding: 0.5rem 1.5rem;
  border-radius: 4px;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all 0.2s ease;
}

.button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.button-primary {
  background: var(--vp-c-brand);
  color: white;
}

.button-primary:hover:not(:disabled) {
  background: var(--vp-c-brand-dark);
}

.button-secondary {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
}

.button-secondary:hover:not(:disabled) {
  background: var(--vp-c-default-soft);
}

/* Danger zone */
.danger-zone {
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 2px solid var(--vp-c-divider);
}

.danger-zone h3 {
  color: var(--vp-c-danger);
  font-size: 1.1rem;
  margin: 0 0 1rem 0;
}

.button-danger {
  background: var(--vp-c-danger);
  color: white;
}

.button-danger:hover:not(:disabled) {
  background: var(--vp-c-danger-dark);
}

/* Responsive */
@media (max-width: 768px) {
  .note-editor {
    padding: 1.5rem;
  }

  .form-actions {
    flex-direction: column;
  }

  .button {
    width: 100%;
  }

  .note-metadata {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style>
