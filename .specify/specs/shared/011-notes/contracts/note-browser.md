# Contract: Note Browser (Filesystem-Style Listing)

**Feature**: 011-notes
**Phase**: 1 (Design & Contracts)
**Date**: 2025-10-25

---

## Overview

The Note Browser displays notes in a filesystem-style hierarchy with folders and files, sorted by last modified date. It combines NoteBrowser (container), NoteCard (individual items), and breadcrumb navigation.

---

## Component: NoteBrowser.vue

### Props

```typescript
interface Props {
  items: Array<FolderItem | FileItem>;
  currentPath: string;
  isCreateMode: boolean;
}

interface FolderItem {
  name: string;
  type: 'folder';
  path: string;
  updated_at: string;
}

interface FileItem {
  name: string;
  type: 'file';
  title: string;
  path: string;
  updated_at: string;
  excerpt?: string;
  tags: string[];
  visibility: 'public' | 'private';
}
```

### Implementation

```vue
<script setup>
import { ref } from 'vue';
import { data } from '../../notes.data.js';
import NoteCard from './NoteCard.vue';
import NoteEditor from './NoteEditor.vue';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';

const { items, currentPath, isCreateMode } = data;

const showEditor = ref(false);
const currentNote = ref(null);

function createNote() {
  currentNote.value = null;
  showEditor.value = true;
}

function editNote(note) {
  currentNote.value = note;
  showEditor.value = true;
}

function handleSave() {
  showEditor.value = false;
  window.location.reload();
}

const breadcrumbs = currentPath.split('/').filter(Boolean).map((segment, index, arr) => ({
  label: segment,
  path: '/' + arr.slice(0, index + 1).join('/')
}));
</script>

<template>
  <div class="note-browser">
    <nav class="breadcrumbs">
      <a href="/notes/">Notes</a>
      <template v-for="crumb in breadcrumbs" :key="crumb.path">
        <span class="separator">/</span>
        <a :href="`/notes${crumb.path}/`">{{ crumb.label }}</a>
      </template>
    </nav>

    <div class="items-grid">
      <NoteCard
        v-for="item in items"
        :key="item.path"
        :item="item"
        :is-create-mode="isCreateMode"
        @edit="editNote"
        @delete="handleDelete"
      />
    </div>

    <div v-if="items.length === 0" class="empty-state">
      <p>No notes in this folder</p>
    </div>

    <Button
      v-if="isCreateMode"
      icon="pi pi-plus"
      class="floating-create-btn"
      severity="primary"
      rounded
      @click="createNote"
      aria-label="Create new note"
    />

    <Dialog
      v-if="isCreateMode"
      v-model:visible="showEditor"
      modal
      :style="{ width: '800px', maxHeight: '90vh' }"
      :header="currentNote ? 'Edit Note' : 'Create Note'"
      :dismissableMask="false"
    >
      <NoteEditor
        :note="currentNote"
        @save="handleSave"
        @cancel="showEditor = false"
      />
    </Dialog>
  </div>
</template>

<style scoped>
.note-browser {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.breadcrumbs {
  margin-bottom: 2rem;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
}

.breadcrumbs a {
  color: var(--vp-c-brand);
  text-decoration: none;
}

.breadcrumbs a:hover {
  text-decoration: underline;
}

.separator {
  margin: 0 0.5rem;
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.empty-state {
  text-align: center;
  padding: 4rem 1rem;
  color: var(--vp-c-text-2);
}

.floating-create-btn {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  width: 4rem;
  height: 4rem;
  box-shadow: var(--vp-shadow-3);
  z-index: 100;
}
</style>
```

---

## Component: NoteCard.vue

### Props

```typescript
interface Props {
  item: FolderItem | FileItem;
  isCreateMode: boolean;
}
```

### Implementation

```vue
<script setup>
import { computed } from 'vue';
import Card from 'primevue/card';
import Button from 'primevue/button';
import DraftBadge from './DraftBadge.vue';

const props = defineProps({
  item: Object,
  isCreateMode: Boolean
});

const emit = defineEmits(['edit', 'delete']);

const isFolder = computed(() => props.item.type === 'folder');
const isDraft = computed(() => props.item.type === 'file' && props.item.visibility === 'private');
const displayDate = computed(() => new Date(props.item.updated_at).toLocaleDateString());
</script>

<template>
  <Card class="note-card" :class="{ folder: isFolder }">
    <template #header>
      <a :href="isFolder ? `/notes${item.path}/` : `/notes${item.path}`" class="card-link">
        <div class="card-icon">
          <i :class="isFolder ? 'pi pi-folder' : 'pi pi-file'" />
        </div>
      </a>

      <div v-if="isCreateMode && !isFolder" class="admin-actions">
        <Button
          icon="pi pi-pencil"
          severity="secondary"
          text
          rounded
          size="small"
          @click.prevent="emit('edit', item)"
        />
        <Button
          icon="pi pi-trash"
          severity="danger"
          text
          rounded
          size="small"
          @click.prevent="emit('delete', item)"
        />
      </div>
    </template>

    <template #content>
      <a :href="isFolder ? `/notes${item.path}/` : `/notes${item.path}`" class="card-link">
        <h3 class="item-title">
          {{ isFolder ? item.name : item.title }}
        </h3>

        <p v-if="!isFolder && item.excerpt" class="item-excerpt">
          {{ item.excerpt }}
        </p>

        <div class="item-meta">
          <time>{{ displayDate }}</time>
          <DraftBadge
            v-if="isCreateMode && isDraft"
            :visibility="item.visibility"
            size="small"
          />
        </div>

        <div v-if="!isFolder && item.tags?.length" class="item-tags">
          <span v-for="tag in item.tags" :key="tag" class="tag">
            {{ tag }}
          </span>
        </div>
      </a>
    </template>
  </Card>
</template>

<style scoped>
.note-card {
  height: 100%;
  transition: transform 0.2s;
}

.note-card:hover {
  transform: translateY(-4px);
}

.card-link {
  text-decoration: none;
  color: inherit;
}

.card-icon {
  font-size: 3rem;
  text-align: center;
  padding: 1rem;
  color: var(--vp-c-brand);
}

.note-card.folder .card-icon {
  color: var(--vp-c-text-2);
}

.admin-actions {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  display: flex;
  gap: 0.25rem;
  opacity: 0.7;
}

.note-card:hover .admin-actions {
  opacity: 1;
}

.item-title {
  margin: 0 0 0.5rem;
  font-size: 1.1rem;
}

.item-excerpt {
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  line-height: 1.5;
}

.item-meta {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1rem;
  font-size: 0.85rem;
  color: var(--vp-c-text-3);
}

.item-tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-top: 0.75rem;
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

## Data Loader Contract

```javascript
// docs/notes.data.js
import { getNotesByPath, getPublicNotesByPath, extractFolderItems } from './.vitepress/utils/content/notes.js';
import { isCreateMode } from './.vitepress/utils/env.js';

export default {
  async load() {
    const currentPath = '/';

    const notes = isCreateMode()
      ? await getNotesByPath(currentPath)
      : await getPublicNotesByPath(currentPath);

    const items = extractFolderItems(notes, currentPath);

    return {
      items,
      currentPath,
      isCreateMode: isCreateMode()
    };
  }
};
```

---

**Status**: Contract complete ✅
