# Data Model: NAS Media Upload Workflow

**Feature Branch**: `004-nas-media-workflow`
**Date**: 2025-10-24
**Phase**: 1 (Data Model Design)
**Storage**: SQLite with JSON columns (per ADR-006), extends spec 001 schema

## Schema Overview

The NAS Media Upload Workflow does NOT require new database tables. All uploaded media file references are stored in the existing `pins` table's JSON `data` column. This feature extends pin metadata to include R2 URLs for large media files.

### Entity Relationship Summary

```
pins (existing, no schema changes)
  └── data JSON column (extended with new keys)
      ├── thumbnail_url (from spec 003)
      ├── media_url (NEW: R2 large media URL)
      ├── media_type (NEW: MIME type)
      ├── media_size (NEW: file size in bytes)
      └── uploaded_at (NEW: upload timestamp)
```

**Key Design Decision**: No new tables. Leverage existing flexible JSON column in `pins` table. Aligns with Constitution Principle IV (Simple Data Model, Extensible Structure).

---

## No New Tables Required

### Rationale for No Schema Changes

**Why no new tables:**

1. **Upload Record Tracking**: Upload metadata (file size, timestamp, status) is transient—only needed during upload operation, not stored permanently.

2. **Pin-Media Relationship**: Each pin references its media file via URL. This is metadata, not a separate entity. JSON column perfect for this.

3. **YAGNI Principle** (Constitution IV): We don't need:
   - Upload history tracking (not in spec)
   - Media library management (not in spec)
   - Multi-file per pin relationships (not in spec)
   - Advanced querying on media metadata (not in spec)

4. **Alignment with Spec 003**: External media strategy already established pattern of storing external URLs in JSON column.

**Constitution Check**: ✓ PASS—Minimal complexity, extend existing structure, no unjustified schema expansion.

---

## Extended Pins Table (No Migration Required)

### pins (Existing from Spec 001)

The `pins` table schema remains unchanged. We extend the JSON `data` column with new keys for R2 media references.

**Existing Schema** (no changes):

```sql
CREATE TABLE pins (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  source TEXT,                            -- Domain or platform name
  data JSON NOT NULL,                     -- Flexible metadata
  created_at TEXT NOT NULL,
  updated_at TEXT,
  thumbnail_url TEXT                      -- From spec 003 (external thumbnails)
);
```

**Extended JSON `data` Column** (new keys, no migration):

```json
{
  // Existing keys from spec 001
  "artist": "Artist Name",
  "year": 2025,
  "tags": ["#videos", "#projects"],
  "notes": "Description or context",

  // New keys for R2 media references
  "media_url": "https://media.mattfisher.io/videos/2025-10-24/demo.mp4",
  "media_type": "video/mp4",
  "media_size": 524288000,  // bytes (500MB)
  "uploaded_at": "2025-10-24T10:00:00Z",

  // Optional: multiple media files (if needed post-MVP)
  "media_files": [
    {
      "url": "https://media.mattfisher.io/videos/demo-4k.mp4",
      "type": "video/mp4",
      "size": 2147483648,
      "quality": "4K",
      "uploaded_at": "2025-10-24T10:00:00Z"
    },
    {
      "url": "https://media.mattfisher.io/videos/demo-1080p.mp4",
      "type": "video/mp4",
      "size": 524288000,
      "quality": "1080p",
      "uploaded_at": "2025-10-24T10:00:00Z"
    }
  ]
}
```

**New Field Descriptions**:

- `media_url`: Direct URL to R2-hosted media file (video, high-res image, archive). Permanent public URL.
- `media_type`: MIME type of uploaded media (e.g., `video/mp4`, `image/png`, `application/zip`). Used for display logic.
- `media_size`: File size in bytes. Useful for display ("500 MB video") and validation.
- `uploaded_at`: ISO 8601 timestamp of upload. Helps track freshness and organize uploads.
- `media_files`: (Optional, deferred to post-MVP) Array of multiple media file variants (different qualities, formats).

**Validation Rules**:

- `media_url`: MUST be valid HTTPS URL (custom domain or r2.dev subdomain)
- `media_type`: SHOULD follow MIME type standard (e.g., `video/mp4`, `image/jpeg`)
- `media_size`: MUST be positive integer (bytes)
- `uploaded_at`: MUST be ISO 8601 format with timezone
- `media_files`: (Post-MVP) Array of objects with same structure as single media keys

---

## Example Data Patterns

### Pin with R2 Video

```json
{
  "id": "pin-001",
  "title": "Project Demo Video",
  "url": "https://example.com/project-page",
  "source": "example.com",
  "thumbnail_url": "https://media.mattfisher.io/thumbnails/demo-thumb.jpg",
  "data": {
    "artist": "Matt Fisher",
    "year": 2025,
    "tags": ["#videos", "#projects", "#animation"],
    "notes": "3D animation demo for client presentation",
    "media_url": "https://media.mattfisher.io/videos/2025-10-24/project-demo.mp4",
    "media_type": "video/mp4",
    "media_size": 524288000,
    "uploaded_at": "2025-10-24T10:00:00Z"
  },
  "created_at": "2025-10-24T09:00:00Z",
  "updated_at": "2025-10-24T10:05:00Z"
}
```

### Pin with R2 High-Res Image

```json
{
  "id": "pin-002",
  "title": "Artwork Scan (High Resolution)",
  "url": "https://mattfisher.io/artwork-2025",
  "source": "mattfisher.io",
  "thumbnail_url": "https://imagedelivery.net/abc123/thumb.jpg",
  "data": {
    "artist": "Matt Fisher",
    "year": 2025,
    "tags": ["#artwork", "#digital"],
    "notes": "16K scan of original artwork",
    "media_url": "https://media.mattfisher.io/images/originals/artwork-2025-16k.png",
    "media_type": "image/png",
    "media_size": 134217728,
    "uploaded_at": "2025-10-24T11:00:00Z"
  },
  "created_at": "2025-10-24T10:30:00Z",
  "updated_at": "2025-10-24T11:05:00Z"
}
```

### Pin with R2 Archive

```json
{
  "id": "pin-003",
  "title": "Project Source Files",
  "url": "https://example.com/project",
  "source": "example.com",
  "thumbnail_url": "/assets/placeholder-pin.svg",
  "data": {
    "artist": "Matt Fisher",
    "year": 2025,
    "tags": ["#projects", "#archives"],
    "notes": "Complete project files (Blender, textures, renders)",
    "media_url": "https://media.mattfisher.io/archives/2025-10-24/project-files.zip",
    "media_type": "application/zip",
    "media_size": 2147483648,
    "uploaded_at": "2025-10-24T12:00:00Z"
  },
  "created_at": "2025-10-24T11:30:00Z",
  "updated_at": "2025-10-24T12:05:00Z"
}
```

### Pin without R2 Media (Text-Only)

```json
{
  "id": "pin-004",
  "title": "Research Article",
  "url": "https://example.com/research",
  "source": "example.com",
  "thumbnail_url": "https://example.com/og-image.jpg",
  "data": {
    "tags": ["#research", "#articles"],
    "notes": "Interesting paper on spatial interfaces"
    // No media_url—text-only pin with external thumbnail
  },
  "created_at": "2025-10-24T13:00:00Z",
  "updated_at": null
}
```

---

## Transient Upload Record (Not Persisted)

During upload operations, the CLI tool maintains in-memory upload state for progress tracking and error handling. This data is NOT stored in the database after upload completes.

**Transient Upload Record Structure** (in-memory only):

```javascript
{
  file_path: "/Volumes/NAS/videos/demo.mp4",
  file_name: "demo.mp4",
  file_size: 524288000,
  key: "videos/2025-10-24/demo.mp4",
  bucket: "mattfisher-media",
  status: "uploading",  // pending, uploading, completed, failed
  progress: {
    loaded: 262144000,  // bytes transferred
    total: 524288000,   // total bytes
    percentage: 50,
    speed: 10485760,    // bytes/sec
    eta: 25             // seconds
  },
  started_at: "2025-10-24T10:00:00Z",
  completed_at: null,
  error: null,
  result: {
    public_url: "https://media.mattfisher.io/videos/2025-10-24/demo.mp4",
    etag: "abc123def456...",
    location: "https://account.r2.cloudflarestorage.com/bucket/key"
  }
}
```

**Why not persist?**

- Upload operation is transient—once complete, only the public URL matters
- No requirement for upload history tracking (FR-018 tracks metadata, not upload events)
- Simplicity: Avoid database writes during upload process
- Error recovery: User can retry upload via CLI if needed

**Post-MVP Consideration**: If upload history becomes valuable (analytics, retry management, quota tracking), add optional upload log file or separate table. Not needed for MVP.

---

## Data Access Patterns

### Studio (Development Mode)

**Create Pin with R2 Media Reference**:

After uploading file via CLI (`npm run upload-r2 upload file.mp4`), user creates pin referencing the returned URL.

```javascript
const db = require('better-sqlite3')('./data/mattfisher.db');

// Upload file first (via CLI)
const uploadResult = {
  public_url: 'https://media.mattfisher.io/videos/2025-10-24/demo.mp4',
  key: 'videos/2025-10-24/demo.mp4',
  size: 524288000,
  type: 'video/mp4'
};

// Create pin with media reference
const pinId = `pin-${crypto.randomUUID()}`;
db.prepare(`
  INSERT INTO pins (id, title, url, source, data, created_at, thumbnail_url)
  VALUES (?, ?, ?, ?, ?, datetime('now'), ?)
`).run(
  pinId,
  'Project Demo Video',
  'https://example.com/project',
  'example.com',
  JSON.stringify({
    artist: 'Matt Fisher',
    year: 2025,
    tags: ['#videos', '#projects'],
    notes: 'Demo video for project',
    media_url: uploadResult.public_url,
    media_type: uploadResult.type,
    media_size: uploadResult.size,
    uploaded_at: new Date().toISOString()
  }),
  '/assets/placeholder-pin.svg'  // Or generate thumbnail
);
```

**Update Pin with R2 Media Reference**:

```javascript
// User uploads new media file, then updates existing pin
const pin = db.prepare('SELECT * FROM pins WHERE id = ?').get('pin-001');
const pinData = JSON.parse(pin.data);

// Add or update media URL
pinData.media_url = 'https://media.mattfisher.io/videos/updated.mp4';
pinData.media_type = 'video/mp4';
pinData.media_size = 1048576000;
pinData.uploaded_at = new Date().toISOString();

db.prepare(`
  UPDATE pins
  SET data = ?, updated_at = datetime('now')
  WHERE id = ?
`).run(JSON.stringify(pinData), 'pin-001');
```

**Query Pins with R2 Media**:

```sql
-- Get all pins with large media files
SELECT id, title, url,
  json_extract(data, '$.media_url') as media_url,
  json_extract(data, '$.media_type') as media_type,
  json_extract(data, '$.media_size') as media_size
FROM pins
WHERE json_extract(data, '$.media_url') IS NOT NULL;

-- Get video pins
SELECT id, title,
  json_extract(data, '$.media_url') as video_url
FROM pins
WHERE json_extract(data, '$.media_type') LIKE 'video/%';

-- Get large files (>1GB)
SELECT id, title,
  json_extract(data, '$.media_size') as size_bytes
FROM pins
WHERE CAST(json_extract(data, '$.media_size') AS INTEGER) > 1073741824;
```

---

### Gallery (Build Time)

**Public Pins Query with R2 Media**:

```sql
-- Get pins for public collection including R2 media URLs
SELECT p.id, p.title, p.url, p.thumbnail_url,
  json_extract(p.data, '$.media_url') as media_url,
  json_extract(p.data, '$.media_type') as media_type,
  json_extract(p.data, '$.tags') as tags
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

const pageData = {
  collection: { ...collectionData },
  pins: pins.map(pin => {
    const data = JSON.parse(pin.data);
    return {
      id: pin.id,
      title: pin.title,
      url: pin.url,
      thumbnailUrl: pin.thumbnail_url,
      tags: data.tags || [],
      // Include R2 media if present
      mediaUrl: data.media_url || null,
      mediaType: data.media_type || null,
      mediaSize: data.media_size || null
    };
  })
};

// Embed in static HTML
return `
<script type="application/json" id="collection-data">
${JSON.stringify(pageData)}
</script>
`;
```

---

## UI Component Integration

### PinCard Component (Vue) - Display R2 Media

Extend existing PinCard component (from spec 001/003) to display R2 media links.

```vue
<template>
  <div class="pin-card">
    <!-- Thumbnail (from spec 003) -->
    <img
      :src="pin.thumbnail_url || '/assets/placeholder-pin.svg'"
      :alt="pin.title"
      loading="lazy"
      @error="handleImageError"
      class="pin-thumbnail"
    />

    <!-- NEW: R2 Media Link (if present) -->
    <div v-if="pin.mediaUrl" class="media-link">
      <a :href="pin.mediaUrl" target="_blank" class="media-button">
        <span class="icon">{{ mediaIcon }}</span>
        <span class="label">{{ mediaLabel }}</span>
        <span class="size">{{ formatSize(pin.mediaSize) }}</span>
      </a>
    </div>

    <div class="pin-info">
      <h3>{{ pin.title }}</h3>
      <a :href="pin.url" target="_blank">{{ getDomain(pin.url) }}</a>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  pin: Object
});

const mediaIcon = computed(() => {
  if (!props.pin.mediaType) return '';
  if (props.pin.mediaType.startsWith('video/')) return '🎬';
  if (props.pin.mediaType.startsWith('image/')) return '🖼️';
  if (props.pin.mediaType === 'application/zip') return '📦';
  return '📄';
});

const mediaLabel = computed(() => {
  if (!props.pin.mediaType) return '';
  if (props.pin.mediaType.startsWith('video/')) return 'Watch Video';
  if (props.pin.mediaType.startsWith('image/')) return 'View High-Res';
  if (props.pin.mediaType === 'application/zip') return 'Download Archive';
  return 'View File';
});

function formatSize(bytes) {
  if (!bytes) return '';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
}

function getDomain(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function handleImageError(event) {
  event.target.src = '/assets/placeholder-pin.svg';
}
</script>

<style scoped>
.media-link {
  padding: 8px 12px;
  background: #f5f5f5;
  border-top: 1px solid #e0e0e0;
}

.media-button {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #333;
  text-decoration: none;
  font-size: 14px;
}

.media-button:hover {
  color: #0066cc;
}

.media-button .icon {
  font-size: 20px;
}

.media-button .size {
  margin-left: auto;
  color: #666;
  font-size: 12px;
}
</style>
```

---

## Export/Import

**Export Format** (extends spec 001 export):

```json
{
  "version": "1.0",
  "exportedAt": "2025-10-24T15:00:00Z",
  "pins": [
    {
      "id": "pin-001",
      "title": "Project Demo Video",
      "url": "https://example.com/project",
      "source": "example.com",
      "thumbnail_url": "https://media.mattfisher.io/thumbnails/thumb.jpg",
      "data": {
        "artist": "Matt Fisher",
        "year": 2025,
        "tags": ["#videos"],
        "notes": "Demo video",
        "media_url": "https://media.mattfisher.io/videos/2025-10-24/demo.mp4",
        "media_type": "video/mp4",
        "media_size": 524288000,
        "uploaded_at": "2025-10-24T10:00:00Z"
      },
      "created_at": "2025-10-24T09:00:00Z",
      "updated_at": "2025-10-24T10:05:00Z"
    }
  ]
}
```

**Import Logic**: No changes needed—existing import logic (from spec 001) handles JSON `data` column. New media keys imported automatically.

---

## Performance Considerations

### No Additional Indexes Required

- `media_url` queries use `json_extract()`—acceptable performance for current scale (2000+ pins)
- If media-specific queries become slow, add functional index:

```sql
-- Optional: Index on media_url presence (if needed)
CREATE INDEX idx_pins_has_media ON pins((json_extract(data, '$.media_url') IS NOT NULL));

-- Optional: Index on media_type (if needed)
CREATE INDEX idx_pins_media_type ON pins((json_extract(data, '$.media_type')));
```

**Decision**: Defer indexing to post-MVP. Current scale doesn't require it.

### JSON Column Size Impact

- Average media metadata: ~200 bytes per pin (URL + type + size + timestamp)
- 2000 pins with media: ~400KB total
- Negligible impact on database size

---

## Validation & Constraints

**Application-Layer Validation** (not database constraints):

```javascript
function validateMediaMetadata(mediaData) {
  // Required fields
  if (!mediaData.media_url) {
    throw new Error('media_url is required');
  }

  // URL format
  if (!mediaData.media_url.startsWith('https://')) {
    throw new Error('media_url must be HTTPS URL');
  }

  // MIME type format
  if (mediaData.media_type && !mediaData.media_type.includes('/')) {
    throw new Error('media_type must be valid MIME type (e.g., video/mp4)');
  }

  // File size positive integer
  if (mediaData.media_size !== undefined && mediaData.media_size <= 0) {
    throw new Error('media_size must be positive integer');
  }

  // Timestamp ISO 8601
  if (mediaData.uploaded_at && isNaN(Date.parse(mediaData.uploaded_at))) {
    throw new Error('uploaded_at must be ISO 8601 timestamp');
  }

  return true;
}
```

---

## Migration Strategy

**No migration required**. This feature extends existing JSON column with new keys. Backward compatible:

- Existing pins without media metadata: No changes
- New pins with media metadata: Add new keys to JSON
- Export/import: Works automatically (JSON column flexibility)

**Constitution Check**: ✓ PASS—No schema changes, no migration complexity, pure JSON column extension.

---

## Next Steps

1. Define contracts for R2 upload and URL operations (scripts/lib/r2-config.js, scripts/upload-to-r2.js)
2. Create quickstart guide for R2 setup, CLI usage, and pin integration
3. Update plan.md with data model design decisions
