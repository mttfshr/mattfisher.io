# Canonical Database Schema

**System**: mattfisher.io  
**Database**: SQLite (`data/mattfisher.db`)  
**Purpose**: Single source of truth for database schema across all specs  
**Status**: Authoritative

---

## Overview

This document defines THE database schema for the entire system. All specs reference this schema. No spec should define conflicting schemas.

**Key Principle**: One table per entity type, with JSON columns for type-specific metadata.

---

## Complete Schema

### Table 1: items (Foundation - Spec 010)

**Purpose**: All content in the system (creative work, bookmarks, notes, logs)

```sql
CREATE TABLE items (
  -- Core fields
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK(type IN (
    'video',      -- Creative work: videos (Vimeo)
    'image',      -- Creative work: images
    'sound',      -- Creative work: audio clips
    'interactive',-- Creative work: p5.js, WebGL
    'post',       -- Creative work: polished writing
    'note',       -- Creative work: rough notes
    'pin',        -- Research: bookmarks
    'log'         -- Microblog: chronological entries
  )),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,  -- URL-friendly identifier (e.g., 'performance-video-2024')
  data TEXT NOT NULL,         -- JSON: type-specific metadata (includes source URLs where applicable)
  public BOOLEAN DEFAULT 0,   -- Visibility: 0=private, 1=public
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Indexes
CREATE INDEX idx_items_type ON items(type);
CREATE INDEX idx_items_slug ON items(slug);
CREATE INDEX idx_items_public ON items(public);
CREATE INDEX idx_items_created ON items(created_at DESC);
CREATE INDEX idx_items_updated ON items(updated_at DESC);
CREATE INDEX idx_items_type_public ON items(type, public);

-- Triggers
CREATE TRIGGER items_updated_at
AFTER UPDATE ON items
FOR EACH ROW
BEGIN
  UPDATE items SET updated_at = datetime('now') WHERE id = OLD.id;
END;
```

**JSON Data Structure** (varies by type):

```javascript
// Common fields (all types)
{
  "tags": ["tag1", "tag2"],           // Array of strings (without # prefix)
  "description": "Markdown text...",  // Long-form description
  "notes": "Private notes...",        // Create mode only (not exported to Show)
  "related_work": [1, 2, 3],          // Array of item IDs
  
  // Type-specific fields below...
}
```

**Type-Specific JSON Fields**:

**video**:
```json
{
  "vimeo_id": "123456789",
  "duration": 180,
  "thumbnail": "https://i.vimeocdn.com/video/123_640.jpg",
  "platform": "vimeo"
}
```

**image**:
```json
{
  "image_url": "https://cdn.example.com/image.jpg",
  "width": 1920,
  "height": 1080,
  "alt_text": "Descriptive alt text"
}
```

**sound**:
```json
{
  "audio_url": "https://cdn.example.com/audio.mp3",
  "duration": 240,
  "waveform_url": "https://cdn.example.com/waveform.json"
}
```

**interactive**:
```json
{
  "embed_url": "https://editor.p5js.org/user/full/abc123",
  "thumbnail": "https://cdn.example.com/thumb.png",
  "interaction_type": "p5.js",
  "width": 800,
  "height": 600
}
```

**post** / **note**:
```json
{
  "content": "# Markdown Title\n\nBody text...",
  "publish_date": "2025-10-26",
  "excerpt": "Brief summary..."
}
```

**log**:
```json
{
  "content": "Short microblog entry...",
  "publish_date": "2025-10-26"
}
```

**pin**:
```json
{
  "source_url": "https://example.com/article",  // The bookmarked URL
  "source": "youtube",                           // Platform (youtube, vimeo, spotify, etc.)
  "source_id": "abc123",                        // Platform-specific ID
  "synced_at": "2025-10-26T10:00:00Z"           // When imported via sync
}
```

---

### Table 2: collections (Spec 007)

**Purpose**: Tag-based groupings of items with public/private visibility

```sql
CREATE TABLE collections (
  -- Core fields
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  tag_query TEXT NOT NULL,  -- JSON: boolean tag expression AST
  data TEXT,                -- JSON: {tags: [], related_collections: [], viewport_state: {}}
  public BOOLEAN DEFAULT 0, -- Visibility: 0=private, 1=public (consistent with items)
  sort_order TEXT CHECK(sort_order IN ('manual', 'date', 'alpha')) DEFAULT 'manual',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Indexes
CREATE INDEX idx_collections_public ON collections(public);
CREATE INDEX idx_collections_slug ON collections(slug);

-- Triggers
CREATE TRIGGER collections_updated_at
AFTER UPDATE ON collections
FOR EACH ROW
BEGIN
  UPDATE collections SET updated_at = datetime('now') WHERE id = OLD.id;
END;
```

**Collections Data JSON Structure**:

```javascript
{
  "tags": ["music", "experimental"],        // Tags for organizing collections
  "related_collections": [2, 5, 8],        // Array of collection IDs (via reference)
  "viewport_state": {                       // Canvas view state
    "x": 0,
    "y": 0,
    "scale": 1.0
  }
}
```

**Design Rationale**:
- **Consistent visibility**: Both items and collections use `public` boolean (0=private, 1=public)
- **Collections can be tagged**: Same tag system as items, enables organizing collections themselves
- **Collections can reference collections**: `related_collections` array enables meta-organization
- **Data JSON**: Flexible structure for tags, related collections, and viewport state

**Tag Query AST Format**:

```javascript
// Simple tag
{
  "type": "tag",
  "value": "music"
}

// AND expression
{
  "operator": "AND",
  "operands": [
    {"type": "tag", "value": "music"},
    {"type": "tag", "value": "experimental"}
  ]
}

// Complex nested query
{
  "operator": "OR",
  "operands": [
    {
      "operator": "AND",
      "operands": [
        {"type": "tag", "value": "music"},
        {"operator": "NOT", "operand": {"type": "tag", "value": "classical"}}
      ]
    },
    {"type": "tag", "value": "ambient"}
  ]
}
```

**Use Cases for Collection Features**:

**Collection Tags**:
- Organize collections themselves (e.g., tag collections with "2024", "research", "portfolio")
- Find collections via search (same search system as items)
- Create meta-collections (collections of collections based on tags)

**Related Collections**:
- Link related thematic areas (e.g., "Electronic Music" → ["Synthesis Techniques", "Live Performance"])
- Build navigation paths (breadcrumb trails, "see also" links)
- Enable collection hierarchies without nested data structures

---

### Table 3: collection_positions (Spec 001)

**Purpose**: Spatial coordinates for items within collections (canvas positioning)

```sql
CREATE TABLE collection_positions (
  -- Composite primary key
  collection_id INTEGER NOT NULL,
  item_id INTEGER NOT NULL,

  -- Spatial coordinates
  x REAL NOT NULL,
  y REAL NOT NULL,
  z_index INTEGER NOT NULL DEFAULT 0,

  -- Thumbnail size (per item per collection)
  size INTEGER DEFAULT 150, -- Size in pixels (100-300 range)

  PRIMARY KEY (collection_id, item_id),

  -- Foreign keys with CASCADE delete
  FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX idx_collection_positions_collection ON collection_positions(collection_id);
CREATE INDEX idx_collection_positions_item ON collection_positions(item_id);
```

**Notes**:
- Same item can have different positions in different collections
- Same item can have different sizes in different collections
- `x`, `y` can be any real number (infinite canvas)
- `z_index` determines stacking order (higher = on top)
- `size` is thumbnail dimension in pixels (defaults to 150px)

---

### Table 4: items_fts (Spec 001)

**Purpose**: Full-text search index for items

```sql
CREATE VIRTUAL TABLE items_fts USING fts5(
  title,
  notes,
  tags,
  content='items',
  content_rowid='id',
  tokenize='porter unicode61'
);

-- Triggers to keep FTS index synchronized
CREATE TRIGGER items_fts_insert
AFTER INSERT ON items
FOR EACH ROW
BEGIN
  INSERT INTO items_fts(rowid, title, notes, tags)
  VALUES (
    new.id,
    new.title,
    json_extract(new.data, '$.notes'),
    (SELECT group_concat(value, ' ') FROM json_each(new.data, '$.tags'))
  );
END;

CREATE TRIGGER items_fts_update
AFTER UPDATE ON items
FOR EACH ROW
BEGIN
  UPDATE items_fts
  SET title = new.title,
      notes = json_extract(new.data, '$.notes'),
      tags = (SELECT group_concat(value, ' ') FROM json_each(new.data, '$.tags'))
  WHERE rowid = new.id;
END;

CREATE TRIGGER items_fts_delete
AFTER DELETE ON items
FOR EACH ROW
BEGIN
  DELETE FROM items_fts WHERE rowid = old.id;
END;
```

**Usage**:

```sql
-- Search across title, notes, tags
SELECT i.*, bm25(items_fts) AS rank
FROM items i
JOIN items_fts ON items_fts.rowid = i.id
WHERE items_fts MATCH 'search query'
ORDER BY rank
LIMIT 100;
```

---

## Schema Improvements & Rationale

### Improvement 1: Add Slug to Items

**Change**: Items now have `slug` field for URL-friendly navigation

**Rationale**:
- **Consistency**: Collections already use slugs - same pattern for items
- **SEO-friendly**: `/items/performance-video-2024` better than `/items/42`
- **Human-readable**: Sharing links are more meaningful
- **Stable URLs**: Can preserve slugs across exports/imports if desired
- **Navigation**: Consistent URL structure throughout system

**Slug Generation**:
```javascript
// Auto-generate from title on creation
function generateSlug(title, existingSlugs = []) {
  // Convert to lowercase, replace spaces with hyphens
  let slug = title.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')  // Replace non-alphanumeric with hyphens
    .replace(/^-+|-+$/g, '')       // Trim hyphens from start/end
    .substring(0, 50);              // Limit length
  
  // Handle duplicates by appending number
  let finalSlug = slug;
  let counter = 2;
  while (existingSlugs.includes(finalSlug)) {
    finalSlug = `${slug}-${counter}`;
    counter++;
  }
  
  return finalSlug;
}

// Example usage
generateSlug("Performance Video 2024")  // → "performance-video-2024"
generateSlug("My Thoughts on AI!")      // → "my-thoughts-on-ai"
```

**URL Structure**:
```
/items/performance-video-2024       (item slug)
/items/my-thoughts-on-ai           (item slug)
/collections/music                  (collection slug)
/collections/experimental-work      (collection slug)
```

**Migration Path**:
```sql
-- Add slug column
ALTER TABLE items ADD COLUMN slug TEXT;

-- Generate slugs from existing titles
-- (Done in application code with duplicate handling)

-- Add UNIQUE constraint after slugs generated
CREATE UNIQUE INDEX idx_items_slug ON items(slug);
```

### Improvement 2: Remove Top-Level URL Field

**Change**: URL field removed from items table schema, moved to type-specific JSON data

**Rationale**:
- **Type-specific**: Only pins and some types need source URLs
- **Consistency**: All type-specific data in JSON, not mixed with core fields
- **Flexibility**: Different types can have different URL fields:
  - Pins: `source_url` (the bookmarked URL)
  - Images: `image_url` (the image file URL)
  - Sounds: `audio_url` (the audio file URL)
  - Interactives: `embed_url` (the iframe URL)
  - Videos: No direct URL (use `vimeo_id` instead)
- **Cleaner schema**: Core fields are truly universal (id, type, title, data, public, timestamps)

**Migration Path**:
```sql
-- If migrating from old schema with url column
-- For each item, move url into data.source_url (for pins) or appropriate field
UPDATE items 
SET data = json_set(
  data, 
  '$.source_url', 
  url
)
WHERE url IS NOT NULL AND type = 'pin';

-- Then drop url column (SQLite requires table recreation)
```

### Improvement 2: Consistent Visibility Field

**Change**: Collections now use `public` boolean (0/1) instead of `visibility` text ('public'/'private')

**Rationale**:
- **Consistency**: Items already use `public` boolean - same pattern everywhere
- **Simplicity**: Boolean is simpler than text enum (fewer edge cases)
- **Performance**: Integer comparison faster than string comparison
- **Queries**: `WHERE public = 1` works for both items and collections

**Migration Path**:
```sql
-- If migrating from old schema with visibility TEXT
ALTER TABLE collections ADD COLUMN public BOOLEAN DEFAULT 0;
UPDATE collections SET public = 1 WHERE visibility = 'public';
UPDATE collections SET public = 0 WHERE visibility = 'private';
-- Then drop visibility column
```

### Improvement 2: Consistent Visibility Field

**Change**: Collections can now be tagged (via `data.tags` array)

**Rationale**:
- **Meta-organization**: Organize collections themselves (e.g., "2024 projects", "portfolio pieces")
- **Searchable**: Same search system works for items and collections
- **Consistency**: Same tagging pattern as items
- **Use cases**:
  - Tag collections by year: `["2024", "2025"]`
  - Tag by purpose: `["portfolio", "research", "archive"]`
  - Tag by status: `["active", "completed", "draft"]`

### Improvement 4: Related Collections

**Change**: Collections can reference other collections (via `data.related_collections` array)

**Rationale**:
- **Navigation**: Build "see also" links between thematic areas
- **Hierarchies**: Express relationships without nested structures
- **Flexibility**: Many-to-many relationships (collection can have multiple related collections)
- **Use cases**:
  - Series: "Volume 1" → ["Volume 2", "Volume 3"]
  - Themes: "Electronic Music" → ["Synthesis", "Live Performance", "Production"]
  - Context: "2024 Work" → ["Client Projects", "Personal Experiments"]

**Implementation**:
```javascript
// Get collection with related collections
const collection = db.prepare('SELECT * FROM collections WHERE id = ?').get(1);
const data = JSON.parse(collection.data || '{}');
const relatedIds = data.related_collections || [];

// Fetch related collections (only public in Show mode)
if (relatedIds.length > 0) {
  const related = db.prepare(
    `SELECT * FROM collections 
     WHERE id IN (${relatedIds.map(() => '?').join(',')}) 
     AND public = 1`
  ).all(...relatedIds);
}
```

---

## Migration Order

Migrations must be run in this order (dependencies):

```
001-create-items-table.sql          (No dependencies)
002-create-collections-table.sql    (No dependencies)
003-create-positions-table.sql      (Depends on: 001, 002)
004-create-fts-table.sql            (Depends on: 001)
```

---

## Common Query Patterns

### Get Item by Slug (for URL routing)

```sql
SELECT * FROM items
WHERE slug = ? AND public = 1;
```

### Get All Public Items of a Type

```sql
SELECT * FROM items
WHERE type = ? AND public = 1
ORDER BY created_at DESC;
```

### Get Collection Items (with tag query evaluation)

```javascript
// Step 1: Get collection
const collection = db.prepare('SELECT * FROM collections WHERE id = ?').get(collectionId);
const tagQuery = JSON.parse(collection.tag_query);

// Step 2: Get all items
const items = db.prepare('SELECT * FROM items').all();

// Step 3: Filter by tag query (in JavaScript)
const matchingItems = items.filter(item => {
  const itemData = JSON.parse(item.data);
  const tags = itemData.tags || [];
  return evaluateTagQuery(tags, tagQuery);
});
```

### Get Collection Items with Positions

```sql
SELECT i.*, cp.x, cp.y, cp.z_index
FROM items i
JOIN collection_positions cp ON cp.item_id = i.id
WHERE cp.collection_id = ?
ORDER BY cp.z_index ASC;
```

### Full-Text Search

```sql
SELECT i.*, bm25(items_fts) AS rank
FROM items i
JOIN items_fts ON items_fts.rowid = i.id
WHERE items_fts MATCH ?
  AND i.public = 1
ORDER BY rank
LIMIT 100;
```

### Get Related Work

```javascript
// Get item
const item = db.prepare('SELECT * FROM items WHERE id = ?').get(itemId);
const itemData = JSON.parse(item.data);
const relatedIds = itemData.related_work || [];

// Get related items
if (relatedIds.length > 0) {
  const placeholders = relatedIds.map(() => '?').join(',');
  const relatedItems = db.prepare(
    `SELECT * FROM items WHERE id IN (${placeholders}) AND public = 1`
  ).all(...relatedIds);
}
```

### Build-Time Public Collections Query

```sql
SELECT * FROM collections
WHERE public = 1
ORDER BY name ASC;
```

### Get Related Collections

```javascript
// Get collection
const collection = db.prepare('SELECT * FROM collections WHERE id = ?').get(collectionId);
const collectionData = JSON.parse(collection.data || '{}');
const relatedIds = collectionData.related_collections || [];

// Get related collections
if (relatedIds.length > 0) {
  const placeholders = relatedIds.map(() => '?').join(',');
  const relatedCollections = db.prepare(
    `SELECT * FROM collections WHERE id IN (${placeholders}) AND public = 1`
  ).all(...relatedIds);
}
```

### Search Collections by Tag

```javascript
// Get all public collections
const collections = db.prepare('SELECT * FROM collections WHERE public = 1').all();

// Filter by collection tag
const taggedCollections = collections.filter(collection => {
  const collectionData = JSON.parse(collection.data || '{}');
  const tags = collectionData.tags || [];
  return tags.includes('research'); // or any tag query
});
```

---

## Data Validation Rules

### Items Table

- `type`: Must be one of 8 valid types
- `title`: Required, non-empty string
- `slug`: Required, unique, lowercase alphanumeric with hyphens (`^[a-z0-9-]+$`)
  - Auto-generated from title on creation (can be manually edited)
  - Must be unique across all items
- `data`: Must be valid JSON conforming to type-specific schema
  - All types: Can include `tags`, `description`, `notes`, `related_work`
  - Pins: Should include `source_url` (the bookmarked URL)
  - Other types: URL fields in type-specific structure (e.g., `image_url`, `audio_url`, `embed_url`)
- `public`: Boolean (0 or 1)
- `created_at`, `updated_at`: ISO 8601 timestamp strings

### Collections Table

- `name`: Required, non-empty string
- `slug`: Required, unique, lowercase alphanumeric with hyphens (`^[a-z0-9-]+$`)
- `tag_query`: Must be valid JSON AST (validated by `validateTagQueryAST()`)
- `public`: Boolean (0 or 1) - **consistent with items table**
- `sort_order`: Must be 'manual', 'date', or 'alpha'
- `data`: If present, must be valid JSON with optional fields:
  - `tags`: Array of strings (collection tags)
  - `related_collections`: Array of integers (collection IDs)
  - `viewport_state`: Object with `{x, y, scale}`

### Collection Positions Table

- `collection_id`: Must reference valid collection
- `item_id`: Must reference valid item
- `x`, `y`: Any real number (infinite canvas)
- `z_index`: Integer (default 0)

---

## Export/Import Schema

### Export Format

```json
{
  "version": "1.0.0",
  "exported_at": "2025-10-26T10:00:00Z",
  "items": [
    {
      "id": 1,
      "type": "video",
      "title": "My Video",
      "data": {
        "vimeo_id": "123456",
        "duration": 180,
        "thumbnail": "https://...",
        "tags": ["music", "live"],
        "description": "Performance video..."
      },
      "public": true,
      "created_at": "2025-10-20T12:00:00Z",
      "updated_at": "2025-10-25T14:30:00Z"
    },
    {
      "id": 2,
      "type": "pin",
      "title": "Interesting Article",
      "data": {
        "source_url": "https://example.com/article",
        "source": "web",
        "tags": ["research", "reading"]
      },
      "public": false,
      "created_at": "2025-10-21T10:00:00Z",
      "updated_at": "2025-10-21T10:00:00Z"
    }
  ],
  "collections": [
    {
      "id": 1,
      "name": "Music",
      "slug": "music",
      "description": "My music collection",
      "tag_query": { "type": "tag", "value": "music" },
      "data": {
        "tags": ["portfolio", "2024"],
        "related_collections": [2, 5],
        "viewport_state": { "x": 0, "y": 0, "scale": 1.0 }
      },
      "public": true,
      "sort_order": "manual",
      "created_at": "2025-10-15T10:00:00Z",
      "updated_at": "2025-10-20T11:00:00Z"
    }
  ],
  "collection_positions": [
    {
      "collection_id": 1,
      "item_id": 1,
      "x": 100.5,
      "y": 200.0,
      "z_index": 0
    }
  ]
}
```

---

## Performance Considerations

### Query Optimization

**Avoid**:
```sql
-- Slow: JSON extraction in WHERE clause
SELECT * FROM items WHERE json_extract(data, '$.tags') LIKE '%music%';
```

**Prefer**:
```sql
-- Fast: Use FTS index for tag search
SELECT i.* FROM items i
JOIN items_fts ON items_fts.rowid = i.id
WHERE items_fts.tags MATCH 'music';
```

### Batch Operations

For bulk inserts (e.g., importing 1000+ items), use transactions:

```javascript
const db = new Database('mattfisher.db');
db.exec('BEGIN TRANSACTION');

const insertStmt = db.prepare(`
  INSERT INTO items (type, title, url, data, public)
  VALUES (?, ?, ?, ?, ?)
`);

items.forEach(item => {
  insertStmt.run(item.type, item.title, item.url, JSON.stringify(item.data), item.public);
});

db.exec('COMMIT');
```

### Index Maintenance

FTS index is maintained automatically via triggers. To rebuild manually:

```sql
INSERT INTO items_fts(items_fts) VALUES('rebuild');
```

---

## Security & Privacy

### Privacy Enforcement

**Build-Time**: VitePress data loaders MUST filter private data:

```javascript
// Show mode data loader (correct)
export default {
  async load() {
    const db = new Database('mattfisher.db');
    const items = db.prepare('SELECT * FROM items WHERE public = 1').all();
    return items;
  }
};
```

**Verification Script** (`scripts/verify-privacy.sh`):

```bash
#!/bin/bash
# Post-build verification: ensure no private data in dist/

if grep -r "public.*0" dist/ || grep -r "private" dist/; then
  echo "ERROR: Private data found in build!"
  exit 1
else
  echo "✓ Privacy verification passed"
fi
```

### SQL Injection Prevention

Always use parameterized queries:

```javascript
// UNSAFE (SQL injection)
const items = db.prepare(`SELECT * FROM items WHERE title = '${userInput}'`).all();

// SAFE (parameterized)
const items = db.prepare('SELECT * FROM items WHERE title = ?').all(userInput);
```

---

## Maintenance

### Backup Strategy

**Daily backups** (automated via cron):

```bash
#!/bin/bash
# scripts/backup-db.sh

DATE=$(date +%Y-%m-%d)
cp data/mattfisher.db "backups/mattfisher-$DATE.db"

# Keep last 30 days
find backups/ -name "mattfisher-*.db" -mtime +30 -delete
```

### Database Size Monitoring

```sql
-- Check database size
SELECT page_count * page_size / 1024 / 1024 AS size_mb
FROM pragma_page_count(), pragma_page_size();

-- Check table sizes
SELECT name, SUM(pgsize) / 1024 / 1024 AS size_mb
FROM dbstat
GROUP BY name
ORDER BY size_mb DESC;
```

### Vacuum (Defragmentation)

Run periodically to reclaim space:

```sql
VACUUM;
```

---

## Testing Database Schema

### Unit Tests (Vitest)

```javascript
// tests/unit/schema.test.js
import Database from 'better-sqlite3';

describe('Database Schema', () => {
  let db;

  beforeEach(() => {
    db = new Database(':memory:');
    // Run migrations
    runMigrations(db);
  });

  afterEach(() => {
    db.close();
  });

  test('items table enforces type constraint', () => {
    expect(() => {
      db.prepare(`INSERT INTO items (type, title, data) VALUES ('invalid', 'Test', '{}')`).run();
    }).toThrow(/CHECK constraint failed/);
  });

  test('collections slug must be unique', () => {
    db.prepare(`INSERT INTO collections (name, slug, tag_query) VALUES ('Test', 'test', '{}')`).run();
    
    expect(() => {
      db.prepare(`INSERT INTO collections (name, slug, tag_query) VALUES ('Test2', 'test', '{}')`).run();
    }).toThrow(/UNIQUE constraint failed/);
  });

  test('cascade delete removes positions', () => {
    // Create item and collection
    db.prepare(`INSERT INTO items (id, type, title, data) VALUES (1, 'video', 'Test', '{}')`).run();
    db.prepare(`INSERT INTO collections (id, name, slug, tag_query) VALUES (1, 'Test', 'test', '{}')`).run();
    db.prepare(`INSERT INTO collection_positions (collection_id, item_id, x, y) VALUES (1, 1, 0, 0)`).run();

    // Delete collection
    db.prepare('DELETE FROM collections WHERE id = 1').run();

    // Verify position deleted
    const positions = db.prepare('SELECT * FROM collection_positions WHERE collection_id = 1').all();
    expect(positions).toHaveLength(0);
  });
});
```

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-10-26 | Initial schema (items, collections, positions, FTS) |

---

**Document Maintenance**: Update this document when:
- New tables are added
- Schema changes occur
- New content types added to items
- Query patterns change

**Authoritative Source**: This document overrides any conflicting schema definitions in individual spec documents.

**Version**: 1.0.0  
**Last Updated**: 2025-10-26
