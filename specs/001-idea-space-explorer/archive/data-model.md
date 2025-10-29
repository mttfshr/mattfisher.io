# Data Model: Idea-Space Explorer

**Feature**: 001-idea-space-explorer | **Date**: 2025-10-25 | **Phase**: 1 (Design)

## Entity-Relationship Diagram

```
┌─────────────────┐
│   collections   │
├─────────────────┤
│ id (PK)         │
│ name            │
│ slug  (UNIQUE)  │
│ description     │──────┐
│ tag_query (JSON)│      │
│ visibility      │      │
│ sort_order      │      │
│ viewport_state  │      │
│ created_at      │      │
│ updated_at      │      │
└─────────────────┘      │
         │               │
         │ 1             │
         │               │
         │ *             │ *
┌─────────────────────────────┐
│   collection_positions      │
├─────────────────────────────┤
│ collection_id (PK, FK)      │
│ item_id (PK, FK)            │
│ x                           │
│ y                           │
│ z_index                     │
└─────────────────────────────┘
         │
         │ *
         │
         │ 1
┌─────────────────┐
│      items      │
├─────────────────┤
│ id (PK)         │
│ type            │──┐
│ title           │  │
│ url             │  │
│ data (JSON)     │  │  Contains: tags[], notes, thumbnail, etc.
│ created_at      │  │
│ updated_at      │  │
└─────────────────┘  │
         │           │
         │ *         │
         │           │
         │ 1         │
┌─────────────────┐  │
│   items_fts     │  │  FTS5 virtual table for full-text search
├─────────────────┤  │
│ rowid (→item.id)│  │
│ title           │  │
│ notes           │  │
│ tags            │  │
└─────────────────┘  │
                     │
                     │
┌─────────────────┐  │
│     videos      │  │
├─────────────────┤  │
│ id (PK)         │  │
│ title           │  │
│ vimeo_id        │  │
│ visibility      │  │
│ related_ideas   │──┘  JSON array of item IDs
│ created_at      │
│ updated_at      │
└─────────────────┘
```

## Entity Definitions

### 1. `collections`

**Purpose**: Tag-based groupings of items with spatial canvas presentation. Collections are saved tag searches that define which items belong to them.

**Schema**:
```sql
CREATE TABLE collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  tag_query TEXT NOT NULL,  -- JSON AST for boolean tag expressions
  visibility TEXT NOT NULL CHECK(visibility IN ('public', 'private')) DEFAULT 'private',
  sort_order TEXT CHECK(sort_order IN ('manual', 'date', 'alpha')) DEFAULT 'manual',
  viewport_state TEXT,  -- JSON: {x: number, y: number, scale: number}
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_collections_visibility ON collections(visibility);
CREATE INDEX idx_collections_slug ON collections(slug);
```

**Fields**:
- `id`: Primary key
- `name`: Display name for collection (e.g., "Music Research")
- `slug`: URL-safe identifier (e.g., "music-research") for /collections/[slug] pages
- `description`: Optional long-form description (nullable)
- `tag_query`: JSON AST representing boolean tag expression (see Tag Query Format below)
- `visibility`: `'public'` (appears in Show mode) or `'private'` (Create mode only)
- `sort_order`: How items should be sorted in non-spatial views (`'manual'` default for canvas)
- `viewport_state`: JSON storing pan/zoom state: `{"x": 0, "y": 0, "scale": 1.0}`
- `created_at`, `updated_at`: Timestamps

**Validation Rules**:
- `name` must not be empty
- `slug` must match pattern `^[a-z0-9-]+$` (lowercase, numbers, hyphens)
- `tag_query` must be valid JSON conforming to Tag Query AST schema
- `visibility` must be `'public'` or `'private'`

**State Transitions**:
1. Created with `visibility = 'private'` by default
2. User can toggle to `'public'` to include in Show mode build
3. Deleted → CASCADE deletes all `collection_positions` entries

---

### 2. `items`

**Purpose**: Individual content pieces (pins, workbook items, log entries, notes) that can be spatially arranged within collections.

**Schema**:
```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK(type IN ('pin', 'workbook', 'log', 'note')),
  title TEXT NOT NULL,
  url TEXT,  -- For pins (bookmarks); nullable for other types
  data TEXT NOT NULL,  -- JSON column: {tags: string[], notes: string, thumbnail: string, ...}
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_items_type ON items(type);
```

**Fields**:
- `id`: Primary key
- `type`: Item category (`'pin'`, `'workbook'`, `'log'`, `'note'`)
- `title`: Display title (always required)
- `url`: Source URL for pins; nullable for creative work/notes
- `data`: JSON column with type-specific fields (see Data JSON Structure below)
- `created_at`, `updated_at`: Timestamps

**Data JSON Structure**:
```json
{
  "tags": ["#music", "#synthesis", "#learning"],  // Always present
  "notes": "Optional markdown notes...",          // Nullable
  "thumbnail": "https://example.com/thumb.jpg",   // Nullable
  // Type-specific fields:
  "vimeo_id": "123456789",      // For workbook items (videos)
  "audio_url": "...",            // For workbook items (audio)
  "published_date": "2025-10-25" // For log entries
}
```

**Validation Rules**:
- `type` must be one of `'pin'`, `'workbook'`, `'log'`, `'note'`
- `title` must not be empty
- `data` must be valid JSON
- `data.tags` must be array of strings starting with `#`

**State Transitions**:
1. Created → assigned to collections via tag matching (automatic)
2. Tags modified → collection membership recalculated
3. Deleted → CASCADE deletes `collection_positions` and FTS entries

---

### 3. `collection_positions`

**Purpose**: Stores spatial coordinates (x, y) for each item within each collection. Same item can have different positions in different collections.

**Schema**:
```sql
CREATE TABLE collection_positions (
  collection_id INTEGER NOT NULL,
  item_id INTEGER NOT NULL,
  x REAL NOT NULL,
  y REAL NOT NULL,
  z_index INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (collection_id, item_id),
  FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

CREATE INDEX idx_collection_positions_collection ON collection_positions(collection_id);
CREATE INDEX idx_collection_positions_item ON collection_positions(item_id);
```

**Fields**:
- `collection_id`: Foreign key to `collections.id`
- `item_id`: Foreign key to `items.id`
- `x`, `y`: Spatial coordinates on infinite canvas (floating point)
- `z_index`: Stacking order for overlapping items (higher = on top)

**Validation Rules**:
- `collection_id` and `item_id` must both exist (foreign key constraints)
- `x` and `y` can be any real number (canvas is infinite)
- `z_index` defaults to 0; higher values render on top

**State Transitions**:
1. Created when item is first positioned in collection (manual drag or auto-placement)
2. Updated when item is dragged to new position
3. Deleted when item is removed from collection or either entity is deleted (CASCADE)

---

### 4. `items_fts` (FTS5 Virtual Table)

**Purpose**: Full-text search index over item titles, notes, and tags for <500ms search latency.

**Schema**:
```sql
CREATE VIRTUAL TABLE items_fts USING fts5(
  title,
  notes,
  tags,
  content='items',
  content_rowid='id',
  tokenize='porter unicode61'
);

-- Triggers to keep FTS index synchronized:
CREATE TRIGGER items_fts_insert AFTER INSERT ON items BEGIN
  INSERT INTO items_fts(rowid, title, notes, tags)
  VALUES (
    new.id,
    new.title,
    json_extract(new.data, '$.notes'),
    (SELECT group_concat(value, ' ') FROM json_each(new.data, '$.tags'))
  );
END;

CREATE TRIGGER items_fts_update AFTER UPDATE ON items BEGIN
  UPDATE items_fts
  SET title = new.title,
      notes = json_extract(new.data, '$.notes'),
      tags = (SELECT group_concat(value, ' ') FROM json_each(new.data, '$.tags'))
  WHERE rowid = new.id;
END;

CREATE TRIGGER items_fts_delete AFTER DELETE ON items BEGIN
  DELETE FROM items_fts WHERE rowid = old.id;
END;
```

**Fields** (virtual):
- `rowid`: Maps to `items.id`
- `title`: From `items.title`
- `notes`: Extracted from `items.data.notes`
- `tags`: Concatenated from `items.data.tags` array

**Usage**:
```sql
-- Search for "modular synthesis":
SELECT i.*, bm25(items_fts) AS rank
FROM items i
JOIN items_fts ON items_fts.rowid = i.id
WHERE items_fts MATCH 'modular synthesis'
ORDER BY rank
LIMIT 100;
```

---

### 5. `videos`

**Purpose**: Video content (Vimeo-hosted) with links to related idea items for contextual presentation in Show mode.

**Schema**:
```sql
CREATE TABLE videos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  vimeo_id TEXT NOT NULL UNIQUE,
  visibility TEXT NOT NULL CHECK(visibility IN ('public', 'private')) DEFAULT 'private',
  related_ideas TEXT,  -- JSON array of item IDs: [1, 3, 5]
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_videos_visibility ON videos(visibility);
CREATE INDEX idx_videos_vimeo_id ON videos(vimeo_id);
```

**Fields**:
- `id`: Primary key
- `title`: Display title
- `vimeo_id`: Vimeo video identifier (e.g., "123456789")
- `visibility`: `'public'` or `'private'` (same semantics as collections)
- `related_ideas`: JSON array of `items.id` references
- `created_at`, `updated_at`: Timestamps

**Validation Rules**:
- `title` must not be empty
- `vimeo_id` must be unique, non-empty
- `related_ideas` must be valid JSON array of integers
- `visibility` must be `'public'` or `'private'`

**Relationships**:
- `related_ideas` is a JSON array (not enforced foreign keys) to allow flexibility
- Show mode build validates that related items exist and are in public collections

---

## Tag Query Format (AST)

Collections use boolean tag expressions stored as Abstract Syntax Trees in the `tag_query` JSON field.

**Grammar**:
```
Expression := Tag | AndExpr | OrExpr | NotExpr
Tag        := {"type": "tag", "value": "#tagname"}
AndExpr    := {"operator": "AND", "operands": [Expression, ...]}
OrExpr     := {"operator": "OR", "operands": [Expression, ...]}
NotExpr    := {"operator": "NOT", "operand": Expression}
```

**Examples**:

Simple (single tag):
```json
{"type": "tag", "value": "#music"}
```

AND (items must have both tags):
```json
{
  "operator": "AND",
  "operands": [
    {"type": "tag", "value": "#music"},
    {"type": "tag", "value": "#jazz"}
  ]
}
```

Complex nested (music AND NOT classical) OR (art AND (abstract OR modern)):
```json
{
  "operator": "OR",
  "operands": [
    {
      "operator": "AND",
      "operands": [
        {"type": "tag", "value": "#music"},
        {"operator": "NOT", "operand": {"type": "tag", "value": "#classical"}}
      ]
    },
    {
      "operator": "AND",
      "operands": [
        {"type": "tag", "value": "#art"},
        {
          "operator": "OR",
          "operands": [
            {"type": "tag", "value": "#abstract"},
            {"type": "tag", "value": "#modern"}
          ]
        }
      ]
    }
  ]
}
```

**Evaluation Algorithm** (JavaScript):
```javascript
function matchesTagQuery(itemTags, queryAST) {
  if (queryAST.type === 'tag') {
    return itemTags.includes(queryAST.value);
  }
  if (queryAST.operator === 'AND') {
    return queryAST.operands.every(op => matchesTagQuery(itemTags, op));
  }
  if (queryAST.operator === 'OR') {
    return queryAST.operands.some(op => matchesTagQuery(itemTags, op));
  }
  if (queryAST.operator === 'NOT') {
    return !matchesTagQuery(itemTags, queryAST.operand);
  }
  throw new Error(`Invalid query AST: ${JSON.stringify(queryAST)}`);
}
```

---

## Common Queries

### Get all items in a collection (with positions)
```sql
SELECT i.*, cp.x, cp.y, cp.z_index
FROM items i
JOIN collection_positions cp ON cp.item_id = i.id
WHERE cp.collection_id = ?
ORDER BY cp.z_index ASC;
```

### Get items matching tag query (for collection auto-population)
Performed in JavaScript after fetching all items:
```javascript
const items = db.prepare('SELECT * FROM items').all();
const matchingItems = items.filter(item => {
  const tags = JSON.parse(item.data).tags;
  return matchesTagQuery(tags, collection.tag_query);
});
```

### Get viewport-visible items (spatial query)
```sql
SELECT i.*, cp.x, cp.y, cp.z_index
FROM items i
JOIN collection_positions cp ON cp.item_id = i.id
WHERE cp.collection_id = ?
  AND cp.x BETWEEN ? AND ?  -- viewport x range
  AND cp.y BETWEEN ? AND ?  -- viewport y range
ORDER BY cp.z_index ASC;
```

### Full-text search
```sql
SELECT i.*, bm25(items_fts) AS rank
FROM items i
JOIN items_fts ON items_fts.rowid = i.id
WHERE items_fts MATCH ?  -- user search query
ORDER BY rank
LIMIT 100;
```

### Build-time public collections query
```sql
SELECT * FROM collections WHERE visibility = 'public';
```

---

## Migration Strategy

Since this is a new feature (001), no migration needed. Initial schema creation handled by setup scripts.

**Setup SQL** (`scripts/db-setup.sql`):
```sql
-- Run on first dev environment setup
PRAGMA foreign_keys = ON;

-- Create tables in dependency order
-- 1. items (no dependencies)
-- 2. collections (no dependencies)
-- 3. collection_positions (depends on items, collections)
-- 4. items_fts (virtual table, depends on items)
-- 5. videos (no dependencies, references items via JSON)

-- Seed with example data for testing
INSERT INTO items (...) VALUES (...);
INSERT INTO collections (...) VALUES (...);
-- etc.
```

---

## Data Constraints & Integrity

**Referential Integrity**:
- `collection_positions.collection_id` → `collections.id` (CASCADE on delete)
- `collection_positions.item_id` → `items.id` (CASCADE on delete)
- `videos.related_ideas` → `items.id` (soft reference via JSON, validated at build time)

**Business Logic Constraints**:
- Collections default to `visibility = 'private'` (Principle III: explicit public/private)
- Tag queries must be valid AST (validated before save)
- Viewport state must be valid JSON `{x, y, scale}` (validated before save)
- Item tags must start with `#` (validated in UI and on import)

**Performance Constraints**:
- FTS5 index automatically maintained via triggers (no manual sync needed)
- Spatial queries use BETWEEN for viewport filtering (efficient on indexed x/y)
- Collection visibility indexed for fast build-time filtering

---

## Export/Import Schema

See [research.md](./research.md#q4-exportimport-format) for detailed JSON schema.

**Version Compatibility**:
- Export includes `"version": "1.0.0"` field
- Import validates version matches expected schema
- Future schema changes increment version; import provides migration warnings

**Data Fidelity**:
- All fields exported (including JSON columns fully expanded)
- IDs preserved to maintain references (positions, related ideas)
- Timestamps preserved
- Viewport state, z-index, all metadata included

**Import Validation**:
- Check version compatibility
- Validate required fields (name, type, tag_query structure)
- Check foreign key consistency (item_id exists before creating position)
- Report errors with entity type and line number for manual correction
