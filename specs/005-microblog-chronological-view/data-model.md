# Data Model: Log (Chronological Microblog)

**Feature**: 005-log-chronological-view
**Phase**: 1 (Design & Contracts)
**Date**: 2025-10-24
**Constitution Version**: 1.0.0
**Architecture Decision**: ADR-006 (SQLite + JSON columns for flexible metadata), ADR-003 (Create mode dev-only)

---

## Overview

This feature adds a new `log_entries` table to the existing SQLite database at `data/mattfisher.db`. Log entries are short microblog posts displayed in chronological order (Tumblr-style). Uses JSON `data` column for flexible metadata (visibility, tags, excerpts) per ADR-006 pattern.

**No schema changes to existing tables** (pins, collections, relationships remain unchanged).

**Create Mode**: Supports mutations (create, update, delete) in development mode only per ADR-003.

---

## Schema

### Log Entries Table

```sql
CREATE TABLE IF NOT EXISTS log_entries (
  id TEXT PRIMARY KEY,                  -- Unique identifier (use slug for human-readable IDs)
  content TEXT NOT NULL,                -- Full entry content (markdown supported)
  published_at TEXT NOT NULL,           -- ISO 8601 timestamp (UTC)
  updated_at TEXT,                      -- Last modified timestamp (ISO 8601, UTC)
  slug TEXT UNIQUE NOT NULL,            -- URL-safe slug (used in /log/{slug})
  data JSON                             -- Flexible metadata (visibility, tags, excerpt, etc.)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_log_entries_published_at ON log_entries(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_log_entries_visibility ON log_entries((JSON_EXTRACT(data, '$.visibility')));
CREATE INDEX IF NOT EXISTS idx_log_entries_slug ON log_entries(slug);
```

### Field Descriptions

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| `id` | TEXT | NO | Primary key. Use slug as ID for human-readable identifiers (e.g., `2025-10-24-first-log`). |
| `content` | TEXT | NO | Full entry content. Supports markdown formatting. |
| `published_at` | TEXT | NO | Publication timestamp in ISO 8601 format (UTC). Used for chronological ordering. |
| `updated_at` | TEXT | YES | Last modified timestamp (ISO 8601, UTC). Null if never updated after creation. |
| `slug` | TEXT | NO | URL-safe slug. Must be unique. Used in entry URLs (`/log/{slug}`). |
| `data` | JSON | YES | Flexible metadata column (see schema below). |

### JSON Data Column Schema

```json
{
  "visibility": "public",               // "public" or "private" (Show vs. Create)
  "tags": ["journal", "tech"],          // Optional tags for categorization
  "excerpt": "Custom excerpt text...",  // Optional custom excerpt (fallback: first 200 chars)
  "customMetadata": {}                  // Reserved for future extensions
}
```

**Default Values**:
```json
{
  "visibility": "private",  // New entries default to private (drafts)
  "tags": [],
  "excerpt": null           // Auto-generate from content if null
}
```

---

## Example Data

### Log Entry Example

```sql
INSERT INTO log_entries (id, content, published_at, slug, data) VALUES (
  '2025-10-24-morning-thoughts',
  'Started reading "Designing Data-Intensive Applications". First chapter on reliability is excellent.',
  '2025-10-24T08:30:00Z',
  '2025-10-24-morning-thoughts',
  '{
    "visibility": "public",
    "tags": ["reading", "books"],
    "excerpt": null
  }'
);
```

**Rendered in Feed**:
```
┌─────────────────────────────────────┐
│ Oct 24, 2025 · 8:30 AM             │
│                                     │
│ Started reading "Designing Data-    │
│ Intensive Applications". First      │
│ chapter on reliability is excellent.│
│                                     │
│ Read more →                         │
└─────────────────────────────────────┘
```

---

## Queries (Show Mode - Public Only)

### Get Public Log Entries (Chronological Feed)

```javascript
export function getPublicLogEntries({ limit = 50, offset = 0 } = {}) {
  const db = getDatabase();
  return db.prepare(`
    SELECT
      id, content, published_at, updated_at, slug, data
    FROM log_entries
    WHERE JSON_EXTRACT(data, '$.visibility') = 'public'
    ORDER BY published_at DESC
    LIMIT ? OFFSET ?
  `).all(limit, offset);
}
```

### Get Public Entry Count (for Pagination)

```javascript
export function getPublicLogEntryCount() {
  const db = getDatabase();
  return db.prepare(`
    SELECT COUNT(*) as count
    FROM log_entries
    WHERE JSON_EXTRACT(data, '$.visibility') = 'public'
  `).get().count;
}
```

### Get Public Entry by Slug

```javascript
export function getPublicLogEntryBySlug(slug) {
  const db = getDatabase();
  return db.prepare(`
    SELECT
      id, content, published_at, updated_at, slug, data
    FROM log_entries
    WHERE slug = ?
      AND JSON_EXTRACT(data, '$.visibility') = 'public'
  `).get(slug);
}
```

---

## Queries (Create Mode - All Entries)

### Get All Log Entries (Public + Private)

```javascript
export function getAllLogEntries({ limit = 50, offset = 0 } = {}) {
  const db = getDatabase();
  return db.prepare(`
    SELECT
      id, content, published_at, updated_at, slug, data
    FROM log_entries
    ORDER BY published_at DESC
    LIMIT ? OFFSET ?
  `).all(limit, offset);
}
```

### Get All Entry Count

```javascript
export function getAllLogEntryCount() {
  const db = getDatabase();
  return db.prepare(`
    SELECT COUNT(*) as count
    FROM log_entries
  `).get().count;
}
```

### Get Entry by Slug (Any Visibility)

```javascript
export function getLogEntryBySlug(slug) {
  const db = getDatabase();
  return db.prepare(`
    SELECT
      id, content, published_at, updated_at, slug, data
    FROM log_entries
    WHERE slug = ?
  `).get(slug);
}
```

---

## Mutations (Create Mode Only)

### Create Log Entry

```javascript
export function createLogEntry(entry) {
  const db = getDatabase();
  const now = new Date().toISOString();

  const data = {
    visibility: entry.visibility || 'private',
    tags: entry.tags || [],
    excerpt: entry.excerpt || null
  };

  return db.prepare(`
    INSERT INTO log_entries (id, content, published_at, slug, data)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    entry.slug,
    entry.content,
    entry.published_at || now,
    entry.slug,
    JSON.stringify(data)
  );
}
```

### Update Log Entry

```javascript
export function updateLogEntry(slug, updates) {
  const db = getDatabase();
  const now = new Date().toISOString();

  const existing = getLogEntryBySlug(slug);
  if (!existing) throw new Error(`Entry not found: ${slug}`);

  const existingData = JSON.parse(existing.data);
  const newData = {
    ...existingData,
    ...(updates.visibility && { visibility: updates.visibility }),
    ...(updates.tags && { tags: updates.tags }),
    ...(updates.excerpt !== undefined && { excerpt: updates.excerpt })
  };

  return db.prepare(`
    UPDATE log_entries
    SET content = COALESCE(?, content),
        updated_at = ?,
        data = ?
    WHERE slug = ?
  `).run(
    updates.content || null,
    now,
    JSON.stringify(newData),
    slug
  );
}
```

### Delete Log Entry

```javascript
export function deleteLogEntry(slug) {
  const db = getDatabase();

  return db.prepare(`
    DELETE FROM log_entries
    WHERE slug = ?
  `).run(slug);
}
```

### Publish Log Entry (Set Visibility to Public)

```javascript
export function publishLogEntry(slug) {
  const db = getDatabase();
  const now = new Date().toISOString();

  const existing = getLogEntryBySlug(slug);
  if (!existing) throw new Error(`Entry not found: ${slug}`);

  const existingData = JSON.parse(existing.data);
  const newData = {
    ...existingData,
    visibility: 'public'
  };

  return db.prepare(`
    UPDATE log_entries
    SET data = ?,
        updated_at = ?
    WHERE slug = ?
  `).run(
    JSON.stringify(newData),
    now,
    slug
  );
}
```

---

## Migration Script

### Initial Migration

```javascript
// migrations/005-create-log-entries-table.js
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../data/mattfisher.db');

export function up() {
  const db = new Database(dbPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS log_entries (
      id TEXT PRIMARY KEY,
      content TEXT NOT NULL,
      published_at TEXT NOT NULL,
      updated_at TEXT,
      slug TEXT UNIQUE NOT NULL,
      data JSON
    );

    CREATE INDEX IF NOT EXISTS idx_log_entries_published_at ON log_entries(published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_log_entries_visibility ON log_entries((JSON_EXTRACT(data, '$.visibility')));
    CREATE INDEX IF NOT EXISTS idx_log_entries_slug ON log_entries(slug);
  `);

  console.log('✅ log_entries table created successfully');
  db.close();
}

export function down() {
  const db = new Database(dbPath);

  db.exec(`
    DROP INDEX IF EXISTS idx_log_entries_slug;
    DROP INDEX IF EXISTS idx_log_entries_visibility;
    DROP INDEX IF EXISTS idx_log_entries_published_at;
    DROP TABLE IF EXISTS log_entries;
  `);

  console.log('✅ log_entries table dropped successfully');
  db.close();
}

// Run migration if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  up();
}
```

**Run Migration**:
```bash
node migrations/005-create-log-entries-table.js
```

---

## Data Integrity Rules

### Constraints

1. **Slug Uniqueness**: `slug` must be unique across all entries (enforced by `UNIQUE` constraint)
2. **Published Date Required**: `published_at` cannot be null
3. **Content Required**: `content` cannot be null (even for short entries)

### Business Rules

1. **Default Visibility**: New entries default to `visibility: "private"` (drafts) until explicitly published
2. **Auto-Excerpt**: If `data.excerpt` is null, generate from first 200 characters of `content`
3. **Slug Generation**: If slug not provided, auto-generate from content preview or timestamp
4. **Updated Timestamp**: Set `updated_at` only when content or data changes

### Validation Examples

```javascript
export function validateLogEntry(entry) {
  const errors = [];

  // Required fields
  if (!entry.content || entry.content.trim() === '') {
    errors.push('content is required');
  }
  if (!entry.published_at) {
    errors.push('published_at is required');
  }
  if (!entry.slug || entry.slug.trim() === '') {
    errors.push('slug is required');
  }

  // Slug format (URL-safe)
  if (entry.slug && !/^[a-z0-9-]+$/.test(entry.slug)) {
    errors.push('slug must be lowercase alphanumeric with hyphens only');
  }

  // Timestamp format (ISO 8601)
  if (entry.published_at && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(entry.published_at)) {
    errors.push('published_at must be ISO 8601 format (YYYY-MM-DDTHH:mm:ssZ)');
  }

  return errors.length === 0 ? null : errors;
}
```

---

## Export Format

Log entries included in full data export (extends existing export functionality):

```json
{
  "version": "1.0",
  "exportedAt": "2025-10-24T10:00:00Z",
  "log_entries": [
    {
      "id": "2025-10-24-morning-thoughts",
      "content": "Started reading \"Designing Data-Intensive Applications\"...",
      "published_at": "2025-10-24T08:30:00Z",
      "updated_at": null,
      "slug": "2025-10-24-morning-thoughts",
      "data": {
        "visibility": "public",
        "tags": ["reading", "books"],
        "excerpt": null
      }
    }
  ],
  "pins": [ /* existing pins data */ ],
  "collections": [ /* existing collections data */ ]
}
```

**Export includes**: All log entries (public + private), full content, all metadata. Users can reconstruct entire Log feed from export.

---

## Performance Considerations

### Index Strategy

- **`idx_log_entries_published_at`**: Optimizes chronological feed queries (`ORDER BY published_at DESC`)
- **`idx_log_entries_visibility`**: Optimizes Show mode queries (`WHERE JSON_EXTRACT(data, '$.visibility') = 'public'`)
- **`idx_log_entries_slug`**: Optimizes single entry lookups (`WHERE slug = ?`)

### Query Performance

**Expected Performance** (500 entries):
- Chronological feed (50 entries): ~5ms
- Single entry by slug: ~1ms
- Entry count: ~2ms

**Build Time Impact**:
- 500 entries → 500 static pages generated
- Estimated: +3-5s to build time

### Mutation Performance (Create Mode Only)

**Expected Performance**:
- Create entry: ~5ms (single INSERT)
- Update entry: ~10ms (SELECT + UPDATE)
- Delete entry: ~5ms (single DELETE)
- Publish entry: ~10ms (SELECT + UPDATE)

**No build impact**: Mutations happen in dev mode, no static regeneration required until next build.

---

**Status**: Data model complete, ready for contract definitions ✅
