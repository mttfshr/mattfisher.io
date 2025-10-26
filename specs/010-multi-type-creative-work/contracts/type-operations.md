# Contract: Type Operations

**Feature**: 010-multi-type-creative-work | **Component**: `itemService.js`, `typeRegistry.js`, `renderService.js`

## Overview

This contract defines operations for creating, validating, and rendering all six creative work types. All types share common CRUD operations with type-specific validation and presentation logic.

---

## Operations

### `createItem(type, data)`

**Purpose**: Create a new creative work item of specified type

**Parameters**:
- `type` (string, required): One of: video | image | sound | interactive | post | note
- `data` (object, required): Item metadata including common + type-specific fields

**Returns**:
```typescript
{
  success: boolean,
  itemId?: number,
  error?: string
}
```

**Workflow**:
1. Validate type is one of 6 supported types
2. Validate required common fields: title
3. Validate type-specific required fields via TYPE_REGISTRY
4. Insert into database with type field and JSON data
5. Return item ID

**Example Usage**:
```javascript
// Create video
const result = await createItem('video', {
  title: 'Performance Video',
  public: false,
  data: {
    vimeo_id: '123456789',
    duration: 180,
    thumbnail: 'https://i.vimeocdn.com/...',
    tags: ['music', 'live'],
    description: 'Live performance from...',
    related_work: []
  }
});

// Create image
const result = await createItem('image', {
  title: 'Poster Design',
  public: true,
  data: {
    image_url: 'https://cdn.example.com/poster.jpg',
    width: 1920,
    height: 1080,
    alt_text: 'Concert poster with bold typography',
    tags: ['design', 'typography'],
    description: 'Poster for winter tour',
    related_work: [42] // Links to video
  }
});

// Create sound clip
const result = await createItem('sound', {
  title: 'Field Recording',
  public: true,
  data: {
    audio_url: 'https://cdn.example.com/rain.mp3',
    duration: 240,
    waveform_url: 'https://cdn.example.com/waveforms/rain.json',
    tags: ['ambient', 'field-recording'],
    description: 'Rain in redwood forest',
    related_work: []
  }
});
```

**SQL**:
```sql
INSERT INTO items (type, title, url, data, public, created_at, updated_at)
VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'));
```

**Error Handling**:
- Invalid type → return `{ success: false, error: 'Invalid type: must be one of video, image, sound, interactive, post, note' }`
- Missing required field → return `{ success: false, error: 'Missing required field: vimeo_id' }`
- Validation failure → return `{ success: false, error: TYPE_REGISTRY[type].validate(data) }`

---

### `updateItem(itemId, updates)`

**Purpose**: Update existing creative work item (common or type-specific fields)

**Parameters**:
- `itemId` (number, required): Item ID
- `updates` (object, required): Fields to update (partial update supported)

**Returns**:
```typescript
{
  success: boolean,
  error?: string
}
```

**Workflow**:
1. Load existing item from database
2. Merge updates with existing data (shallow merge for common fields, deep merge for data JSON)
3. Validate updated data via TYPE_REGISTRY
4. Update database with updated_at timestamp
5. Return success/error

**Example Usage**:
```javascript
// Update common field (title)
await updateItem(42, { title: 'New Title' });

// Update type-specific field (vimeo_id)
await updateItem(42, {
  data: { vimeo_id: '987654321' }
});

// Update multiple fields
await updateItem(42, {
  title: 'Updated Title',
  public: true,
  data: {
    tags: ['music', 'experimental', 'live'],
    duration: 185
  }
});

// Add related work
await updateItem(42, {
  data: {
    related_work: [12, 34]
  }
});
```

**SQL**:
```sql
UPDATE items
SET title = COALESCE(?, title),
    url = COALESCE(?, url),
    data = COALESCE(?, data),
    public = COALESCE(?, public),
    updated_at = datetime('now')
WHERE id = ?;
```

**Deep Merge Logic** (for data JSON):
```javascript
function deepMerge(existing, updates) {
  const existingData = JSON.parse(existing.data || '{}');
  const updatedData = { ...existingData, ...updates.data };

  // Preserve arrays (don't merge, replace)
  if (updates.data?.tags) updatedData.tags = updates.data.tags;
  if (updates.data?.related_work) updatedData.related_work = updates.data.related_work;

  return JSON.stringify(updatedData);
}
```

---

### `deleteItem(itemId)`

**Purpose**: Delete creative work item with cascade (remove from related work arrays)

**Parameters**:
- `itemId` (number, required): Item ID to delete

**Returns**:
```typescript
{
  success: boolean,
  error?: string
}
```

**Workflow**:
1. Delete item from database
2. Remove itemId from all related_work arrays in other items
3. Return success

**SQL**:
```sql
-- Delete item
DELETE FROM items WHERE id = ?;

-- Clean up related_work arrays (application layer)
-- Load all items, filter related_work arrays, update
```

**Cascade Logic**:
```javascript
async function deleteItem(itemId) {
  // 1. Delete the item
  db.prepare('DELETE FROM items WHERE id = ?').run(itemId);

  // 2. Remove from related_work arrays
  const allItems = db.prepare('SELECT id, data FROM items').all();

  for (const item of allItems) {
    const data = JSON.parse(item.data || '{}');

    if (data.related_work && data.related_work.includes(itemId)) {
      data.related_work = data.related_work.filter(id => id !== itemId);

      db.prepare('UPDATE items SET data = ?, updated_at = datetime("now") WHERE id = ?')
        .run(JSON.stringify(data), item.id);
    }
  }

  return { success: true };
}
```

---

### `getItem(itemId, includePrivate = false)`

**Purpose**: Retrieve creative work item by ID

**Parameters**:
- `itemId` (number, required): Item ID
- `includePrivate` (boolean, optional): Include private items (default false for Show mode)

**Returns**:
```typescript
{
  id: number,
  type: string,
  title: string,
  url?: string,
  data: object,
  public: boolean,
  created_at: string,
  updated_at: string
}
```

**SQL**:
```sql
-- Show mode (public only)
SELECT * FROM items WHERE id = ? AND public = 1;

-- Create mode (all items)
SELECT * FROM items WHERE id = ?;
```

**Example Usage**:
```javascript
// Show mode: only get if public
const item = await getItem(42, false);
if (!item) {
  // Item not found or not public
  return 404;
}

// Create mode: get any item
const item = await getItem(42, true);
```

---

### `getItemsByType(type, includePrivate = false)`

**Purpose**: Get all items of specific type

**Parameters**:
- `type` (string, required): One of: video | image | sound | interactive | post | note
- `includePrivate` (boolean, optional): Include private items

**Returns**: `Array<Item>`

**SQL**:
```sql
SELECT * FROM items
WHERE type = ?
  AND (public = 1 OR ? = 1) -- includePrivate
ORDER BY created_at DESC;
```

**Example Usage**:
```javascript
// Show mode: get all public videos
const videos = await getItemsByType('video', false);

// Create mode: get all images (public + private)
const images = await getItemsByType('image', true);
```

---

### `validateItem(type, data)`

**Purpose**: Validate item data against type schema

**Parameters**:
- `type` (string, required): Creative work type
- `data` (object, required): Item data to validate

**Returns**:
```typescript
{
  valid: boolean,
  errors: Array<string>
}
```

**Workflow**:
1. Check type is supported
2. Validate required common fields (title)
3. Validate type-specific required fields via TYPE_REGISTRY
4. Return validation result

**Example Usage**:
```javascript
const validation = validateItem('video', {
  vimeo_id: '123456789',
  duration: 180,
  thumbnail: 'https://...',
  tags: ['music'],
  description: 'Performance video'
});

if (!validation.valid) {
  console.error('Validation errors:', validation.errors);
}
```

**Implementation**:
```javascript
function validateItem(type, data) {
  const errors = [];

  // Check type
  if (!TYPE_REGISTRY[type]) {
    return { valid: false, errors: [`Invalid type: ${type}`] };
  }

  const typeConfig = TYPE_REGISTRY[type];

  // Check required fields
  for (const field of typeConfig.requiredFields) {
    if (!data[field]) {
      errors.push(`Missing required field: ${field}`);
    }
  }

  // Run type-specific validation
  const typeError = typeConfig.validate(data);
  if (typeError) {
    errors.push(typeError);
  }

  return { valid: errors.length === 0, errors };
}
```

---

### `renderItem(item, mode = 'detail')`

**Purpose**: Generate HTML presentation for item based on type

**Parameters**:
- `item` (object, required): Item object from database
- `mode` (string, optional): 'detail' | 'grid' | 'preview' (default 'detail')

**Returns**: `string` (HTML)

**Workflow**:
1. Determine type-specific component
2. Render component with item data
3. Return HTML string

**Example Usage**:
```javascript
// Detail page (full presentation)
const html = renderItem(videoItem, 'detail');
// Returns: <div class="item-detail video">
//            <iframe src="https://player.vimeo.com/video/123456789"></iframe>
//            <h1>Performance Video</h1>
//            <p>Live performance from...</p>
//          </div>

// Grid view (thumbnail + metadata)
const html = renderItem(imageItem, 'grid');
// Returns: <div class="item-grid-card image">
//            <img src="thumbnail" alt="Poster Design" />
//            <h3>Poster Design</h3>
//            <span class="type-badge">Image</span>
//          </div>

// Preview (for related work)
const html = renderItem(soundItem, 'preview');
// Returns: <a href="/items/42" class="item-preview sound">
//            🔊 Field Recording (4:00)
//          </a>
```

**Type-Specific Rendering**:

**Video**:
```html
<!-- Detail -->
<div class="item-detail video">
  <div class="video-embed">
    <iframe
      src="https://player.vimeo.com/video/{vimeo_id}"
      frameborder="0"
      allow="autoplay; fullscreen; picture-in-picture"
      allowfullscreen
    ></iframe>
  </div>
  <h1>{title}</h1>
  <div class="metadata">
    <span class="duration">{duration}</span>
    <span class="tags">{tags.join(', ')}</span>
  </div>
  <div class="description">{description}</div>
  <div class="related-work">...</div>
</div>

<!-- Grid -->
<div class="item-grid-card video">
  <img src="{thumbnail}" alt="{title}" />
  <div class="overlay">
    <span class="play-icon">▶</span>
    <span class="duration">{formatDuration(duration)}</span>
  </div>
  <h3>{title}</h3>
  <span class="type-badge">Video</span>
</div>
```

**Image**:
```html
<!-- Detail -->
<div class="item-detail image">
  <a href="{image_url}" data-pswp-width="{width}" data-pswp-height="{height}">
    <img src="{image_url}" alt="{alt_text}" />
  </a>
  <h1>{title}</h1>
  <div class="metadata">
    <span class="dimensions">{width}×{height}</span>
  </div>
  <div class="description">{description}</div>
</div>

<!-- Grid -->
<div class="item-grid-card image">
  <img src="{image_url}" alt="{alt_text}" />
  <h3>{title}</h3>
  <span class="type-badge">Image</span>
</div>
```

**Sound Clip**:
```html
<!-- Detail -->
<div class="item-detail sound">
  <div class="audio-player">
    <button class="play-pause">Play</button>
    <div class="waveform">{renderWaveform(waveform_url)}</div>
    <div class="scrubber">
      <input type="range" min="0" max="{duration}" value="0" />
    </div>
    <div class="time">
      <span class="current">0:00</span> /
      <span class="total">{formatDuration(duration)}</span>
    </div>
    <input type="range" class="volume" min="0" max="1" step="0.01" value="1" />
  </div>
  <h1>{title}</h1>
  <div class="description">{description}</div>
</div>

<!-- Grid -->
<div class="item-grid-card sound">
  <div class="waveform-thumbnail">{renderWaveform(waveform_url)}</div>
  <h3>{title}</h3>
  <span class="duration">{formatDuration(duration)}</span>
  <span class="type-badge">Sound</span>
</div>
```

**Interactive**:
```html
<!-- Detail -->
<div class="item-detail interactive">
  <div class="interactive-embed">
    <iframe
      src="{embed_url}"
      sandbox="allow-scripts allow-same-origin allow-popups"
      allow="accelerometer; gyroscope"
      width="{width || '100%'}"
      height="{height || 600}"
    ></iframe>
  </div>
  <h1>{title}</h1>
  <div class="metadata">
    <span class="interaction-type">{interaction_type}</span>
  </div>
  <div class="description">{description}</div>
</div>

<!-- Grid -->
<div class="item-grid-card interactive">
  <img src="{thumbnail}" alt="{title}" />
  <div class="overlay">
    <span class="interactive-icon">⚡</span>
    <span class="interaction-type">{interaction_type}</span>
  </div>
  <h3>{title}</h3>
  <span class="type-badge">Interactive</span>
</div>
```

**Post / Note**:
```html
<!-- Detail -->
<div class="item-detail post">
  <h1>{title}</h1>
  <div class="metadata">
    <time datetime="{publish_date}">{formatDate(publish_date)}</time>
    <span class="tags">{tags.join(', ')}</span>
  </div>
  <div class="markdown-content">
    {renderMarkdown(content)}
  </div>
  <div class="related-work">...</div>
</div>

<!-- Grid -->
<div class="item-grid-card post">
  <h3>{title}</h3>
  <p class="excerpt">{excerpt || content.substring(0, 150)}...</p>
  <time datetime="{publish_date}">{formatDate(publish_date)}</time>
  <span class="type-badge">Post</span>
</div>
```

---

### `getRelatedWork(itemId)`

**Purpose**: Get related work items (cross-type relationships)

**Parameters**:
- `itemId` (number, required): Item ID

**Returns**: `Array<Item>` (only public items in Show mode)

**SQL**:
```sql
-- Get item's related work IDs from JSON data
SELECT data FROM items WHERE id = ?;

-- Get related items (public only for Show mode)
SELECT * FROM items
WHERE id IN (?, ?, ?)
  AND public = 1;
```

**Example Usage**:
```javascript
const relatedItems = await getRelatedWork(42);
// Returns: [
//   { id: 12, type: 'image', title: 'Poster', ... },
//   { id: 34, type: 'sound', title: 'Field Recording', ... }
// ]
```

**Implementation**:
```javascript
function getRelatedWork(itemId) {
  const item = db.prepare('SELECT data FROM items WHERE id = ?').get(itemId);
  const itemData = JSON.parse(item.data || '{}');
  const relatedIds = itemData.related_work || [];

  if (relatedIds.length === 0) return [];

  const placeholders = relatedIds.map(() => '?').join(',');
  const relatedItems = db.prepare(
    `SELECT * FROM items WHERE id IN (${placeholders}) AND public = 1`
  ).all(...relatedIds);

  return relatedItems;
}
```

---

### `searchItems(query, filters = {})`

**Purpose**: Search across all creative work types

**Parameters**:
- `query` (string, required): Search term (title or description)
- `filters` (object, optional): { type, tags, public }

**Returns**: `Array<Item>`

**Example Usage**:
```javascript
// Search all types
const results = await searchItems('nature');

// Search only images
const results = await searchItems('nature', { type: 'image' });

// Search with tag filter
const results = await searchItems('', { tags: ['music', 'experimental'] });

// Search public only (Show mode)
const results = await searchItems('nature', { public: true });
```

**SQL** (basic):
```sql
SELECT * FROM items
WHERE (title LIKE ? OR data LIKE ?)
  AND (? IS NULL OR type = ?)
  AND (? = 0 OR public = 1)
ORDER BY created_at DESC
LIMIT 100;
```

**SQL** (with FTS):
```sql
SELECT items.* FROM items
JOIN items_fts ON items.id = items_fts.id
WHERE items_fts MATCH ?
  AND (? IS NULL OR items.type = ?)
  AND (? = 0 OR items.public = 1)
ORDER BY rank;
```

---

### `exportItems()`

**Purpose**: Export all creative work items to JSON

**Returns**: `object` (export JSON with version, items, collections)

**Example Output**:
```json
{
  "version": "2.0.0",
  "exported_at": "2025-10-26T14:30:00Z",
  "items": [...],
  "collections": [...]
}
```

**Implementation**:
```javascript
function exportItems() {
  const items = db.prepare('SELECT * FROM items').all();
  const collections = db.prepare('SELECT * FROM collections').all();

  return {
    version: '2.0.0',
    exported_at: new Date().toISOString(),
    items: items.map(item => ({
      ...item,
      data: JSON.parse(item.data || '{}')
    })),
    collections: collections.map(col => ({
      ...col,
      tag_query: JSON.parse(col.tag_query || '{}'),
      data: JSON.parse(col.data || '{}')
    }))
  };
}
```

---

### `importItems(exportData)`

**Purpose**: Import creative work items from JSON export

**Parameters**:
- `exportData` (object, required): Export JSON (from exportItems)

**Returns**:
```typescript
{
  success: boolean,
  imported: { items: number, collections: number },
  errors: Array<string>
}
```

**Workflow**:
1. Validate export format and version
2. Clear existing data (optional, or merge mode)
3. Import items with type validation
4. Import collections
5. Return summary

**Implementation**:
```javascript
function importItems(exportData) {
  const errors = [];
  let importedItems = 0;
  let importedCollections = 0;

  // Validate version
  if (!exportData.version || !exportData.version.startsWith('2.')) {
    return { success: false, errors: ['Invalid export version'] };
  }

  // Import items
  for (const item of exportData.items) {
    try {
      // Validate type
      const validation = validateItem(item.type, item.data);
      if (!validation.valid) {
        errors.push(`Item ${item.id}: ${validation.errors.join(', ')}`);
        continue;
      }

      // Insert
      db.prepare(`
        INSERT INTO items (id, type, title, url, data, public, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        item.id,
        item.type,
        item.title,
        item.url,
        JSON.stringify(item.data),
        item.public,
        item.created_at,
        item.updated_at
      );

      importedItems++;
    } catch (err) {
      errors.push(`Item ${item.id}: ${err.message}`);
    }
  }

  // Import collections
  for (const collection of exportData.collections) {
    try {
      db.prepare(`
        INSERT INTO collections (id, name, slug, tag_query, visibility, data)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        collection.id,
        collection.name,
        collection.slug,
        JSON.stringify(collection.tag_query),
        collection.visibility,
        JSON.stringify(collection.data)
      );

      importedCollections++;
    } catch (err) {
      errors.push(`Collection ${collection.id}: ${err.message}`);
    }
  }

  return {
    success: errors.length === 0,
    imported: { items: importedItems, collections: importedCollections },
    errors
  };
}
```

---

## Performance Targets

- **Create/Update/Delete**: <50ms per operation
- **Get by ID**: <10ms (indexed query)
- **Get by type**: <100ms for 500 items (indexed query)
- **Search**: <500ms for 500 items (FTS), <2s basic LIKE query
- **Render detail page**: <200ms (excluding external embed load time)
- **Render grid (50 items)**: <500ms (lazy load images)
- **Export**: <2s for 1000 items
- **Import**: <5s for 1000 items

---

## Testing

### Unit Tests

**File**: `tests/unit/typeOperations.test.js`

```javascript
describe('createItem', () => {
  it('creates video with valid data', async () => {
    const result = await createItem('video', {
      title: 'Test Video',
      public: false,
      data: {
        vimeo_id: '123456789',
        duration: 180,
        thumbnail: 'https://example.com/thumb.jpg',
        tags: ['test'],
        description: 'Test video'
      }
    });

    expect(result.success).toBe(true);
    expect(result.itemId).toBeGreaterThan(0);
  });

  it('rejects video with missing vimeo_id', async () => {
    const result = await createItem('video', {
      title: 'Test Video',
      data: { duration: 180 }
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain('vimeo_id');
  });
});

describe('getItemsByType', () => {
  it('returns only public videos in Show mode', async () => {
    await createItem('video', { title: 'Public Video', public: true, data: { vimeo_id: '1', duration: 60, thumbnail: 'http://x.com/1.jpg' } });
    await createItem('video', { title: 'Private Video', public: false, data: { vimeo_id: '2', duration: 60, thumbnail: 'http://x.com/2.jpg' } });

    const videos = await getItemsByType('video', false);

    expect(videos).toHaveLength(1);
    expect(videos[0].title).toBe('Public Video');
  });
});
```

### Integration Tests

**File**: `tests/integration/crossTypeRelated.test.js`

```javascript
describe('Related work across types', () => {
  it('links video to image and sound clip', async () => {
    const image = await createItem('image', {
      title: 'Poster',
      public: true,
      data: { image_url: 'http://x.com/img.jpg', width: 1920, height: 1080, alt_text: 'Poster' }
    });

    const sound = await createItem('sound', {
      title: 'Recording',
      public: true,
      data: { audio_url: 'http://x.com/audio.mp3', duration: 120 }
    });

    const video = await createItem('video', {
      title: 'Performance',
      public: true,
      data: {
        vimeo_id: '123',
        duration: 180,
        thumbnail: 'http://x.com/thumb.jpg',
        related_work: [image.itemId, sound.itemId]
      }
    });

    const related = await getRelatedWork(video.itemId);

    expect(related).toHaveLength(2);
    expect(related.find(r => r.type === 'image')).toBeDefined();
    expect(related.find(r => r.type === 'sound')).toBeDefined();
  });

  it('removes deleted item from related_work arrays', async () => {
    const image = await createItem('image', {
      title: 'Poster',
      public: true,
      data: { image_url: 'http://x.com/img.jpg', width: 1920, height: 1080, alt_text: 'Poster' }
    });

    const video = await createItem('video', {
      title: 'Performance',
      public: true,
      data: {
        vimeo_id: '123',
        duration: 180,
        thumbnail: 'http://x.com/thumb.jpg',
        related_work: [image.itemId]
      }
    });

    await deleteItem(image.itemId);

    const videoAfterDelete = await getItem(video.itemId, true);
    const videoData = JSON.parse(videoAfterDelete.data);

    expect(videoData.related_work).toHaveLength(0);
  });
});
```

---

## Summary

- **8 core operations**: create, update, delete, get, getByType, validate, render, getRelatedWork
- **Type registry**: Centralizes validation and metadata for all 6 types
- **Cross-type support**: Related work links, mixed collections, unified search
- **Performance**: <500ms for most operations with 500+ items
- **Data integrity**: Cascade deletion, validation, export/import round-trip
- **Testable**: Unit tests for CRUD, integration tests for cross-type relationships
