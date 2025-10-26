# Quickstart: Multi-Type Creative Work

**Feature**: 010-multi-type-creative-work | **Time to Working Demo**: 2-3 hours

## Prerequisites

- Spec 001 (Idea-Space Explorer) implemented (items table, collections, tags, VitePress)
- Node.js 18+
- SQLite database (workspace.db)
- VitePress 1.x running

## Step 1: Install Dependencies (5 minutes)

```bash
npm install photoswipe howler dompurify
```

**Packages**:
- `photoswipe` (50KB): Image lightbox with zoom/pan
- `howler` (7KB): Audio player with cross-browser support
- `dompurify` (5KB): Sanitize markdown HTML output

---

## Step 2: Database Migration (10 minutes)

Add `type` field to existing `items` table:

```bash
# Open SQLite database
sqlite3 workspace.db
```

```sql
-- Step 1: Add type column (default to video for existing rows)
ALTER TABLE items ADD COLUMN type TEXT NOT NULL DEFAULT 'video';

-- Step 2: Verify all existing rows have type = 'video'
SELECT id, title, type FROM items;

-- Step 3: Create new table with CHECK constraint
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

-- Step 4: Copy data
INSERT INTO items_new SELECT * FROM items;

-- Step 5: Drop old table and rename
DROP TABLE items;
ALTER TABLE items_new RENAME TO items;

-- Step 6: Recreate indexes
CREATE INDEX idx_items_type ON items(type);
CREATE INDEX idx_items_public ON items(public);
CREATE INDEX idx_items_created ON items(created_at DESC);
CREATE INDEX idx_items_type_public ON items(type, public);

-- Step 7: Verify
PRAGMA table_info(items);
SELECT COUNT(*), type FROM items GROUP BY type;

-- Exit
.quit
```

**Verify Migration**:
```bash
sqlite3 workspace.db "SELECT type, COUNT(*) FROM items GROUP BY type;"
```

Expected output:
```
video|5
```

---

## Step 3: Create Type Registry (15 minutes)

Create type metadata service:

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
      return null;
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
      if (!data.content || data.content.trim() === '') {
        return 'Content is required';
      }
      if (!data.publish_date || !isValidDate(data.publish_date)) {
        return 'Valid publish date (YYYY-MM-DD) is required';
      }
      return null;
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

## Step 4: Extend Item Service (20 minutes)

Update existing item service to support all types:

**File**: `docs/.vitepress/theme/services/itemService.js`

```javascript
import Database from 'better-sqlite3';
import { TYPE_REGISTRY } from './typeRegistry.js';

const db = new Database('workspace.db');

export function createItem(type, data) {
  // Validate type
  if (!TYPE_REGISTRY[type]) {
    return { success: false, error: `Invalid type: ${type}` };
  }

  // Validate data
  const validation = TYPE_REGISTRY[type].validate(data.data);
  if (validation) {
    return { success: false, error: validation };
  }

  // Insert
  const result = db.prepare(`
    INSERT INTO items (type, title, url, data, public, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `).run(
    type,
    data.title,
    data.url || null,
    JSON.stringify(data.data),
    data.public ? 1 : 0
  );

  return { success: true, itemId: result.lastInsertRowid };
}

export function getItemsByType(type, includePrivate = false) {
  const query = includePrivate
    ? 'SELECT * FROM items WHERE type = ? ORDER BY created_at DESC'
    : 'SELECT * FROM items WHERE type = ? AND public = 1 ORDER BY created_at DESC';

  return db.prepare(query).all(type);
}

export function getItem(itemId, includePrivate = false) {
  const query = includePrivate
    ? 'SELECT * FROM items WHERE id = ?'
    : 'SELECT * FROM items WHERE id = ? AND public = 1';

  return db.prepare(query).get(itemId);
}

export function updateItem(itemId, updates) {
  const existing = db.prepare('SELECT * FROM items WHERE id = ?').get(itemId);
  if (!existing) {
    return { success: false, error: 'Item not found' };
  }

  // Merge data
  const existingData = JSON.parse(existing.data || '{}');
  const updatedData = { ...existingData, ...updates.data };

  // Update
  db.prepare(`
    UPDATE items
    SET title = COALESCE(?, title),
        url = COALESCE(?, url),
        data = COALESCE(?, data),
        public = COALESCE(?, public),
        updated_at = datetime('now')
    WHERE id = ?
  `).run(
    updates.title || null,
    updates.url || null,
    updates.data ? JSON.stringify(updatedData) : null,
    updates.public !== undefined ? (updates.public ? 1 : 0) : null,
    itemId
  );

  return { success: true };
}

export function deleteItem(itemId) {
  // Delete item
  db.prepare('DELETE FROM items WHERE id = ?').run(itemId);

  // Clean up related_work arrays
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

export function getRelatedWork(itemId) {
  const item = db.prepare('SELECT data FROM items WHERE id = ?').get(itemId);
  if (!item) return [];

  const itemData = JSON.parse(item.data || '{}');
  const relatedIds = itemData.related_work || [];

  if (relatedIds.length === 0) return [];

  const placeholders = relatedIds.map(() => '?').join(',');
  return db.prepare(
    `SELECT * FROM items WHERE id IN (${placeholders}) AND public = 1`
  ).all(...relatedIds);
}
```

---

## Step 5: Create Type-Specific Components (30 minutes)

### Image Viewer Component

**File**: `docs/.vitepress/theme/components/ImageViewer.vue`

```vue
<template>
  <div class="image-viewer">
    <a
      :href="item.data.image_url"
      :data-pswp-width="item.data.width"
      :data-pswp-height="item.data.height"
      target="_blank"
    >
      <img
        :src="item.data.image_url"
        :alt="item.data.alt_text"
        :width="item.data.width"
        :height="item.data.height"
      />
    </a>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';

const props = defineProps({
  item: Object
});

let lightbox;

onMounted(() => {
  lightbox = new PhotoSwipeLightbox({
    gallery: '.image-viewer',
    children: 'a',
    pswpModule: () => import('photoswipe')
  });
  lightbox.init();
});
</script>

<style scoped>
.image-viewer img {
  max-width: 100%;
  height: auto;
  cursor: zoom-in;
}
</style>
```

### Audio Player Component

**File**: `docs/.vitepress/theme/components/AudioPlayer.vue`

```vue
<template>
  <div class="audio-player">
    <button @click="togglePlay" class="play-pause">
      {{ isPlaying ? 'Pause' : 'Play' }}
    </button>

    <div class="scrubber">
      <input
        type="range"
        min="0"
        :max="duration"
        :value="currentTime"
        @input="seek"
      />
    </div>

    <div class="time">
      <span>{{ formatTime(currentTime) }}</span> /
      <span>{{ formatTime(duration) }}</span>
    </div>

    <input
      type="range"
      class="volume"
      min="0"
      max="1"
      step="0.01"
      :value="volume"
      @input="setVolume"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { Howl } from 'howler';

const props = defineProps({
  item: Object
});

const isPlaying = ref(false);
const currentTime = ref(0);
const duration = ref(props.item.data.duration);
const volume = ref(1);

let sound;
let progressInterval;

onMounted(() => {
  sound = new Howl({
    src: [props.item.data.audio_url],
    format: ['mp3', 'ogg'],
    html5: true,
    onplay: () => {
      isPlaying.value = true;
      progressInterval = setInterval(() => {
        currentTime.value = sound.seek();
      }, 100);
    },
    onpause: () => {
      isPlaying.value = false;
      clearInterval(progressInterval);
    },
    onend: () => {
      isPlaying.value = false;
      currentTime.value = 0;
      clearInterval(progressInterval);
    }
  });
});

onUnmounted(() => {
  if (sound) sound.unload();
  if (progressInterval) clearInterval(progressInterval);
});

function togglePlay() {
  if (isPlaying.value) {
    sound.pause();
  } else {
    sound.play();
  }
}

function seek(event) {
  sound.seek(parseFloat(event.target.value));
  currentTime.value = parseFloat(event.target.value);
}

function setVolume(event) {
  const vol = parseFloat(event.target.value);
  sound.volume(vol);
  volume.value = vol;
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
</script>

<style scoped>
.audio-player {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
}

.play-pause {
  padding: 0.5rem 1rem;
  background: var(--vp-c-brand);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.scrubber {
  flex: 1;
}

.scrubber input {
  width: 100%;
}

.volume {
  width: 100px;
}
</style>
```

### Markdown Renderer Component

**File**: `docs/.vitepress/theme/components/MarkdownRenderer.vue`

```vue
<template>
  <div class="markdown-content" v-html="renderedHtml"></div>
</template>

<script setup>
import { computed } from 'vue';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

const props = defineProps({
  content: String
});

const renderedHtml = computed(() => {
  const rawHtml = marked.parse(props.content);
  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: ['p', 'a', 'strong', 'em', 'code', 'pre', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'hr', 'br', 'img'],
    ALLOWED_ATTR: ['href', 'class', 'src', 'alt', 'title']
  });
});
</script>

<style scoped>
.markdown-content {
  line-height: 1.6;
}

.markdown-content h1 {
  font-size: 2em;
  margin-top: 0;
}

.markdown-content h2 {
  font-size: 1.5em;
  margin-top: 1.5em;
}

.markdown-content pre {
  background: var(--vp-c-bg-soft);
  padding: 1rem;
  border-radius: 4px;
  overflow-x: auto;
}

.markdown-content code {
  background: var(--vp-c-bg-soft);
  padding: 0.2em 0.4em;
  border-radius: 3px;
  font-family: monospace;
}

.markdown-content blockquote {
  border-left: 4px solid var(--vp-c-brand);
  padding-left: 1rem;
  margin-left: 0;
  color: var(--vp-c-text-2);
}
</style>
```

### Interactive Embed Component

**File**: `docs/.vitepress/theme/components/InteractiveEmbed.vue`

```vue
<template>
  <div class="interactive-embed">
    <iframe
      :src="item.data.embed_url"
      sandbox="allow-scripts allow-same-origin allow-popups"
      allow="accelerometer; gyroscope"
      :width="item.data.width || '100%'"
      :height="item.data.height || 600"
      frameborder="0"
      loading="lazy"
    ></iframe>
  </div>
</template>

<script setup>
const props = defineProps({
  item: Object
});
</script>

<style scoped>
.interactive-embed {
  width: 100%;
  max-width: 100%;
}

.interactive-embed iframe {
  width: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}
</style>
```

---

## Step 6: Update Item Editor (Create Mode) (30 minutes)

Extend existing ItemEditor.vue with type-specific forms:

**File**: `docs/.vitepress/theme/components/ItemEditor.vue` (partial)

```vue
<template>
  <div class="item-editor">
    <h2>{{ isNew ? 'Create' : 'Edit' }} Item</h2>

    <!-- Type Selector (new items only) -->
    <div v-if="isNew" class="field">
      <label>Type</label>
      <select v-model="item.type">
        <option value="video">Video</option>
        <option value="image">Image</option>
        <option value="sound">Sound Clip</option>
        <option value="interactive">Interactive</option>
        <option value="post">Post</option>
        <option value="note">Note</option>
      </select>
    </div>

    <!-- Common Fields -->
    <div class="field">
      <label>Title</label>
      <input v-model="item.title" type="text" required />
    </div>

    <div class="field">
      <label>Public</label>
      <input v-model="item.public" type="checkbox" />
    </div>

    <!-- Type-Specific Fields -->
    <VideoFields v-if="item.type === 'video'" v-model="item.data" />
    <ImageFields v-if="item.type === 'image'" v-model="item.data" />
    <SoundFields v-if="item.type === 'sound'" v-model="item.data" />
    <InteractiveFields v-if="item.type === 'interactive'" v-model="item.data" />
    <PostFields v-if="item.type === 'post' || item.type === 'note'" v-model="item.data" />

    <!-- Common Fields (all types) -->
    <div class="field">
      <label>Tags (comma-separated)</label>
      <input v-model="tagsInput" type="text" />
    </div>

    <div class="field">
      <label>Description</label>
      <textarea v-model="item.data.description" rows="4"></textarea>
    </div>

    <div class="actions">
      <button @click="save">Save</button>
      <button @click="cancel">Cancel</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { createItem, updateItem } from '../services/itemService.js';
import VideoFields from './fields/VideoFields.vue';
import ImageFields from './fields/ImageFields.vue';
import SoundFields from './fields/SoundFields.vue';
import InteractiveFields from './fields/InteractiveFields.vue';
import PostFields from './fields/PostFields.vue';

const props = defineProps({
  existingItem: Object
});

const emit = defineEmits(['saved', 'cancelled']);

const isNew = computed(() => !props.existingItem);

const item = ref(props.existingItem || {
  type: 'video',
  title: '',
  public: false,
  data: {}
});

const tagsInput = ref((item.value.data.tags || []).join(', '));

function save() {
  // Parse tags
  item.value.data.tags = tagsInput.value
    .split(',')
    .map(t => t.trim())
    .filter(t => t.length > 0);

  if (isNew.value) {
    createItem(item.value.type, item.value);
  } else {
    updateItem(item.value.id, item.value);
  }

  emit('saved');
}

function cancel() {
  emit('cancelled');
}
</script>
```

**Create field components**:
- `VideoFields.vue`: vimeo_id, duration, thumbnail
- `ImageFields.vue`: image_url, width, height, alt_text
- `SoundFields.vue`: audio_url, duration, waveform_url
- `InteractiveFields.vue`: embed_url, thumbnail, interaction_type, width, height
- `PostFields.vue`: content (textarea), publish_date, excerpt

---

## Step 7: Test All Types (20 minutes)

### 7a. Create Test Items

```javascript
// Create one of each type via Create mode or direct DB insert

// Video (already exists)
// Image
db.prepare(`
  INSERT INTO items (type, title, data, public)
  VALUES ('image', 'Test Image', ?, 1)
`).run(JSON.stringify({
  image_url: 'https://picsum.photos/1920/1080',
  width: 1920,
  height: 1080,
  alt_text: 'Random test image',
  tags: ['test', 'image'],
  description: 'Test image from Lorem Picsum'
}));

// Sound Clip
db.prepare(`
  INSERT INTO items (type, title, data, public)
  VALUES ('sound', 'Test Sound', ?, 1)
`).run(JSON.stringify({
  audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  duration: 360,
  tags: ['test', 'music'],
  description: 'Test audio file'
}));

// Interactive
db.prepare(`
  INSERT INTO items (type, title, data, public)
  VALUES ('interactive', 'Test Sketch', ?, 1)
`).run(JSON.stringify({
  embed_url: 'https://editor.p5js.org/p5/full/L-hcB2WN-',
  thumbnail: 'https://picsum.photos/800/600',
  interaction_type: 'p5.js',
  tags: ['test', 'generative'],
  description: 'Test p5.js sketch'
}));

// Post
db.prepare(`
  INSERT INTO items (type, title, data, public)
  VALUES ('post', 'Test Post', ?, 1)
`).run(JSON.stringify({
  content: '# Test Post\n\nThis is a **test post** with markdown.',
  publish_date: '2025-10-26',
  excerpt: 'Test post with markdown',
  tags: ['test', 'writing']
}));
```

### 7b. Verify Rendering

1. Start dev server: `npm run docs:dev`
2. Navigate to `/items/[id]` for each type
3. Verify:
   - ✅ Video embeds and plays
   - ✅ Image displays with lightbox on click
   - ✅ Audio player has controls and plays sound
   - ✅ Interactive iframe embeds
   - ✅ Post/note renders markdown

### 7c. Test Mixed Collection

Create collection with tag rule matching "test":

```sql
INSERT INTO collections (name, slug, tag_query, visibility)
VALUES ('Test Collection', 'test-collection', '{"type":"tag","value":"test"}', 'public');
```

Navigate to `/collections/test-collection` and verify all 5 types appear.

---

## Working Demo Checklist

✅ **Database migrated** with type field and CHECK constraint
✅ **Type registry created** with validation for all 6 types
✅ **Item service extended** with type-aware CRUD operations
✅ **Components created** for image, audio, interactive, markdown rendering
✅ **Item editor updated** with type-specific forms
✅ **Test items created** (one of each type)
✅ **All types render correctly** in Show mode
✅ **Mixed-type collection works** (tag-based filtering)

---

## Next Steps

1. **Related work UI**: Add "Related Work" section to item detail pages
2. **Type filtering**: Add type filter to collection views
3. **Export/import**: Extend export service to include all types
4. **Search**: Add type filter to search UI
5. **Performance**: Add lazy loading for grids with 50+ items
6. **E2E tests**: Write Playwright tests for all type presentations
7. **Waveform visualization**: Implement waveform rendering for sound clips (optional)

---

## Troubleshooting

**Issue**: Migration fails with "duplicate column name: type"

**Solution**: Type column already exists. Skip ALTER TABLE step and proceed to table recreation.

---

**Issue**: photoswipe lightbox doesn't open

**Solution**: Ensure `data-pswp-width` and `data-pswp-height` attributes are present on `<a>` tag. Check browser console for errors.

---

**Issue**: Audio doesn't play on mobile

**Solution**: Howler.js requires user interaction to unlock audio on mobile. Add a "tap to enable audio" button if needed.

---

**Issue**: Markdown content renders unstyled

**Solution**: Ensure MarkdownRenderer.vue styles are loaded. Check that VitePress theme CSS variables are available.

---

**Issue**: Interactive iframe shows "refused to connect"

**Solution**: Some sites block iframe embedding (X-Frame-Options). Use embeds from CodePen, p5.js Editor, or Glitch which allow iframe embedding.

---

## Summary

**Time Investment**: 2-3 hours

**Key Files Created**:
- `typeRegistry.js` (type metadata)
- `ImageViewer.vue` (photoswipe lightbox)
- `AudioPlayer.vue` (howler.js player)
- `MarkdownRenderer.vue` (marked + DOMPurify)
- `InteractiveEmbed.vue` (iframe with sandbox)
- Extended `ItemEditor.vue` (type-specific forms)

**Database Changes**:
- Added `type` field to `items` table
- CHECK constraint for 6 types
- Indexes on type and type+public

**Result**: All 6 creative work types can be created, edited, and displayed with appropriate type-specific presentation. Collections support mixed types. Related work links work across types.
