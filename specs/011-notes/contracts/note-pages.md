# Contract: Note Pages (Individual Note Content)

**Feature**: 011-notes
**Phase**: 1 (Design & Contracts)
**Date**: 2025-10-25

---

## Overview

Individual note pages display full markdown content with breadcrumb navigation, metadata, and tags. Pages are generated statically at build time.

---

## Component: NotePage.vue

### Props

```typescript
interface Props {
  note: {
    id: string;
    title: string;
    path: string;
    content: string;
    created_at: string;
    updated_at: string;
    tags: string[];
  };
}
```

### Implementation

```vue
<script setup>
import { useData } from 'vitepress';
import { marked } from 'marked';

const { page } = useData();
const note = page.frontmatter.note;

marked.setOptions({
  gfm: true,
  breaks: true,
  headerIds: true,
  smartLists: true,
  smartypants: true
});

function renderMarkdown(content) {
  let html = marked(content);
  html = html.replace(/<img /g, '<img loading="lazy" ');
  return html;
}

const createdDate = new Date(note.created_at).toLocaleDateString();
const updatedDate = new Date(note.updated_at).toLocaleDateString();

const breadcrumbs = note.path.split('/').filter(Boolean).slice(0, -1).map((segment, index, arr) => ({
  label: segment,
  path: '/' + arr.slice(0, index + 1).join('/')
}));
</script>

<template>
  <article class="note-page">
    <nav class="breadcrumbs">
      <a href="/notes/">Notes</a>
      <template v-for="crumb in breadcrumbs" :key="crumb.path">
        <span class="separator">/</span>
        <a :href="`/notes${crumb.path}/`">{{ crumb.label }}</a>
      </template>
    </nav>

    <header class="note-header">
      <h1>{{ note.title }}</h1>

      <div class="note-meta">
        <span>Created: {{ createdDate }}</span>
        <span v-if="updatedDate !== createdDate">Updated: {{ updatedDate }}</span>
      </div>

      <div v-if="note.tags?.length" class="note-tags">
        <span v-for="tag in note.tags" :key="tag" class="tag">
          {{ tag }}
        </span>
      </div>
    </header>

    <div class="note-content" v-html="renderMarkdown(note.content)" />

    <footer class="note-footer">
      <a :href="`/notes${breadcrumbs[breadcrumbs.length - 1]?.path || ''}/`" class="back-link">
        ← Back to {{ breadcrumbs[breadcrumbs.length - 1]?.label || 'Notes' }}
      </a>
    </footer>
  </article>
</template>

<style scoped>
.note-page {
  max-width: 800px;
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

.separator {
  margin: 0 0.5rem;
}

.note-header {
  margin-bottom: 2rem;
}

.note-header h1 {
  margin: 0 0 1rem;
}

.note-meta {
  display: flex;
  gap: 1.5rem;
  font-size: 0.9rem;
  color: var(--vp-c-text-3);
  margin-bottom: 1rem;
}

.note-tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.tag {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  padding: 0.3rem 0.6rem;
  border-radius: 4px;
  font-size: 0.85rem;
}

.note-content {
  line-height: 1.7;
  margin-bottom: 3rem;
}

.note-footer {
  padding-top: 2rem;
  border-top: 1px solid var(--vp-c-divider);
}

.back-link {
  color: var(--vp-c-brand);
  text-decoration: none;
}
</style>
```

---

## Data Loader Contract

```javascript
// docs/notes/[...path].data.js
import { getNoteByPath, getPublicNoteByPath } from '../.vitepress/utils/content/notes.js';
import { isCreateMode } from '../.vitepress/utils/env.js';

export default {
  async load(context) {
    const pathSegments = context.params.path || [];
    const fullPath = '/' + pathSegments.join('/');

    const note = isCreateMode()
      ? await getNoteByPath(fullPath)
      : await getPublicNoteByPath(fullPath);

    if (!note) return { type: 'folder' };

    return {
      type: 'note',
      note: {
        id: note.id,
        title: note.title,
        path: note.path,
        content: note.content,
        created_at: note.created_at,
        updated_at: note.updated_at,
        tags: note.data.tags
      }
    };
  }
};
```

---

**Status**: Contract complete ✅
