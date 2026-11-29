# Data Model: Multi-Type Creative Work

**Feature**: 010-multi-type-creative-work | **Phase**: 1 (Design)

## Overview

This feature extends the existing `items` table to support six types of creative work. All types share common metadata (title, tags, public/private) with type-specific fields stored in JSON `data` column. No new tables required.

---

## Entities

### 1. Items (Extended)

**Purpose**: Unified storage for all creative work types

**Table**: `items` (existing table, extended with `type` field)

**Schema**:
```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK(type IN ('video', 'image', 'sound', 'interactive', 'post', 'note')),
  title TEXT NOT NULL,
  url TEXT,  -- Optional: canonical URL or source URL (legacy field from video-only era)
  data TEXT, -- JSON: type-specific metadata + tags + description + related_work
  public BOOLEAN DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Indexes
CREATE INDEX idx_items_type ON items(type);
CREATE INDEX idx_items_public ON items(public);
CREATE INDEX idx_items_created ON items(created_at DESC);
CREATE INDEX idx_items_type_public ON items(type, public); -- For filtered Show mode queries
```

**Common Fields** (all types):
- `id`: Primary key
- `type`: Creative work type (video | image | sound | interactive | post | note)
- `title`: Display title
- `url`: Optional canonical/source URL (for backwards compatibility with existing videos)
- `public`: Visibility flag (0 = Create mode only, 1 = Show mode)
- `created_at`: Creation timestamp
- `updated_at`: Last modified timestamp

**JSON Data Column** (common across all types):
```javascript
{
  // Common metadata (all types)
  "tags": ["music", "experimental"],
  "description": "Markdown description of this work",
  "related_work": [42, 99, 101], // Array of item IDs (cross-type relationships)
  "notes": "Private notes for Create mode only",

  // Type-specific fields below (varies by type)
  // ...
}
```

---

### 2. Type-Specific Metadata

#### Video

**JSON Schema**:
```javascript
{
  "tags": ["video", "music"],
  "description": "Performance video from 2024",
  "related_work": [12, 34],
  "notes": "Recorded at venue X",

  // Video-specific
  "vimeo_id": "123456789",
  "duration": 180, // seconds
  "thumbnail": "https://i.vimeocdn.com/video/123_640.jpg",
  "platform": "vimeo" // or "youtube", future-proofing
}
```

**Validation Rules**:
- `vimeo_id`: Required, numeric string
- `duration`: Required, positive integer (seconds)
- `thumbnail`: Required, valid URL
- `platform`: Optional, defaults to "vimeo"

**Presentation** (Show mode):
- Detail page: Vimeo iframe embed with full-screen controls
- Grid: Thumbnail with play icon overlay, duration badge
- Type indicator: Video icon (▶)

---

#### Image

**JSON Schema**:
```javascript
{
  "tags": ["photography", "landscape"],
  "description": "Sunset at Point Reyes",
  "related_work": [7],
  "notes": "Shot with Canon 5D",

  // Image-specific
  "image_url": "https://cdn.example.com/images/sunset.jpg",
  "width": 1920,
  "height": 1080,
  "alt_text": "Golden hour sunset over coastal cliffs"
}
```

**Validation Rules**:
- `image_url`: Required, valid URL (HTTPS preferred)
- `width`: Required, positive integer (pixels)
- `height`: Required, positive integer (pixels)
- `alt_text`: Required for accessibility

**Presentation** (Show mode):
- Detail page: Full-size image with photoswipe lightbox on click
- Grid: Thumbnail with aspect-ratio-preserved cropping
- Type indicator: Image icon (🖼️)

---

#### Sound Clip

**JSON Schema**:
```javascript
{
  "tags": ["ambient", "field-recording"],
  "description": "Rain sounds recorded in forest",
  "related_work": [],
  "notes": "Recorded with Zoom H5",

  // Sound-specific
  "audio_url": "https://cdn.example.com/audio/rain.mp3",
  "duration": 240, // seconds
  "waveform_url": "https://cdn.example.com/waveforms/rain.json" // optional
}
```

**Validation Rules**:
- `audio_url`: Required, valid URL (MP3, OGG, or WAV)
- `duration`: Required, positive integer (seconds)
- `waveform_url`: Optional, valid URL (JSON format for waveform visualization)

**Presentation** (Show mode):
- Detail page: Audio player with play/pause, scrubber, time display, volume control
- Grid: Waveform thumbnail (if waveform_url provided) or audio icon with duration
- Type indicator: Audio icon (🔊)

**Waveform JSON Format** (optional):
```json
{
  "samples": [0.2, 0.5, 0.8, 0.6, ...], // Normalized amplitude values (0-1)
  "sample_rate": 100 // Samples per second
}
```

---

#### Interactive

**JSON Schema**:
```javascript
{
  "tags": ["generative", "p5js"],
  "description": "Generative art sketch using Perlin noise",
  "related_work": [15, 16],
  "notes": "Created for Art+Tech exhibition",

  // Interactive-specific
  "embed_url": "https://editor.p5js.org/user/full/abc123",
  "thumbnail": "https://cdn.example.com/thumbs/sketch.png",
  "interaction_type": "p5.js", // or "webgl", "svg", "canvas", "iframe"
  "width": 800, // optional: preferred embed width
  "height": 600 // optional: preferred embed height
}
```

**Validation Rules**:
- `embed_url`: Required, valid URL (must be HTTPS for iframe embedding)
- `thumbnail`: Required, valid URL (fallback if embed fails to load)
- `interaction_type`: Required, enum: p5.js | webgl | svg | canvas | iframe
- `width`/`height`: Optional, positive integers (defaults to responsive sizing)

**Presentation** (Show mode):
- Detail page: iframe embed with sandbox permissions (allow-scripts, allow-same-origin)
- Grid: Static thumbnail with interaction type badge
- Type indicator: Interactive icon (⚡)

**Iframe Sandbox Permissions**:
```html
<iframe
  src="embed_url"
  sandbox="allow-scripts allow-same-origin allow-popups"
  allow="accelerometer; gyroscope; microphone; camera"
  loading="lazy"
></iframe>
```

---

#### Post

**JSON Schema**:
```javascript
{
  "tags": ["writing", "process"],
  "description": "", // Not used for posts (content field contains full text)
  "related_work": [3, 4, 5],
  "notes": "Draft written on 2025-10-20",

  // Post-specific
  "content": "# Markdown Title\n\nPost body with **formatting**...",
  "publish_date": "2025-10-26", // ISO date string
  "excerpt": "Short preview text for grid view (first 150 chars or manual)" // optional
}
```

**Validation Rules**:
- `content`: Required, markdown text (validated for safe HTML output)
- `publish_date`: Required, ISO date string (YYYY-MM-DD)
- `excerpt`: Optional, plain text ≤150 characters (auto-generated if not provided)

**Presentation** (Show mode):
- Detail page: Rendered markdown with syntax highlighting for code blocks
- Grid: Excerpt text with "Post" badge, publish date
- Type indicator: Post icon (📝)

**Markdown Features Supported**:
- Headings (h1-h6)
- Bold, italic, strikethrough
- Links (external open in new tab)
- Lists (ordered, unordered)
- Code blocks with syntax highlighting (via highlight.js)
- Blockquotes
- Images (rendered inline if URL provided)

**Markdown NOT Supported** (security):
- Raw HTML (sanitized via DOMPurify)
- Script tags (stripped)
- Inline styles (stripped)

---

#### Note

**JSON Schema**:
```javascript
{
  "tags": ["thoughts", "research"],
  "description": "", // Not used for notes (content field contains full text)
  "related_work": [1, 2],
  "notes": "Personal note, may make public later",

  // Note-specific (identical to Post)
  "content": "# Note Title\n\nNote body...",
  "publish_date": "2025-10-26",
  "excerpt": "Brief summary of note contents"
}
```

**Validation Rules**: Same as Post

**Presentation** (Show mode): Same as Post but with "Note" badge instead of "Post"

**Difference from Post**:
- **Semantic**: Posts are polished, public-facing writing. Notes are rougher, thinking-out-loud content.
- **Visual**: Different type indicator color/icon in grid view
- **Organizational**: Users may filter by type (show only posts vs only notes)
- **Technical**: Identical data structure (could merge into single "written" type post-MVP if distinction proves unnecessary)

---

## Relationships

### Collections (Existing, No Changes)

**Purpose**: Curated groups of creative work items (any types)

**Table**: `collections` (existing, from spec 001)

**Schema**:
```sql
CREATE TABLE collections (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  tag_query TEXT NOT NULL, -- JSON: boolean AST for tag matching
  visibility TEXT DEFAULT 'private',
  data TEXT -- JSON: collection metadata
);
```

**Tag Query Example** (matches all types):
```json
{
  "operator": "AND",
  "operands": [
    { "type": "tag", "value": "music" },
    {
      "operator": "OR",
      "operands": [
        { "type": "tag", "value": "experimental" },
        { "type": "tag", "value": "ambient" }
      ]
    }
  ]
}
```

This query matches items (of any type) tagged with "music" AND ("experimental" OR "ambient").

**Collection Query Algorithm**:
```javascript
function getCollectionItems(collectionId) {
  const collection = db.prepare('SELECT * FROM collections WHERE id = ?').get(collectionId);
  const tagQuery = JSON.parse(collection.tag_query);

  const items = db.prepare('SELECT * FROM items WHERE public = 1').all();

  return items.filter(item => {
    const itemData = JSON.parse(item.data);
    const itemTags = itemData.tags || [];
    return evaluateTagQuery(itemTags, tagQuery);
  });
}

function evaluateTagQuery(itemTags, ast) {
  if (ast.type === 'tag') {
    return itemTags.includes(ast.value);
  }

  if (ast.operator === 'AND') {
    return ast.operands.every(op => evaluateTagQuery(itemTags, op));
  }

  if (ast.operator === 'OR') {
    return ast.operands.some(op => evaluateTagQuery(itemTags, op));
  }

  if (ast.operator === 'NOT') {
    return !evaluateTagQuery(itemTags, ast.operand);
  }
}
```

---

### Related Work (New)

**Purpose**: Cross-type relationships between creative work items

**Storage**: JSON array in `items.data.related_work`

**Example**:
```javascript
// Video item (id: 42)
{
  "type": "video",
  "title": "Performance Video",
  "data": {
    "related_work": [12, 34], // Links to image (12) and sound clip (34)
    "vimeo_id": "123456789",
    // ...
  }
}

// Image item (id: 12)
{
  "type": "image",
  "title": "Poster Design",
  "data": {
    "related_work": [42], // Links back to video
    "image_url": "https://...",
    // ...
  }
}
```

**Query Related Work**:
```javascript
function getRelatedWork(itemId) {
  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(itemId);
  const itemData = JSON.parse(item.data);
  const relatedIds = itemData.related_work || [];

  if (relatedIds.length === 0) return [];

  const placeholders = relatedIds.map(() => '?').join(',');
  const relatedItems = db.prepare(
    `SELECT * FROM items WHERE id IN (${placeholders}) AND public = 1`
  ).all(...relatedIds);

  return relatedItems;
}
```

**Cascade Deletion** (when item deleted):
```javascript
function deleteItem(itemId) {
  // 1. Delete the item
  db.prepare('DELETE FROM items WHERE id = ?').run(itemId);

  // 2. Remove from all related_work arrays
  const allItems = db.prepare('SELECT id, data FROM items').all();

  for (const item of allItems) {
    const data = JSON.parse(item.data);
    if (data.related_work && data.related_work.includes(itemId)) {
      data.related_work = data.related_work.filter(id => id !== itemId);
      db.prepare('UPDATE items SET data = ? WHERE id = ?')
        .run(JSON.stringify(data), item.id);
    }
  }
}
```

---

## Data Migration

### Adding Type Field to Existing Items

**Current State**: Existing `items` table stores videos only (identified by `url` or `data.vimeo_id`)

**Migration SQL**:
```sql
-- Step 1: Add type column (default to video for existing rows)
ALTER TABLE items ADD COLUMN type TEXT NOT NULL DEFAULT 'video';

-- Step 2: Update existing rows (all current items are videos)
UPDATE items SET type = 'video';

-- Step 3: Add CHECK constraint (requires table recreation in SQLite)
CREATE TABLE items_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK(type IN ('video', 'image', 'sound', 'interactive', 'post', 'note')),
  title TEXT NOT NULL,
  url TEXT,
  data TEXT,
  public BOOLEAN DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT INTO items_new SELECT * FROM items;
DROP TABLE items;
ALTER TABLE items_new RENAME TO items;

-- Step 4: Recreate indexes
CREATE INDEX idx_items_type ON items(type);
CREATE INDEX idx_items_public ON items(public);
CREATE INDEX idx_items_created ON items(created_at DESC);
CREATE INDEX idx_items_type_public ON items(type, public);

-- Step 5: Update trigger for updated_at
CREATE TRIGGER update_items_timestamp
AFTER UPDATE ON items
FOR EACH ROW
BEGIN
  UPDATE items SET updated_at = datetime('now') WHERE id = OLD.id;
END;
```

**Migration Script** (`src/db/migrations/001_add_type_field.js`):
```javascript
import Database from 'better-sqlite3';

export function up(db) {
  // Execute migration SQL above
  db.exec(`
    -- Full SQL from above
  `);

  console.log('✅ Migration 001: Added type field to items table');
}

export function down(db) {
  // Rollback: remove type field
  db.exec(`
    CREATE TABLE items_rollback AS SELECT id, title, url, data, public, created_at, updated_at FROM items;
    DROP TABLE items;
    ALTER TABLE items_rollback RENAME TO items;
  `);

  console.log('⏪ Rollback 001: Removed type field from items table');
}
```

---

## Validation Rules

### Type Registry

**Purpose**: Centralize type metadata and validation logic

**File**: `docs/.vitepress/theme/services/typeRegistry.js`

```javascript
export const TYPE_REGISTRY = {
  video: {
    label: 'Video',
    icon: '▶',
    requiredFields: ['vimeo_id', 'duration', 'thumbnail'],
    optionalFields: ['platform'],
    validate: (data) => {
      if (!data.vimeo_id || typeof data.vimeo_id !== 'string') {
        return 'Vimeo ID is required';
      }
      if (!data.duration || data.duration <= 0) {
        return 'Duration must be positive';
      }
      if (!data.thumbnail || !isValidUrl(data.thumbnail)) {
        return 'Valid thumbnail URL is required';
      }
      return null; // Valid
    }
  },

  image: {
    label: 'Image',
    icon: '🖼️',
    requiredFields: ['image_url', 'width', 'height', 'alt_text'],
    optionalFields: [],
    validate: (data) => {
      if (!data.image_url || !isValidUrl(data.image_url)) {
        return 'Valid image URL is required';
      }
      if (!data.width || data.width <= 0 || !data.height || data.height <= 0) {
        return 'Valid dimensions required';
      }
      if (!data.alt_text || data.alt_text.trim() === '') {
        return 'Alt text is required for accessibility';
      }
      return null;
    }
  },

  sound: {
    label: 'Sound Clip',
    icon: '🔊',
    requiredFields: ['audio_url', 'duration'],
    optionalFields: ['waveform_url'],
    validate: (data) => {
      if (!data.audio_url || !isValidUrl(data.audio_url)) {
        return 'Valid audio URL is required';
      }
      if (!data.duration || data.duration <= 0) {
        return 'Duration must be positive';
      }
      return null;
    }
  },

  interactive: {
    label: 'Interactive',
    icon: '⚡',
    requiredFields: ['embed_url', 'thumbnail', 'interaction_type'],
    optionalFields: ['width', 'height'],
    validate: (data) => {
      if (!data.embed_url || !isValidUrl(data.embed_url)) {
        return 'Valid embed URL is required';
      }
      if (!data.embed_url.startsWith('https://')) {
        return 'Embed URL must be HTTPS for security';
      }
      if (!data.thumbnail || !isValidUrl(data.thumbnail)) {
        return 'Valid thumbnail URL is required';
      }
      const validTypes = ['p5.js', 'webgl', 'svg', 'canvas', 'iframe'];
      if (!validTypes.includes(data.interaction_type)) {
        return `Interaction type must be one of: ${validTypes.join(', ')}`;
      }
      return null;
    }
  },

  post: {
    label: 'Post',
    icon: '📝',
    requiredFields: ['content', 'publish_date'],
    optionalFields: ['excerpt'],
    validate: (data) => {
      if (!data.content || data.content.trim() === '') {
        return 'Content is required';
      }
      if (!data.publish_date || !isValidDate(data.publish_date)) {
        return 'Valid publish date (YYYY-MM-DD) is required';
      }
      return null;
    }
  },

  note: {
    label: 'Note',
    icon: '📝',
    requiredFields: ['content', 'publish_date'],
    optionalFields: ['excerpt'],
    validate: (data) => {
      // Same as post
      return TYPE_REGISTRY.post.validate(data);
    }
  }
};

function isValidUrl(str) {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidDate(str) {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(str)) return false;

  const date = new Date(str);
  return !isNaN(date.getTime());
}
```

---

## Example Queries

### Get All Public Items of Specific Type

```sql
SELECT * FROM items
WHERE type = 'image' AND public = 1
ORDER BY created_at DESC;
```

### Get Mixed-Type Collection

```sql
-- Step 1: Get collection tag rules
SELECT tag_query FROM collections WHERE slug = 'mixed-showcase';

-- Step 2: Get all public items, filter by tag rules in application layer
SELECT * FROM items WHERE public = 1;

-- Step 3: Evaluate tag query AST for each item (JavaScript)
```

### Get Related Work Across Types

```sql
-- Get video (id: 42) with related work (image: 12, sound: 34)
SELECT * FROM items WHERE id IN (12, 34) AND public = 1;
```

### Search Across All Types

```sql
-- Full-text search in title and data column
SELECT * FROM items
WHERE public = 1
  AND (
    title LIKE '%nature%'
    OR data LIKE '%nature%'
  )
ORDER BY created_at DESC;
```

**Performance**: For 500+ items, create FTS (full-text search) virtual table:
```sql
CREATE VIRTUAL TABLE items_fts USING fts5(id, title, data, content=items);

-- Populate FTS table
INSERT INTO items_fts SELECT id, title, data FROM items;

-- Fast full-text search
SELECT items.* FROM items
JOIN items_fts ON items.id = items_fts.id
WHERE items_fts MATCH 'nature'
  AND items.public = 1;
```

---

## Export Format

### Full Export (All Types)

```json
{
  "version": "2.0.0",
  "exported_at": "2025-10-26T14:30:00Z",
  "items": [
    {
      "id": 1,
      "type": "video",
      "title": "Performance Video",
      "url": null,
      "public": true,
      "created_at": "2025-01-15T10:00:00Z",
      "updated_at": "2025-01-20T14:30:00Z",
      "data": {
        "vimeo_id": "123456789",
        "duration": 180,
        "thumbnail": "https://...",
        "tags": ["music", "live"],
        "description": "...",
        "related_work": [2, 3]
      }
    },
    {
      "id": 2,
      "type": "image",
      "title": "Poster Design",
      "url": null,
      "public": true,
      "created_at": "2025-01-10T12:00:00Z",
      "updated_at": "2025-01-10T12:00:00Z",
      "data": {
        "image_url": "https://...",
        "width": 1920,
        "height": 1080,
        "alt_text": "...",
        "tags": ["design"],
        "description": "...",
        "related_work": [1]
      }
    }
  ],
  "collections": [
    {
      "id": 1,
      "name": "Music Work",
      "slug": "music-work",
      "tag_query": { "type": "tag", "value": "music" },
      "visibility": "public",
      "data": {}
    }
  ]
}
```

**Import**: Reconstructs exact database state including all types and relationships.

---

## Summary

- **Single table**: `items` extended with `type` field (no new tables)
- **6 types**: video, image, sound, interactive, post, note
- **Common metadata**: title, tags, public/private, created_at, updated_at
- **Type-specific metadata**: JSON `data` column (flexible schema per type)
- **Collections**: Existing infrastructure supports mixed types via tag queries
- **Related work**: Cross-type relationships via JSON array in data column
- **Migration**: Add type field, default existing rows to 'video', add CHECK constraint
- **Validation**: Type registry centralizes validation rules for all types
- **Export/import**: Full data portability with type-specific metadata preserved
