# Contract: Mutations (Create Mode Operations)

**Feature**: 005-log-chronological-view
**Phase**: 1 (Design & Contracts)
**Date**: 2025-10-24

---

## Overview

This contract defines all Create mode mutation operations for log entries, including create, update, delete, and publish operations. These mutations are only available in dev mode and are used by the LogEditor component.

---

## Environment Constraint

**IMPORTANT**: All mutations are Create mode only (dev environment).

```javascript
import { isCreateMode } from '../env.js';

export function createLogEntry(entry) {
  if (!isCreateMode()) {
    throw new Error('Mutations only available in Create mode (dev)');
  }
  // ... mutation logic
}
```

---

## Mutation: createLogEntry

### Signature

```javascript
/**
 * Create a new log entry (draft by default)
 * @param {Object} entry - Entry data
 * @param {string} entry.content - Markdown content (required)
 * @param {string} entry.slug - URL-safe slug (required, must be unique)
 * @param {string} [entry.visibility='private'] - 'public' or 'private'
 * @param {string[]} [entry.tags=[]] - Array of tag strings
 * @param {string} [entry.excerpt=null] - Custom excerpt (auto-generated if null)
 * @param {string} [entry.published_at] - ISO 8601 timestamp (defaults to now)
 * @returns {Object} Inserted entry with generated fields
 */
export function createLogEntry(entry)
```

### Implementation

**File**: `docs/.vitepress/utils/mutations/log.js`

```javascript
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { isCreateMode } from '../env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../../../data/mattfisher.db');

function getDatabase() {
  return new Database(dbPath);
}

export function createLogEntry(entry) {
  if (!isCreateMode()) {
    throw new Error('Mutations only available in Create mode');
  }

  // Validation
  if (!entry.content || !entry.content.trim()) {
    throw new Error('Content is required');
  }

  if (!entry.slug || !entry.slug.match(/^[a-z0-9-]+$/)) {
    throw new Error('Slug must be lowercase alphanumeric with hyphens only');
  }

  const db = getDatabase();
  const now = new Date().toISOString();

  const data = {
    visibility: entry.visibility || 'private',
    tags: entry.tags || [],
    excerpt: entry.excerpt || generateExcerpt(entry.content)
  };

  try {
    const result = db.prepare(`
      INSERT INTO log_entries (id, content, published_at, slug, data)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      entry.slug,
      entry.content,
      entry.published_at || now,
      entry.slug,
      JSON.stringify(data)
    );

    return {
      id: entry.slug,
      content: entry.content,
      published_at: entry.published_at || now,
      updated_at: null,
      slug: entry.slug,
      data
    };
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      throw new Error(`Slug already exists: ${entry.slug}`);
    }
    throw error;
  } finally {
    db.close();
  }
}

function generateExcerpt(content) {
  const plainText = content.replace(/[#*_`\[\]]/g, '').trim();
  return plainText.length > 200
    ? plainText.slice(0, 200) + '...'
    : plainText;
}
```

### Validation Rules

- `content`: Required, non-empty string
- `slug`: Required, must match `/^[a-z0-9-]+$/`, must be unique
- `visibility`: Optional, must be 'public' or 'private' (default: 'private')
- `tags`: Optional, array of strings
- `excerpt`: Optional, string (auto-generated if null)
- `published_at`: Optional, ISO 8601 string (defaults to current time)

### Error Handling

```javascript
try {
  createLogEntry({
    content: 'My first log entry',
    slug: 'first-entry',
    visibility: 'private',
    tags: ['test']
  });
} catch (error) {
  if (error.message.includes('Slug already exists')) {
    // Handle duplicate slug
  } else if (error.message.includes('required')) {
    // Handle validation error
  } else {
    // Handle unexpected error
  }
}
```

---

## Mutation: updateLogEntry

### Signature

```javascript
/**
 * Update an existing log entry
 * @param {string} slug - Entry slug (identifier)
 * @param {Object} updates - Fields to update
 * @param {string} [updates.content] - New content
 * @param {string} [updates.slug] - New slug (must be unique)
 * @param {string} [updates.visibility] - 'public' or 'private'
 * @param {string[]} [updates.tags] - New tags array
 * @param {string} [updates.excerpt] - New excerpt
 * @returns {Object} Updated entry
 */
export function updateLogEntry(slug, updates)
```

### Implementation

```javascript
export function updateLogEntry(slug, updates) {
  if (!isCreateMode()) {
    throw new Error('Mutations only available in Create mode');
  }

  if (!slug) {
    throw new Error('Slug is required');
  }

  const db = getDatabase();
  const now = new Date().toISOString();

  try {
    // Get existing entry
    const existing = db.prepare(`
      SELECT * FROM log_entries WHERE slug = ?
    `).get(slug);

    if (!existing) {
      throw new Error(`Entry not found: ${slug}`);
    }

    const existingData = JSON.parse(existing.data);

    // Prepare updates
    const newContent = updates.content !== undefined ? updates.content : existing.content;
    const newSlug = updates.slug !== undefined ? updates.slug : existing.slug;

    // Validate new slug if changed
    if (newSlug !== slug && !newSlug.match(/^[a-z0-9-]+$/)) {
      throw new Error('Slug must be lowercase alphanumeric with hyphens only');
    }

    // Merge data updates
    const newData = {
      visibility: updates.visibility !== undefined ? updates.visibility : existingData.visibility,
      tags: updates.tags !== undefined ? updates.tags : existingData.tags,
      excerpt: updates.excerpt !== undefined ? updates.excerpt : existingData.excerpt
    };

    // Update entry
    db.prepare(`
      UPDATE log_entries
      SET content = ?,
          slug = ?,
          data = ?,
          updated_at = ?
      WHERE slug = ?
    `).run(
      newContent,
      newSlug,
      JSON.stringify(newData),
      now,
      slug
    );

    return {
      id: newSlug,
      content: newContent,
      published_at: existing.published_at,
      updated_at: now,
      slug: newSlug,
      data: newData
    };
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      throw new Error(`Slug already exists: ${updates.slug}`);
    }
    throw error;
  } finally {
    db.close();
  }
}
```

### Partial Updates

```javascript
// Update only content
updateLogEntry('my-entry', {
  content: 'New content here'
});

// Update only visibility (publish draft)
updateLogEntry('my-entry', {
  visibility: 'public'
});

// Update multiple fields
updateLogEntry('my-entry', {
  content: 'Updated content',
  tags: ['updated', 'revised'],
  excerpt: 'Custom excerpt after update'
});
```

---

## Mutation: deleteLogEntry

### Signature

```javascript
/**
 * Delete a log entry permanently
 * @param {string} slug - Entry slug to delete
 * @returns {boolean} True if deleted, false if not found
 */
export function deleteLogEntry(slug)
```

### Implementation

```javascript
export function deleteLogEntry(slug) {
  if (!isCreateMode()) {
    throw new Error('Mutations only available in Create mode');
  }

  if (!slug) {
    throw new Error('Slug is required');
  }

  const db = getDatabase();

  try {
    const result = db.prepare(`
      DELETE FROM log_entries WHERE slug = ?
    `).run(slug);

    return result.changes > 0;
  } finally {
    db.close();
  }
}
```

### Usage with Confirmation

```javascript
import { useConfirm } from 'primevue/useconfirm';
import { deleteLogEntry } from '../../utils/mutations/log.js';

const confirm = useConfirm();

function handleDelete(entry) {
  confirm.require({
    message: `Delete entry "${entry.slug}"? This cannot be undone.`,
    header: 'Confirm Delete',
    icon: 'pi pi-exclamation-triangle',
    accept: async () => {
      const deleted = await deleteLogEntry(entry.slug);
      if (deleted) {
        window.location.reload(); // Refresh feed
      } else {
        console.error('Entry not found');
      }
    }
  });
}
```

---

## Mutation: publishLogEntry

### Signature

```javascript
/**
 * Publish a draft entry (set visibility to public)
 * @param {string} slug - Entry slug to publish
 * @returns {Object} Updated entry
 */
export function publishLogEntry(slug)
```

### Implementation

```javascript
export function publishLogEntry(slug) {
  if (!isCreateMode()) {
    throw new Error('Mutations only available in Create mode');
  }

  if (!slug) {
    throw new Error('Slug is required');
  }

  const db = getDatabase();
  const now = new Date().toISOString();

  try {
    // Get existing entry
    const existing = db.prepare(`
      SELECT * FROM log_entries WHERE slug = ?
    `).get(slug);

    if (!existing) {
      throw new Error(`Entry not found: ${slug}`);
    }

    const existingData = JSON.parse(existing.data);

    // Update visibility to public
    const newData = {
      ...existingData,
      visibility: 'public'
    };

    db.prepare(`
      UPDATE log_entries
      SET data = ?,
          updated_at = ?
      WHERE slug = ?
    `).run(
      JSON.stringify(newData),
      now,
      slug
    );

    return {
      id: existing.id,
      content: existing.content,
      published_at: existing.published_at,
      updated_at: now,
      slug: existing.slug,
      data: newData
    };
  } finally {
    db.close();
  }
}
```

### Usage in LogEditor

```vue
<script setup>
import { ref } from 'vue';
import { publishLogEntry } from '../../utils/mutations/log.js';

const props = defineProps({
  entry: Object
});

const emit = defineEmits(['save', 'cancel']);

async function handlePublish() {
  if (props.entry && props.entry.data.visibility === 'private') {
    await publishLogEntry(props.entry.slug);
    emit('save');
  }
}
</script>

<template>
  <div class="log-editor">
    <Button v-if="entry && entry.data.visibility === 'private'"
            label="Publish"
            icon="pi pi-check"
            severity="success"
            @click="handlePublish" />
  </div>
</template>
```

---

## Transaction Support

For operations requiring multiple mutations:

```javascript
export function createAndPublishLogEntry(entry) {
  if (!isCreateMode()) {
    throw new Error('Mutations only available in Create mode');
  }

  const db = getDatabase();

  try {
    db.exec('BEGIN TRANSACTION');

    // Create entry as draft
    const created = createLogEntry(entry);

    // Publish immediately
    publishLogEntry(created.slug);

    db.exec('COMMIT');

    return created;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  } finally {
    db.close();
  }
}
```

---

## Testing Checklist

- [ ] createLogEntry validates required fields (content, slug)
- [ ] createLogEntry rejects invalid slugs (uppercase, special chars)
- [ ] createLogEntry throws error on duplicate slug
- [ ] createLogEntry defaults visibility to 'private'
- [ ] createLogEntry auto-generates excerpt if not provided
- [ ] updateLogEntry updates only provided fields (partial updates)
- [ ] updateLogEntry allows slug changes if new slug is unique
- [ ] updateLogEntry sets `updated_at` timestamp
- [ ] deleteLogEntry returns false if entry not found
- [ ] deleteLogEntry returns true if entry deleted
- [ ] publishLogEntry changes visibility from 'private' to 'public'
- [ ] publishLogEntry sets `updated_at` timestamp
- [ ] All mutations throw error in Show mode (production)
- [ ] All mutations work in Create mode (dev)
- [ ] Transaction support works for multi-step operations
- [ ] Database connections are properly closed (finally blocks)

---

**Status**: Contract complete, ready for implementation ✅
