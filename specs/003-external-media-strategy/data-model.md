# Data Model: External Media Strategy

**Feature Branch**: `003-external-media-strategy`
**Date**: 2025-10-23
**Phase**: 1 (Data Model Design)
**Storage**: SQLite with JSON columns (per ADR-006), extends spec 001 schema

## Schema Overview

The External Media Strategy extends the existing SQLite database from spec 001 with a single new column (`thumbnail_url`) to the `pins` table. No new tables are required. The feature stores only external image URLs—no binary data or local file paths.

### Entity Relationship Summary

```
pins (extended)
  └── thumbnail_url (external URL)
```

**Key Changes**:
- Add `thumbnail_url` TEXT column to `pins` table
- Store external image URLs only (OpenGraph, platform CDNs, placeholder)
- No new entities—minimal schema impact per Constitution Principle IV

---

## Updated Tables (from Spec 001)

### pins (Extended)

Extends existing `pins` table with external thumbnail URL storage.

```sql
-- Add column to existing pins table
ALTER TABLE pins ADD COLUMN thumbnail_url TEXT;

CREATE INDEX idx_pins_thumbnail_url ON pins(thumbnail_url);
```

**Updated Schema** (showing new column):

```sql
CREATE TABLE pins (
  -- Existing columns from spec 001
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  source TEXT,                            -- Domain or platform name
  data JSON NOT NULL,                     -- Flexible metadata
  created_at TEXT NOT NULL,
  updated_at TEXT,

  -- NEW: External thumbnail URL
  thumbnail_url TEXT                      -- External image URL (OpenGraph, CDN, or placeholder)
);
```

**Field Descriptions** (new field only):
- `thumbnail_url`: External image URL for pin thumbnail. Sources: OpenGraph `og:image`, platform CDN (YouTube, Vimeo), or default placeholder URL. Never stores local file paths or base64 data.

**Example Values**:

```sql
-- Pin with OpenGraph thumbnail
INSERT INTO pins (id, title, url, source, data, created_at, thumbnail_url)
VALUES (
  'pin-001',
  'Article Title',
  'https://example.com/article',
  'example.com',
  json_object('tags', json_array('#articles')),
  datetime('now'),
  'https://example.com/og-image.jpg'  -- OpenGraph og:image
);

-- Pin with YouTube CDN thumbnail
INSERT INTO pins (id, title, url, source, data, created_at, thumbnail_url)
VALUES (
  'pin-002',
  'YouTube Video',
  'https://youtube.com/watch?v=dQw4w9WgXcQ',
  'youtube.com',
  json_object('tags', json_array('#videos')),
  datetime('now'),
  'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg'  -- YouTube CDN
);

-- Pin with placeholder (no valid external URL found)
INSERT INTO pins (id, title, url, source, data, created_at, thumbnail_url)
VALUES (
  'pin-003',
  'Site Without Images',
  'https://example.org/text-only',
  'example.org',
  json_object('tags', json_array('#text')),
  datetime('now'),
  '/assets/placeholder-pin.svg'  -- Local placeholder (UI asset, not pin-specific media)
);
```

**Validation Rules**:
- `thumbnail_url` can be NULL (fallback handled at UI layer)
- If provided, MUST be valid URL (HTTP/HTTPS) or local asset path (`/assets/*`)
- MUST NOT be base64-encoded data URI
- MUST NOT be local file path outside `/assets/` (e.g., `file://`, `./images/`)

---

## Migration & Versioning

### Migration Script

Add `thumbnail_url` column to existing `pins` table:

```sql
-- Migration: 003-add-thumbnail-url.sql

-- Add new column
ALTER TABLE pins ADD COLUMN thumbnail_url TEXT;

-- Create index for thumbnail URL queries
CREATE INDEX idx_pins_thumbnail_url ON pins(thumbnail_url);

-- Backfill from existing data.thumbnail if present (legacy migration)
UPDATE pins
SET thumbnail_url = json_extract(data, '$.thumbnail')
WHERE json_extract(data, '$.thumbnail') IS NOT NULL;

-- Update schema version
INSERT INTO schema_version (version, applied_at)
VALUES (3, datetime('now'));
```

**Backfill Logic**:

If spec 001 stored thumbnails in `data.thumbnail` JSON field (deprecated pattern), migrate to new `thumbnail_url` column. After migration, `data.thumbnail` is ignored—`thumbnail_url` is authoritative.

---

## Data Access Patterns

### Studio (Development Mode)

**Create Pin with Thumbnail Extraction**:

```javascript
import ogs from 'open-graph-scraper';

async function createPinWithThumbnail(url, title) {
  const db = require('better-sqlite3')('./data/mattfisher.db');

  // Extract OpenGraph metadata
  let thumbnailUrl = null;
  try {
    const { result } = await ogs({ url });
    thumbnailUrl = result.ogImage?.url || null;
  } catch (err) {
    console.warn('OpenGraph extraction failed:', err.message);
  }

  // Fallback: Platform-specific CDN
  if (!thumbnailUrl) {
    thumbnailUrl = getPlatformThumbnail(url);
  }

  // Fallback: Default placeholder
  if (!thumbnailUrl) {
    thumbnailUrl = '/assets/placeholder-pin.svg';
  }

  // Create pin
  const pinId = `pin-${randomUUID()}`;
  db.prepare(`
    INSERT INTO pins (id, title, url, source, data, created_at, thumbnail_url)
    VALUES (?, ?, ?, ?, ?, datetime('now'), ?)
  `).run(
    pinId,
    title,
    url,
    new URL(url).hostname,
    JSON.stringify({ tags: [], notes: '' }),
    thumbnailUrl
  );

  return { id: pinId, thumbnail_url: thumbnailUrl };
}

// Platform-specific CDN URL construction
function getPlatformThumbnail(url) {
  // YouTube
  const youtubeMatch = url.match(/youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/);
  if (youtubeMatch) {
    return `https://img.youtube.com/vi/${youtubeMatch[1]}/hqdefault.jpg`;
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/([0-9]+)/);
  if (vimeoMatch) {
    return `https://vumbnail.com/${vimeoMatch[1]}.jpg`;
  }

  return null;
}
```

**Update Pin Thumbnail**:

```sql
-- Manually update thumbnail URL
UPDATE pins
SET thumbnail_url = ?,
    updated_at = datetime('now')
WHERE id = ?;
```

**Query Pins with Thumbnails**:

```sql
-- Get pins with valid external thumbnails
SELECT id, title, url, thumbnail_url
FROM pins
WHERE thumbnail_url IS NOT NULL
  AND thumbnail_url LIKE 'http%';

-- Get pins using placeholder (no external thumbnail found)
SELECT id, title, url
FROM pins
WHERE thumbnail_url IS NULL
   OR thumbnail_url = '/assets/placeholder-pin.svg';
```

---

### Gallery (Build Time)

**Public Pins Query with Thumbnails**:

```sql
-- Get pins for public collection with thumbnails
SELECT p.id, p.title, p.url, p.thumbnail_url,
  json_extract(p.data, '$.tags') as tags,
  json_extract(cp.position, '$.x') as x,
  json_extract(cp.position, '$.y') as y
FROM pins p
JOIN collection_pins cp ON p.id = cp.pin_id
JOIN collections c ON cp.collection_id = c.id
WHERE c.visibility = 'public'
  AND c.id = ?;
```

**Build-Time Data Embedding**:

```javascript
// In .vitepress/build/generateGallery.ts
const pins = db.prepare(`
  SELECT p.id, p.title, p.url, p.thumbnail_url, p.data
  FROM pins p
  JOIN collection_pins cp ON p.id = cp.pin_id
  JOIN collections c ON cp.collection_id = c.id
  WHERE c.visibility = 'public' AND c.id = ?
`).all(collectionId);

// Generate static page with embedded JSON
const pageData = {
  collection: { ...collectionData },
  pins: pins.map(pin => ({
    id: pin.id,
    title: pin.title,
    url: pin.url,
    thumbnailUrl: pin.thumbnail_url,  // External URL—not downloaded
    tags: JSON.parse(pin.data).tags || []
  }))
};

// Embed in static HTML (no image downloads)
return `
<script type="application/json" id="collection-data">
${JSON.stringify(pageData)}
</script>
`;
```

---

## UI Component Integration

### PinCard Component (Vue)

Display external thumbnail with fallback handling:

```vue
<template>
  <div class="pin-card">
    <img
      :src="thumbnailSrc"
      :alt="pin.title"
      loading="lazy"
      @error="handleImageError"
      class="pin-thumbnail"
    />
    <h3>{{ pin.title }}</h3>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  pin: Object
});

const thumbnailSrc = ref(props.pin.thumbnail_url || '/assets/placeholder-pin.svg');

function handleImageError(event) {
  // Fallback to placeholder if external URL fails
  if (event.target.src !== '/assets/placeholder-pin.svg') {
    event.target.src = '/assets/placeholder-pin.svg';
    thumbnailSrc.value = '/assets/placeholder-pin.svg';
  }
}
</script>

<style scoped>
.pin-thumbnail {
  width: 300px;
  height: 200px;
  object-fit: cover;
  background: #f0f0f0; /* CSS fallback background */
}
</style>
```

---

## Export/Import

**Export Format** (extends spec 001 export):

```json
{
  "version": "1.0",
  "exportedAt": "2025-10-23T12:00:00Z",
  "pins": [
    {
      "id": "pin-001",
      "title": "Example Article",
      "url": "https://example.com/article",
      "source": "example.com",
      "thumbnail_url": "https://example.com/og-image.jpg",
      "data": {
        "tags": ["#articles"],
        "notes": "Interesting read"
      },
      "created_at": "2025-10-23T10:00:00Z"
    },
    {
      "id": "pin-002",
      "title": "YouTube Video",
      "url": "https://youtube.com/watch?v=dQw4w9WgXcQ",
      "source": "youtube.com",
      "thumbnail_url": "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
      "data": {
        "tags": ["#videos"]
      },
      "created_at": "2025-10-23T11:00:00Z"
    }
  ]
}
```

**Import Logic**:

```javascript
const importData = (exportedJSON) => {
  const data = JSON.parse(exportedJSON);
  const db = require('better-sqlite3')('./data/mattfisher.db');

  db.exec('BEGIN TRANSACTION');

  try {
    const insertPin = db.prepare(`
      INSERT INTO pins (id, title, url, source, data, created_at, updated_at, thumbnail_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    data.pins.forEach(pin => {
      insertPin.run(
        pin.id,
        pin.title,
        pin.url,
        pin.source,
        JSON.stringify(pin.data),
        pin.created_at,
        pin.updated_at || null,
        pin.thumbnail_url || null  // Import external URL
      );
    });

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
};
```

---

## Performance Considerations

### Indexes

- **New Index**: `idx_pins_thumbnail_url` on `thumbnail_url` column
- **Purpose**: Fast queries for pins missing thumbnails, filtering by placeholder usage
- **Impact**: Minimal—single column index on TEXT field

### Query Optimization

- No JOIN complexity added—thumbnail_url is direct column access
- Build queries include `thumbnail_url` in SELECT (no additional overhead)
- Lazy loading in UI defers actual image loading to browser

### Scalability Limits

- **Target**: 2000+ pins with external thumbnails
- **Column Size**: ~100 bytes per URL (average)
- **Total Overhead**: ~200 KB for 2000 pins
- **Build Impact**: Zero—no image downloads
- **Page Load**: Deferred to browser cache + CDN performance

---

## Validation & Constraints

**Data Integrity**:

- `thumbnail_url` is always external URL or local placeholder path
- Never store base64 data, binary blobs, or local file references
- Build validation: Check dist/ for unexpected image files

**URL Validation** (application layer):

```javascript
function isValidThumbnailUrl(url) {
  if (!url) return false;

  // Allow HTTP/HTTPS external URLs
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return true;
  }

  // Allow local asset paths (placeholders only)
  if (url.startsWith('/assets/')) {
    return true;
  }

  // Reject everything else (local files, base64, invalid protocols)
  return false;
}
```

---

## Next Steps

1. Define contracts for thumbnail extraction and display operations
2. Create quickstart guide for OpenGraph setup and platform CDN configuration
3. Update plan.md with data model schema changes
