# Contract: Feed Generation

**Feature**: 005-log-chronological-view
**Phase**: 1 (Design & Contracts)
**Date**: 2025-10-24

---

## Overview

This contract defines how the chronological Log feed is generated, including data loading, pagination, and rendering. The feed displays log entries in reverse-chronological order (Tumblr-style).

**Show Mode** (production): Public entries only, read-only feed
**Create Mode** (dev): All entries (public + private), admin UI overlay with create/edit/delete

---

## Data Loading Contract

### VitePress Data Loader

**File**: `docs/.vitepress/log.data.js`

```javascript
import { getPublicLogEntries, getAllLogEntries, getPublicLogEntryCount, getAllLogEntryCount } from './utils/content/log.js';
import { isCreateMode } from './utils/env.js';

export default {
  async load() {
    const currentPage = 1; // Overridden by pagination route
    const perPage = 50;
    const offset = (currentPage - 1) * perPage;

    // Show mode: public only, Create mode: all entries
    const entries = isCreateMode()
      ? await getAllLogEntries({ limit: perPage, offset })
      : await getPublicLogEntries({ limit: perPage, offset });

    const totalEntries = isCreateMode()
      ? await getAllLogEntryCount()
      : await getPublicLogEntryCount();

    const totalPages = Math.ceil(totalEntries / perPage);

    return {
      entries: entries.map(entry => ({
        ...entry,
        data: JSON.parse(entry.data), // Parse JSON column
        excerpt: getExcerpt(entry),
        displayDate: formatDate(entry.published_at)
      })),
      pagination: {
        currentPage,
        totalPages,
        perPage,
        totalEntries,
        hasNext: currentPage < totalPages,
        hasPrev: currentPage > 1
      },
      isCreateMode: isCreateMode() // Pass to components for conditional UI
    };
  }
};

function getExcerpt(entry) {
  const parsed = JSON.parse(entry.data);
  if (parsed.excerpt) return parsed.excerpt;

  // Auto-generate: first 200 chars
  const plainText = entry.content.replace(/[#*_`\[\]]/g, '').trim();
  return plainText.length > 200
    ? plainText.slice(0, 200) + '...'
    : plainText;
}

function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}
```

---

## Feed Component Contract

### LogFeed.vue

**File**: `docs/.vitepress/theme/components/LogFeed.vue`

```vue
<script setup>
import { ref } from 'vue';
import { data } from '../../log.data.js';
import LogEntryCard from './LogEntryCard.vue';
import LogEditor from './LogEditor.vue';
import Paginator from 'primevue/paginator';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import ConfirmDialog from 'primevue/confirmdialog';
import { useConfirm } from 'primevue/useconfirm';
import { deleteLogEntry } from '../../utils/mutations/log.js';

const { entries, pagination, isCreateMode } = data;
const confirm = useConfirm();

// Create mode state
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

function handleDelete(entry) {
  confirm.require({
    message: `Delete entry "${entry.slug}"?`,
    header: 'Confirm Delete',
    icon: 'pi pi-exclamation-triangle',
    accept: async () => {
      await deleteLogEntry(entry.slug);
      window.location.reload(); // Reload to refresh feed
    }
  });
}

function handleSave() {
  showEditor.value = false;
  window.location.reload(); // Reload to refresh feed
}
</script>

<template>
  <div class="log-feed">
    <header class="feed-header">
      <h1>Log</h1>
      <p class="feed-description">
        Chronological microblog entries
      </p>
    </header>

    <div class="feed-content">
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

      <Paginator
        v-if="pagination.totalPages > 1"
        :rows="pagination.perPage"
        :totalRecords="pagination.totalEntries"
        :first="(pagination.currentPage - 1) * pagination.perPage"
        @page="onPageChange"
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
      :style="{ width: '800px' }"
      :header="currentEntry ? 'Edit Entry' : 'Create Entry'"
    >
      <LogEditor
        :entry="currentEntry"
        @save="handleSave"
        @cancel="showEditor = false"
      />
    </Dialog>

    <!-- Confirm dialog for deletes -->
    <ConfirmDialog />
  </div>
</template>

<script>
function onPageChange(event) {
  const page = Math.floor(event.first / event.rows) + 1;
  window.location.href = page === 1
    ? '/log/'
    : `/log/page/${page}`;
}
</script>

<style scoped>
.log-feed {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.feed-header {
  margin-bottom: 3rem;
  text-align: center;
}

.feed-description {
  color: var(--vp-c-text-2);
  font-size: 1.1rem;
  margin-top: 0.5rem;
}

.entry-list {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  margin-bottom: 3rem;
}

/* Create mode: floating create button */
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
}
</style>
```

---

## Pagination Contract

### Static Page Generation

**VitePress Config**: `docs/.vitepress/config.js`

```javascript
export default {
  async buildEnd(siteConfig) {
    const { getPublicLogEntryCount } = await import('./utils/content/log.js');

    // Generate pagination pages for Show mode (production)
    const publicTotal = await getPublicLogEntryCount();
    const publicPages = Math.ceil(publicTotal / 50);

    for (let page = 2; page <= publicPages; page++) {
      await generatePaginationPage('log', page);
    }
  }
};

async function generatePaginationPage(basePath, page) {
  // Generate static page at /{basePath}/page/{page}/index.html
  // Uses same LogFeed.vue component with different data loader params
}
```

### Pagination Routes

**Show Mode** (production):
- Page 1: `/log/` (canonical)
- Page 2+: `/log/page/2`, `/log/page/3`, etc.

**Create Mode** (dev):
- Same routes as Show, but shows all entries (public + private)
- No separate `/create/log/` routes needed (same URL, different data)

### Pagination Metadata

```javascript
// Each page includes metadata for navigation
{
  pagination: {
    currentPage: 2,
    totalPages: 10,
    perPage: 50,
    totalEntries: 487,
    hasNext: true,
    hasPrev: true,
    nextUrl: '/log/page/3',
    prevUrl: '/log/',
    canonicalUrl: '/log/' // First page only
  }
}
```

---

## Performance Requirements

### Load Time

- **Target**: <1s page load for feed with 50 entries
- **Strategy**: Static HTML generation, minimal JavaScript, lazy image loading

### Build Time

- **Target**: <5s additional build time for 500 entries
- **Strategy**: Parallel page generation, prepared statements, incremental builds

### Caching

```javascript
// Cache entry count to avoid repeated COUNT(*) queries
let cachedCount = null;
let cacheTimestamp = null;
const CACHE_TTL = 60000; // 1 minute

export function getPublicLogEntryCount() {
  const now = Date.now();
  if (cachedCount && cacheTimestamp && (now - cacheTimestamp < CACHE_TTL)) {
    return cachedCount;
  }

  cachedCount = db.prepare(`SELECT COUNT(*) as count FROM log_entries WHERE JSON_EXTRACT(data, '$.visibility') = 'public'`).get().count;
  cacheTimestamp = now;
  return cachedCount;
}
```

---

## Error Handling

### No Entries

```vue
<template>
  <div v-if="entries.length === 0" class="empty-state">
    <p>No entries yet.</p>
    <Button v-if="isCreateMode" @click="createEntry" label="Create your first entry" />
  </div>
</template>
```

### Invalid Page Number

```javascript
// In data loader
if (currentPage > totalPages && totalPages > 0) {
  throw new Error(`Page ${currentPage} does not exist. Total pages: ${totalPages}`);
}
```

### Query Errors

```javascript
export function getPublicLogEntries({ limit, offset }) {
  try {
    return db.prepare(/* query */).all(limit, offset);
  } catch (error) {
    console.error('Error fetching public log entries:', error);
    return []; // Graceful fallback
  }
}
```

---

## Testing Checklist

- [ ] Feed displays 50 entries per page
- [ ] Pagination generates correct number of pages (totalEntries / 50, rounded up)
- [ ] Page 1 is canonical route (`/log/` not `/log/page/1`)
- [ ] Entries ordered by `published_at DESC` (newest first)
- [ ] Show mode feed excludes private entries
- [ ] Create mode feed includes all entries (public + private)
- [ ] Create mode shows floating "+" button
- [ ] Create mode shows edit/delete buttons on entries
- [ ] Create mode shows draft badges on private entries
- [ ] Show mode (production build) has no admin UI
- [ ] Empty state displays when no entries exist
- [ ] Invalid page numbers show error message
- [ ] Pagination navigation works (prev/next links)
- [ ] Feed loads in <1s for 50 entries

---

**Status**: Contract complete, ready for implementation ✅
