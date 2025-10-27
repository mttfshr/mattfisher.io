# Item Type Schemas

**Spec**: 010-multi-type-creative-work  
**Task**: T010-022  
**Purpose**: JSON schema definitions for all 8 content types

---

## Overview

All items in the system share a common structure with type-specific metadata stored in the `data` JSON field.

### Common Fields (All Types)

```typescript
interface Item {
  id: number;                    // Auto-increment primary key
  type: ItemType;                // One of 8 content types
  title: string;                 // Display title
  slug: string;                  // URL-friendly identifier (unique)
  data: TypeSpecificData;        // JSON: type-specific metadata
  public: boolean;               // Visibility (0=private, 1=public)
  created_at: string;            // ISO 8601 datetime
  updated_at: string;            // ISO 8601 datetime
}

type ItemType = 
  | 'video' 
  | 'image' 
  | 'sound' 
  | 'interactive'
  | 'post' 
  | 'note' 
  | 'pin' 
  | 'log';
```

### Common Data Fields (Optional for All Types)

```typescript
interface CommonDataFields {
  tags?: string[];              // Array of tag strings
  description?: string;          // Markdown description
  notes?: string;                // Private notes (Create mode only)
  related_work?: number[];       // Array of item IDs
}
```

---

## Type-Specific Schemas

### 1. Video

**Purpose**: Creative work videos hosted on Vimeo

```typescript
interface VideoData extends CommonDataFields {
  vimeo_id: string;              // Required: Vimeo video ID
  duration: number;              // Required: Duration in seconds
  thumbnail: string;             // Required: Thumbnail image URL
  platform?: 'vimeo';            // Optional: Video platform
}
```

**Example**:
```json
{
  "type": "video",
  "title": "Performance 2024",
  "slug": "performance-2024",
  "data": {
    "vimeo_id": "123456789",
    "duration": 180,
    "thumbnail": "https://i.vimeocdn.com/video/123456789_640.jpg",
    "platform": "vimeo",
    "tags": ["performance", "live", "experimental"],
    "description": "A live performance captured in 2024."
  },
  "public": true
}
```

**Validation Rules**:
- `vimeo_id` must be present
- `duration` must be a positive number
- `thumbnail` must be a valid URL

---

### 2. Image

**Purpose**: Creative work images (photography, design, art)

```typescript
interface ImageData extends CommonDataFields {
  image_url: string;             // Required: Image file URL
  width: number;                 // Required: Image width in pixels
  height: number;                // Required: Image height in pixels
  alt_text?: string;             // Optional: Accessibility alt text
}
```

**Example**:
```json
{
  "type": "image",
  "title": "Abstract Composition #5",
  "slug": "abstract-composition-5",
  "data": {
    "image_url": "https://cdn.example.com/images/abstract-5.jpg",
    "width": 1920,
    "height": 1080,
    "alt_text": "Abstract digital composition with geometric shapes",
    "tags": ["visual", "abstract", "digital"],
    "description": "Part of the Abstract series exploring form and color."
  },
  "public": true
}
```

**Validation Rules**:
- `image_url` must be present and valid URL
- `width` and `height` must be positive numbers
- `alt_text` recommended for accessibility

---

### 3. Sound

**Purpose**: Creative work audio clips and music

```typescript
interface SoundData extends CommonDataFields {
  audio_url: string;             // Required: Audio file URL
  duration: number;              // Required: Duration in seconds
  waveform_url?: string;         // Optional: Waveform data URL (JSON)
}
```

**Example**:
```json
{
  "type": "sound",
  "title": "Ambient Drone #3",
  "slug": "ambient-drone-3",
  "data": {
    "audio_url": "https://cdn.example.com/audio/drone-3.mp3",
    "duration": 240,
    "waveform_url": "https://cdn.example.com/waveforms/drone-3.json",
    "tags": ["sound", "ambient", "drone"],
    "description": "Experimental ambient piece using modular synthesis."
  },
  "public": true
}
```

**Validation Rules**:
- `audio_url` must be present and valid URL
- `duration` must be a positive number
- `waveform_url` optional but must be valid URL if present

---

### 4. Interactive

**Purpose**: Creative work (p5.js sketches, WebGL, interactive SVG)

```typescript
interface InteractiveData extends CommonDataFields {
  embed_url: string;             // Required: iframe source URL
  interaction_type: string;      // Required: Type (p5.js, WebGL, etc.)
  thumbnail?: string;            // Optional: Preview image URL
  width?: number;                // Optional: Embed width in pixels
  height?: number;               // Optional: Embed height in pixels
}
```

**Example**:
```json
{
  "type": "interactive",
  "title": "Generative Pattern #12",
  "slug": "generative-pattern-12",
  "data": {
    "embed_url": "https://editor.p5js.org/mattfisher/full/abc123",
    "interaction_type": "p5.js",
    "thumbnail": "https://cdn.example.com/thumbs/pattern-12.png",
    "width": 800,
    "height": 600,
    "tags": ["interactive", "p5js", "generative"],
    "description": "Click to interact with generative pattern algorithm."
  },
  "public": true
}
```

**Validation Rules**:
- `embed_url` must be present and valid URL
- `interaction_type` must be present
- `width` and `height` optional but must be positive if present

---

### 5. Post

**Purpose**: Polished writing and articles

```typescript
interface PostData extends CommonDataFields {
  content: string;               // Required: Markdown content
  publish_date?: string;         // Optional: Publish date (YYYY-MM-DD)
  excerpt?: string;              // Optional: Brief summary
}
```

**Example**:
```json
{
  "type": "post",
  "title": "Thoughts on Creative Process",
  "slug": "thoughts-on-creative-process",
  "data": {
    "content": "# Creative Process\n\nSome reflections on methodology...",
    "publish_date": "2025-10-26",
    "excerpt": "Reflections on creative methodology and practice.",
    "tags": ["writing", "process", "methodology"]
  },
  "public": true
}
```

**Validation Rules**:
- `content` must be present and non-empty
- `publish_date` optional but must be valid ISO date if present
- Markdown will be rendered to HTML in Show mode

---

### 6. Note

**Purpose**: Rough notes and working thoughts

```typescript
interface NoteData extends CommonDataFields {
  content: string;               // Required: Plain text or markdown
}
```

**Example**:
```json
{
  "type": "note",
  "title": "Quick Technique Note",
  "slug": "quick-technique-note",
  "data": {
    "content": "Discovered interesting technique with modular feedback...",
    "tags": ["notes", "technical"],
    "notes": "Private reminder to explore this further"
  },
  "public": false
}
```

**Validation Rules**:
- `content` must be present and non-empty
- Notes typically kept private during development

---

### 7. Pin

**Purpose**: Bookmarks and research links from external sources

```typescript
interface PinData extends CommonDataFields {
  source_url: string;            // Required: The bookmarked URL
  source?: string;               // Optional: Platform (youtube, web, etc.)
  source_id?: string;            // Optional: Platform-specific ID
  synced_at?: string;            // Optional: When imported (ISO 8601)
}
```

**Example**:
```json
{
  "type": "pin",
  "title": "Interesting Music Theory Article",
  "slug": "interesting-music-theory-article",
  "data": {
    "source_url": "https://example.com/article",
    "source": "web",
    "synced_at": "2025-10-26T10:00:00Z",
    "tags": ["research", "reading", "music"],
    "description": "Great breakdown of modal interchange concepts."
  },
  "public": true
}
```

**Validation Rules**:
- `source_url` must be present and valid URL
- `source` optional but useful for filtering
- Created by Spec 002 (Bookmark Sync)

---

### 8. Log

**Purpose**: Microblog chronological entries

```typescript
interface LogData extends CommonDataFields {
  content: string;               // Required: Short entry text
  publish_date?: string;         // Optional: Publish date (YYYY-MM-DD)
}
```

**Example**:
```json
{
  "type": "log",
  "title": "Daily Log - Oct 26",
  "slug": "daily-log-oct-26",
  "data": {
    "content": "Worked on sound design today. Made progress on ambient textures!",
    "publish_date": "2025-10-26",
    "tags": ["log", "daily"]
  },
  "public": true
}
```

**Validation Rules**:
- `content` must be present and non-empty
- Typically short-form entries (microblog style)
- Created by Spec 005 (Microblog View)

---

## Usage in Code

### Creating Items with Type-Specific Data

```javascript
import { itemsService } from '../services/items.js';
import { validators } from '../services/validators.js';

// Validate before creating
const videoData = {
  vimeo_id: '123456',
  duration: 180,
  thumbnail: 'https://...'
};

const validation = validators.validateItem('video', videoData);
if (!validation.valid) {
  console.error('Validation errors:', validation.errors);
  return;
}

// Create item
const item = itemsService.create({
  type: 'video',
  title: 'My Video',
  data: videoData,
  public: true
});
```

### Rendering Type-Specific Components

```vue
<script setup>
import { computed } from 'vue';

const props = defineProps({
  item: { type: Object, required: true }
});

const componentMap = {
  video: () => import('./VideoPreview.vue'),
  image: () => import('./ImagePreview.vue'),
  sound: () => import('./SoundPreview.vue'),
  // ... other types
};

const component = computed(() => componentMap[props.item.type]);
</script>

<template>
  <component :is="component" :item="item" />
</template>
```

---

## Schema Evolution

### Adding New Fields

When adding optional fields to existing types:

1. Update type definition in this document
2. No migration needed (JSON columns are flexible)
3. Existing items work without new fields
4. New items can include new fields

### Adding New Types

When adding new content types (beyond the 8 defined):

1. Update `items` table CHECK constraint
2. Create migration to add type to enum
3. Add validator in `validators.js`
4. Create preview and detail components
5. Update this documentation

---

## References

- **Database Schema**: `/DATABASE-SCHEMA.md`
- **Validators**: `docs/.vitepress/services/validators.js`
- **Items Service**: `docs/.vitepress/services/items.js`
- **Spec 010**: `/specs/010-multi-type-creative-work/spec.md`
