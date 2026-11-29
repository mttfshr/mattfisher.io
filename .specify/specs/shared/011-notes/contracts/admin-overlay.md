# Contract: Admin Overlay (Create Mode UI)

**Feature**: 011-notes
**Phase**: 1 (Design & Contracts)
**Date**: 2025-10-25

---

## Overview

Admin overlay provides note creation, editing, moving, and deletion UI in Create mode only. Uses NoteEditor dialog and conditional rendering.

---

## Component: NoteEditor.vue

### Props

```typescript
interface Props {
  note?: {
    id: string;
    title: string;
    path: string;
    content: string;
    data: {
      visibility: 'public' | 'private';
      tags: string[];
      excerpt?: string;
    };
  } | null;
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
import { createNote, updateNote } from '../../utils/mutations/notes.js';

const props = defineProps({
  note: { type: Object, default: null }
});

const emit = defineEmits(['save', 'cancel']);

const title = ref('');
const path = ref('');
const content = ref('');
const tags = ref([]);
const visibility = ref('private');
const excerpt = ref('');

const isValid = computed(() => {
  return title.value.trim().length > 0
    && path.value.trim().length > 0
    && /^\/([a-z0-9-]+\/)*[a-z0-9-]+$/.test(path.value)
    && content.value.trim().length > 0;
});

onMounted(() => {
  if (props.note) {
    title.value = props.note.title;
    path.value = props.note.path;
    content.value = props.note.content;
    tags.value = props.note.data.tags || [];
    visibility.value = props.note.data.visibility;
    excerpt.value = props.note.data.excerpt || '';
  }
});

async function handleSave() {
  if (!isValid.value) return;

  try {
    if (props.note) {
      await updateNote(props.note.path, {
        title: title.value,
        path: path.value,
        content: content.value,
        visibility: visibility.value,
        tags: tags.value,
        excerpt: excerpt.value || null
      });
    } else {
      await createNote({
        title: title.value,
        path: path.value,
        content: content.value,
        visibility: visibility.value,
        tags: tags.value,
        excerpt: excerpt.value || null
      });
    }

    emit('save');
  } catch (error) {
    alert(`Error: ${error.message}`);
  }
}

function generateSlugFromTitle() {
  const slug = title.value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 50);

  const segments = path.value.split('/').filter(Boolean);
  const folder = segments.length > 0 ? '/' + segments.slice(0, -1).join('/') : '';
  path.value = folder ? `${folder}/${slug}` : `/${slug}`;
}
</script>

<template>
  <div class="note-editor">
    <form @submit.prevent="handleSave">
      <div class="field">
        <label for="title">Title</label>
        <InputText id="title" v-model="title" :class="{ 'p-invalid': !title.trim() }" autofocus />
      </div>

      <div class="field">
        <label for="path">Path</label>
        <div class="path-input-wrapper">
          <InputText id="path" v-model="path" :class="{ 'p-invalid': !isValid }" />
          <Button label="Generate" icon="pi pi-refresh" size="small" text @click="generateSlugFromTitle" type="button" />
        </div>
        <small v-if="!path.match(/^\/([a-z0-9-]+\/)*[a-z0-9-]+$/)" class="p-error">
          Path must be /folder/subfolder/name (lowercase alphanumeric with hyphens)
        </small>
      </div>

      <div class="field">
        <label for="content">Content (Markdown)</label>
        <Textarea id="content" v-model="content" rows="15" :class="{ 'p-invalid': !content.trim() }" />
      </div>

      <div class="field">
        <label for="tags">Tags</label>
        <Chips id="tags" v-model="tags" separator="," />
      </div>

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

      <div class="field">
        <label for="excerpt">Excerpt (optional)</label>
        <Textarea id="excerpt" v-model="excerpt" rows="3" />
      </div>

      <div class="editor-actions">
        <Button label="Cancel" icon="pi pi-times" severity="secondary" text @click="emit('cancel')" type="button" />
        <Button label="Save" icon="pi pi-check" severity="primary" :disabled="!isValid" type="submit" />
      </div>
    </form>
  </div>
</template>

<style scoped>
.note-editor {
  padding: 1rem;
}

.field {
  margin-bottom: 1.5rem;
}

.field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.path-input-wrapper {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.path-input-wrapper :deep(.p-inputtext) {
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

**Status**: Contract complete ✅
