# Contract: Admin Overlay (Create Mode UI)

**Feature**: 005-log-chronological-view
**Phase**: 1 (Design & Contracts)
**Date**: 2025-10-24

---

## Overview

This contract defines the admin overlay UI components and patterns for Create mode. The admin overlay provides entry creation, editing, and deletion capabilities without creating separate admin routes or pages.

**Key Principle**: Same UI, conditional admin features. Components check `isCreateMode()` and render admin UI only in dev.

---

## Architecture Pattern

### Conditional Rendering

```vue
<template>
  <div class="component">
    <!-- Core content: visible in both Show and Create -->
    <div class="core-content">
      <LogEntryCard :entry="entry" />
    </div>

    <!-- Admin overlay: visible only in Create -->
    <div v-if="isCreateMode" class="admin-overlay">
      <Button icon="pi pi-pencil" @click="editEntry" />
      <Button icon="pi pi-trash" @click="deleteEntry" />
    </div>
  </div>
</template>

<script setup>
import { data } from '../../log.data.js';

const { isCreateMode } = data; // From data loader
</script>
```

### Environment Detection

All components receive `isCreateMode` from data loaders:

```javascript
// docs/.vitepress/log.data.js
import { isCreateMode } from './utils/env.js';

export default {
  async load() {
    return {
      entries: [...],
      pagination: {...},
      isCreateMode: isCreateMode() // Pass to components
    };
  }
};
```

---

## Component: LogEditor

### Purpose

Full-screen dialog for creating and editing log entries. Appears in Create mode only.

### Location

**File**: `docs/.vitepress/theme/components/LogEditor.vue`

### Props

```typescript
interface Props {
  entry?: {
    id: string;
    content: string;
    slug: string;
    data: {
      visibility: 'public' | 'private';
      tags: string[];
      excerpt?: string;
    };
  } | null; // null = create mode, object = edit mode
}
```

### Events

```typescript
interface Emits {
  save: () => void;   // Emitted after successful save
  cancel: () => void; // Emitted when user cancels
}
```

### Implementation

```vue
<script setup>
import { ref, computed, onMounted } from 'vue';
import Textarea from 'primevue/textarea';
import InputText from 'primevue/inputtext';
import Chips from 'primevue/chips';
import Select from 'primevue/select';
import Button from 'primevue/button';
import { createLogEntry, updateLogEntry } from '../../utils/mutations/log.js';

const props = defineProps({
  entry: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['save', 'cancel']);

// Form state
const content = ref('');
const slug = ref('');
const tags = ref([]);
const visibility = ref('private');
const excerpt = ref('');

// Validation
const isValid = computed(() => {
  return content.value.trim().length > 0
    && slug.value.trim().length > 0
    && /^[a-z0-9-]+$/.test(slug.value);
});

// Load existing entry data
onMounted(() => {
  if (props.entry) {
    content.value = props.entry.content;
    slug.value = props.entry.slug;
    tags.value = props.entry.data.tags || [];
    visibility.value = props.entry.data.visibility;
    excerpt.value = props.entry.data.excerpt || '';
  } else {
    // Auto-generate slug from current timestamp
    const now = new Date();
    slug.value = now.toISOString().split('T')[0] + '-entry';
  }
});

// Save handler
async function handleSave() {
  if (!isValid.value) return;

  try {
    if (props.entry) {
      // Update existing entry
      await updateLogEntry(props.entry.slug, {
        content: content.value,
        slug: slug.value,
        visibility: visibility.value,
        tags: tags.value,
        excerpt: excerpt.value || null
      });
    } else {
      // Create new entry
      await createLogEntry({
        content: content.value,
        slug: slug.value,
        visibility: visibility.value,
        tags: tags.value,
        excerpt: excerpt.value || null
      });
    }

    emit('save');
  } catch (error) {
    console.error('Error saving entry:', error);
    alert(`Error: ${error.message}`);
  }
}

// Generate slug from content
function generateSlug() {
  const firstLine = content.value.split('\n')[0].trim();
  const cleanText = firstLine
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 50);

  slug.value = cleanText || new Date().toISOString().split('T')[0] + '-entry';
}
</script>

<template>
  <div class="log-editor">
    <form @submit.prevent="handleSave">
      <!-- Content field -->
      <div class="field">
        <label for="content">Content (Markdown)</label>
        <Textarea
          id="content"
          v-model="content"
          rows="15"
          placeholder="Write your log entry..."
          :class="{ 'p-invalid': !content.trim() }"
          autofocus
        />
        <small v-if="!content.trim()" class="p-error">Content is required</small>
      </div>

      <!-- Slug field -->
      <div class="field">
        <label for="slug">Slug (URL-safe identifier)</label>
        <div class="slug-input-wrapper">
          <InputText
            id="slug"
            v-model="slug"
            placeholder="my-log-entry"
            :class="{ 'p-invalid': !slug.match(/^[a-z0-9-]+$/) }"
          />
          <Button
            label="Generate"
            icon="pi pi-refresh"
            size="small"
            text
            @click="generateSlug"
            type="button"
          />
        </div>
        <small v-if="!slug.match(/^[a-z0-9-]+$/)" class="p-error">
          Slug must be lowercase alphanumeric with hyphens only
        </small>
      </div>

      <!-- Tags field -->
      <div class="field">
        <label for="tags">Tags</label>
        <Chips
          id="tags"
          v-model="tags"
          placeholder="Add tags..."
          separator=","
        />
      </div>

      <!-- Visibility field -->
      <div class="field">
        <label for="visibility">Visibility</label>
        <Select
          id="visibility"
          v-model="visibility"
          :options="[
            { label: 'Private (Draft)', value: 'private' },
            { label: 'Public (Published)', value: 'public' }
          ]"
          optionLabel="label"
          optionValue="value"
        />
      </div>

      <!-- Excerpt field (optional) -->
      <div class="field">
        <label for="excerpt">Excerpt (optional, auto-generated if empty)</label>
        <Textarea
          id="excerpt"
          v-model="excerpt"
          rows="3"
          placeholder="Optional custom excerpt..."
        />
      </div>

      <!-- Actions -->
      <div class="editor-actions">
        <Button
          label="Cancel"
          icon="pi pi-times"
          severity="secondary"
          text
          @click="emit('cancel')"
          type="button"
        />
        <Button
          label="Save"
          icon="pi pi-check"
          severity="primary"
          :disabled="!isValid"
          type="submit"
        />
      </div>
    </form>
  </div>
</template>

<style scoped>
.log-editor {
  padding: 1rem;
}

.field {
  margin-bottom: 1.5rem;
}

.field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: var(--vp-c-text-1);
}

.slug-input-wrapper {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.slug-input-wrapper :deep(.p-inputtext) {
  flex: 1;
}

.editor-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid var(--vp-c-divider);
}
</style>
```

---

## Component: DraftBadge

### Purpose

Visual indicator for private/draft entries. Shows only in Create mode.

### Location

**File**: `docs/.vitepress/theme/components/DraftBadge.vue`

### Props

```typescript
interface Props {
  visibility: 'public' | 'private';
  size?: 'small' | 'normal' | 'large';
}
```

### Implementation

```vue
<script setup>
import { computed } from 'vue';
import Tag from 'primevue/tag';

const props = defineProps({
  visibility: {
    type: String,
    required: true,
    validator: (value) => ['public', 'private'].includes(value)
  },
  size: {
    type: String,
    default: 'normal',
    validator: (value) => ['small', 'normal', 'large'].includes(value)
  }
});

const config = computed(() => {
  if (props.visibility === 'private') {
    return {
      label: 'Draft',
      icon: 'pi pi-eye-slash',
      severity: 'warning',
      ariaLabel: 'Private draft entry'
    };
  }
  return {
    label: 'Published',
    icon: 'pi pi-check-circle',
    severity: 'success',
    ariaLabel: 'Public published entry'
  };
});
</script>

<template>
  <Tag
    :value="config.label"
    :severity="config.severity"
    :icon="config.icon"
    :class="['draft-badge', `size-${size}`]"
    :aria-label="config.ariaLabel"
  />
</template>

<style scoped>
.draft-badge {
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.draft-badge.size-small {
  font-size: 0.7rem;
  padding: 0.2rem 0.4rem;
}

.draft-badge.size-normal {
  font-size: 0.8rem;
  padding: 0.3rem 0.6rem;
}

.draft-badge.size-large {
  font-size: 0.9rem;
  padding: 0.4rem 0.8rem;
}
</style>
```

---

## Integration: LogFeed with Admin Overlay

### Feed-Level Admin UI

```vue
<script setup>
import { ref } from 'vue';
import { data } from '../../log.data.js';
import LogEntryCard from './LogEntryCard.vue';
import LogEditor from './LogEditor.vue';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';

const { entries, pagination, isCreateMode } = data;

// Editor state
const showEditor = ref(false);
const currentEntry = ref(null);

function createEntry() {
  currentEntry.value = null;
  showEditor.value = true;
}

function editEntry(entry) {
  currentEntry.value = entry;
  showEditor.value = true;
}

function handleSave() {
  showEditor.value = false;
  window.location.reload(); // Refresh feed
}
</script>

<template>
  <div class="log-feed">
    <div class="entry-list">
      <LogEntryCard
        v-for="entry in entries"
        :key="entry.id"
        :entry="entry"
        :is-create-mode="isCreateMode"
        @edit="editEntry"
        @delete="handleDelete"
      />
    </div>

    <!-- Create mode: floating create button -->
    <Button
      v-if="isCreateMode"
      icon="pi pi-plus"
      class="floating-create-btn"
      severity="primary"
      rounded
      @click="createEntry"
      aria-label="Create new entry"
    />

    <!-- Create mode: editor dialog -->
    <Dialog
      v-if="isCreateMode"
      v-model:visible="showEditor"
      modal
      :style="{ width: '800px', maxHeight: '90vh' }"
      :header="currentEntry ? 'Edit Entry' : 'Create Entry'"
      :dismissableMask="false"
    >
      <LogEditor
        :entry="currentEntry"
        @save="handleSave"
        @cancel="showEditor = false"
      />
    </Dialog>
  </div>
</template>

<style scoped>
.floating-create-btn {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  width: 4rem;
  height: 4rem;
  box-shadow: var(--vp-shadow-3);
  z-index: 100;
}

.floating-create-btn:hover {
  box-shadow: var(--vp-shadow-4);
  transform: translateY(-2px);
}
</style>
```

---

## Integration: LogEntryCard with Admin Actions

### Card-Level Admin UI

```vue
<script setup>
import { computed } from 'vue';
import Card from 'primevue/card';
import Button from 'primevue/button';
import DraftBadge from './DraftBadge.vue';

const props = defineProps({
  entry: {
    type: Object,
    required: true
  },
  isCreateMode: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['edit', 'delete']);

const entryUrl = computed(() => `/log/${props.entry.slug}`);
const isDraft = computed(() => props.entry.data.visibility === 'private');
</script>

<template>
  <Card class="log-entry-card">
    <template #header>
      <div class="card-header">
        <div class="card-meta">
          <time :datetime="entry.published_at">
            {{ entry.displayDate }}
          </time>
          <DraftBadge
            v-if="isCreateMode && isDraft"
            :visibility="entry.data.visibility"
            size="small"
          />
        </div>

        <!-- Create mode: admin actions -->
        <div v-if="isCreateMode" class="admin-actions">
          <Button
            icon="pi pi-pencil"
            severity="secondary"
            text
            rounded
            size="small"
            @click="emit('edit', entry)"
            aria-label="Edit entry"
          />
          <Button
            icon="pi pi-trash"
            severity="danger"
            text
            rounded
            size="small"
            @click="emit('delete', entry)"
            aria-label="Delete entry"
          />
        </div>
      </div>
    </template>

    <template #content>
      <p class="entry-excerpt">{{ entry.excerpt }}</p>

      <div class="entry-footer">
        <a :href="entryUrl" class="read-more">
          View full entry →
        </a>

        <div v-if="entry.data.tags && entry.data.tags.length" class="entry-tags">
          <span
            v-for="tag in entry.data.tags"
            :key="tag"
            class="tag"
          >
            {{ tag }}
          </span>
        </div>
      </div>
    </template>
  </Card>
</template>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1rem 1rem 0;
}

.card-meta {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.admin-actions {
  display: flex;
  gap: 0.25rem;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.log-entry-card:hover .admin-actions {
  opacity: 1;
}

.entry-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
}

.entry-tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.tag {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
}
</style>
```

---

## Delete Confirmation Pattern

### Using PrimeVue ConfirmDialog

```vue
<script setup>
import { useConfirm } from 'primevue/useconfirm';
import ConfirmDialog from 'primevue/confirmdialog';
import { deleteLogEntry } from '../../utils/mutations/log.js';

const confirm = useConfirm();

function handleDelete(entry) {
  confirm.require({
    message: `Delete entry "${entry.slug}"? This action cannot be undone.`,
    header: 'Confirm Delete',
    icon: 'pi pi-exclamation-triangle',
    rejectLabel: 'Cancel',
    acceptLabel: 'Delete',
    rejectClass: 'p-button-secondary p-button-text',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        await deleteLogEntry(entry.slug);
        window.location.reload(); // Refresh feed
      } catch (error) {
        console.error('Error deleting entry:', error);
        alert(`Error: ${error.message}`);
      }
    }
  });
}
</script>

<template>
  <div class="log-feed">
    <!-- Feed content -->

    <!-- Confirm dialog for deletes -->
    <ConfirmDialog />
  </div>
</template>
```

---

## Keyboard Shortcuts (Future Enhancement)

### Potential Shortcuts for Create Mode

```javascript
// docs/.vitepress/theme/composables/useKeyboardShortcuts.js
import { onMounted, onUnmounted } from 'vue';

export function useKeyboardShortcuts(callbacks) {
  function handleKeydown(event) {
    // Cmd/Ctrl + K: Create new entry
    if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
      event.preventDefault();
      callbacks.onCreate?.();
    }

    // Cmd/Ctrl + E: Edit current entry
    if ((event.metaKey || event.ctrlKey) && event.key === 'e') {
      event.preventDefault();
      callbacks.onEdit?.();
    }

    // Cmd/Ctrl + S: Save entry (in editor)
    if ((event.metaKey || event.ctrlKey) && event.key === 's') {
      event.preventDefault();
      callbacks.onSave?.();
    }

    // Escape: Close editor
    if (event.key === 'Escape') {
      callbacks.onCancel?.();
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
  });

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
  });
}
```

**Status**: Deferred to post-MVP

---

## Testing Checklist

- [ ] LogEditor displays empty form when `entry` prop is null (create mode)
- [ ] LogEditor pre-fills form when `entry` prop provided (edit mode)
- [ ] LogEditor validates content (required, non-empty)
- [ ] LogEditor validates slug (lowercase alphanumeric with hyphens)
- [ ] LogEditor "Generate Slug" button creates valid slug from content
- [ ] LogEditor emits 'save' event after successful create/update
- [ ] LogEditor emits 'cancel' event when user clicks Cancel
- [ ] DraftBadge displays "Draft" for private entries
- [ ] DraftBadge displays "Published" for public entries
- [ ] Floating "+" button visible only in Create mode
- [ ] Floating "+" button opens LogEditor dialog
- [ ] Edit button on LogEntryCard visible only in Create mode
- [ ] Delete button on LogEntryCard visible only in Create mode
- [ ] Delete shows confirmation dialog before deleting
- [ ] Admin actions (edit/delete buttons) hidden in Show mode (production build)
- [ ] LogEditor closes after successful save
- [ ] Feed refreshes after save/delete to show updated data

---

**Status**: Contract complete, ready for implementation ✅
