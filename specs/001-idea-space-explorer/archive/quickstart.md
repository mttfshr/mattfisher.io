# Quickstart: Idea-Space Explorer

**Feature**: 001-idea-space-explorer | **Date**: 2025-10-25

## Goal

Get the spatial canvas running in Create mode with basic drag-and-drop functionality in under 2 hours.

## Prerequisites

- VitePress project already set up (`docs/.vitepress/`)
- SQLite database with `better-sqlite3` configured
- Vue 3 Composition API familiarity
- Node.js 18+ installed

## Step 1: Install Dependencies (5 min)

```bash
npm install konva vue-konva better-sqlite3
npm install --save-dev @types/better-sqlite3
```

**Verify**:
```bash
npm list konva vue-konva
# Should show installed versions
```

## Step 2: Database Setup (10 min)

Create `/scripts/db-setup-001.sql`:

```sql
-- Idea-Space Explorer Tables

CREATE TABLE IF NOT EXISTS collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  tag_query TEXT NOT NULL,
  visibility TEXT NOT NULL CHECK(visibility IN ('public', 'private')) DEFAULT 'private',
  sort_order TEXT CHECK(sort_order IN ('manual', 'date', 'alpha')) DEFAULT 'manual',
  viewport_state TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK(type IN ('pin', 'workbook', 'log', 'note')),
  title TEXT NOT NULL,
  url TEXT,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS collection_positions (
  collection_id INTEGER NOT NULL,
  item_id INTEGER NOT NULL,
  x REAL NOT NULL,
  y REAL NOT NULL,
  z_index INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (collection_id, item_id),
  FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

CREATE INDEX idx_collections_visibility ON collections(visibility);
CREATE INDEX idx_collections_slug ON collections(slug);
CREATE INDEX idx_items_type ON items(type);
CREATE INDEX idx_collection_positions_collection ON collection_positions(collection_id);
CREATE INDEX idx_collection_positions_item ON collection_positions(item_id);

-- Seed data for testing
INSERT INTO items (type, title, url, data) VALUES
  ('pin', 'Modular Synthesis Basics', 'https://example.com/synth', '{"tags": ["#music", "#synthesis"], "notes": "Great intro", "thumbnail": null}'),
  ('pin', 'Jazz History', 'https://example.com/jazz', '{"tags": ["#music", "#jazz"], "notes": "Comprehensive timeline", "thumbnail": null}'),
  ('pin', 'Abstract Art Movement', 'https://example.com/art', '{"tags": ["#art", "#abstract"], "notes": "Kandinsky and beyond", "thumbnail": null}');

INSERT INTO collections (name, slug, description, tag_query, visibility) VALUES
  ('Music Research', 'music-research', 'Exploring sound and synthesis', '{"type": "tag", "value": "#music"}', 'public'),
  ('Jazz Deep Dive', 'jazz', 'Jazz history and theory', '{"operator": "AND", "operands": [{"type": "tag", "value": "#music"}, {"type": "tag", "value": "#jazz"}]}', 'private');

-- Auto-position items in first collection (grid layout)
INSERT INTO collection_positions (collection_id, item_id, x, y, z_index)
SELECT 1, id, (ROW_NUMBER() OVER () - 1) % 10 * 200, (ROW_NUMBER() OVER () - 1) / 10 * 200, 0
FROM items
WHERE json_extract(data, '$.tags') LIKE '%#music%';
```

Run setup:
```bash
node -e "const db = require('better-sqlite3')('./data/ideas.db'); db.exec(require('fs').readFileSync('./scripts/db-setup-001.sql', 'utf8')); console.log('DB setup complete');"
```

**Verify**:
```bash
node -e "const db = require('better-sqlite3')('./data/ideas.db'); console.log(db.prepare('SELECT * FROM collections').all());"
# Should show 2 collections
```

## Step 3: Create Canvas Service (15 min)

Create `/docs/.vitepress/dev-tools/ideaSpaceService.js`:

```javascript
import Database from 'better-sqlite3';

const db = new Database('./data/ideas.db');

export const ideaSpaceService = {
  getCollectionItems(collectionId) {
    const items = db.prepare(`
      SELECT i.*, cp.x, cp.y, cp.z_index
      FROM items i
      JOIN collection_positions cp ON cp.item_id = i.id
      WHERE cp.collection_id = ?
      ORDER BY cp.z_index ASC
    `).all(collectionId);

    return items.map(item => ({
      ...item,
      data: JSON.parse(item.data)
    }));
  },

  positionItem(collectionId, itemId, x, y, zIndex = 0) {
    db.prepare(`
      INSERT INTO collection_positions (collection_id, item_id, x, y, z_index)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(collection_id, item_id) DO UPDATE SET
        x = excluded.x,
        y = excluded.y,
        z_index = excluded.z_index
    `).run(collectionId, itemId, x, y, zIndex);

    return {success: true, position: {x, y, z_index: zIndex}};
  },

  getViewportState(collectionId) {
    const result = db.prepare(`
      SELECT viewport_state FROM collections WHERE id = ?
    `).get(collectionId);

    if (!result?.viewport_state) {
      return {x: 0, y: 0, scale: 1.0};
    }

    return JSON.parse(result.viewport_state);
  },

  updateViewportState(collectionId, {x, y, scale}) {
    db.prepare(`
      UPDATE collections
      SET viewport_state = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(JSON.stringify({x, y, scale}), collectionId);

    return {success: true};
  }
};
```

## Step 4: Create Canvas Vue Component (30 min)

Create `/docs/.vitepress/theme/components/admin/IdeaSpaceCanvas.vue`:

```vue
<template>
  <div class="idea-space-canvas">
    <v-stage
      ref="stage"
      :config="stageConfig"
      @wheel="handleWheel"
      @mousedown="handleStageMouseDown"
    >
      <v-layer ref="layer">
        <!-- Item thumbnails -->
        <v-rect
          v-for="item in items"
          :key="item.id"
          :config="{
            x: item.x,
            y: item.y,
            width: 150,
            height: 150,
            fill: item.type === 'pin' ? '#3b82f6' : '#10b981',
            stroke: '#1f2937',
            strokeWidth: 2,
            draggable: true
          }"
          @dragend="handleDragEnd(item, $event)"
        />

        <!-- Item titles -->
        <v-text
          v-for="item in items"
          :key="`text-${item.id}`"
          :config="{
            x: item.x + 10,
            y: item.y + 10,
            text: item.title,
            fontSize: 14,
            fill: '#ffffff',
            width: 130,
            wrap: 'word'
          }"
        />
      </v-layer>
    </v-stage>

    <!-- Controls -->
    <div class="canvas-controls">
      <button @click="resetViewport">Reset View</button>
      <span>Zoom: {{ Math.round(stageConfig.scaleX * 100) }}%</span>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ideaSpaceService } from '../../dev-tools/ideaSpaceService.js';

const props = defineProps({
  collectionId: {type: Number, required: true}
});

const items = ref([]);
const stageConfig = reactive({
  width: window.innerWidth,
  height: window.innerHeight - 100,
  scaleX: 1,
  scaleY: 1,
  x: 0,
  y: 0,
  draggable: true
});

const stage = ref(null);

onMounted(async () => {
  // Load items and viewport state
  items.value = ideaSpaceService.getCollectionItems(props.collectionId);
  const viewport = ideaSpaceService.getViewportState(props.collectionId);

  stageConfig.x = viewport.x;
  stageConfig.y = viewport.y;
  stageConfig.scaleX = viewport.scale;
  stageConfig.scaleY = viewport.scale;

  // Save viewport on pan/zoom (debounced)
  window.addEventListener('resize', handleResize);
});

function handleDragEnd(item, event) {
  const node = event.target;
  const newX = node.x();
  const newY = node.y();

  ideaSpaceService.positionItem(props.collectionId, item.id, newX, newY);

  // Update local state
  item.x = newX;
  item.y = newY;

  console.log(`Item ${item.id} moved to (${newX}, ${newY})`);
}

function handleWheel(event) {
  event.evt.preventDefault();

  const scaleBy = 1.05;
  const stage = event.target.getStage();
  const oldScale = stage.scaleX();
  const pointer = stage.getPointerPosition();

  const newScale = event.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;

  // Clamp zoom
  if (newScale < 0.25 || newScale > 4) return;

  // Zoom to pointer position
  const mousePointTo = {
    x: (pointer.x - stage.x()) / oldScale,
    y: (pointer.y - stage.y()) / oldScale
  };

  stageConfig.scaleX = newScale;
  stageConfig.scaleY = newScale;
  stageConfig.x = pointer.x - mousePointTo.x * newScale;
  stageConfig.y = pointer.y - mousePointTo.y * newScale;

  saveViewport();
}

function handleStageMouseDown(event) {
  // Deselect if clicked on empty space
  if (event.target === stage.value.getStage()) {
    console.log('Clicked on canvas background');
  }
}

function resetViewport() {
  stageConfig.x = 0;
  stageConfig.y = 0;
  stageConfig.scaleX = 1;
  stageConfig.scaleY = 1;
  saveViewport();
}

function handleResize() {
  stageConfig.width = window.innerWidth;
  stageConfig.height = window.innerHeight - 100;
}

let saveViewportTimeout;
function saveViewport() {
  clearTimeout(saveViewportTimeout);
  saveViewportTimeout = setTimeout(() => {
    ideaSpaceService.updateViewportState(props.collectionId, {
      x: stageConfig.x,
      y: stageConfig.y,
      scale: stageConfig.scaleX
    });
  }, 500);
}
</script>

<style scoped>
.idea-space-canvas {
  position: relative;
  width: 100%;
  height: 100vh;
  background: #111827;
}

.canvas-controls {
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  gap: 10px;
  align-items: center;
  background: rgba(255, 255, 255, 0.9);
  padding: 10px 15px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.canvas-controls button {
  padding: 6px 12px;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.canvas-controls button:hover {
  background: #2563eb;
}
</style>
```

## Step 5: Integrate into Admin Page (10 min)

Update `/docs/admin.md` or create test page:

```markdown
---
layout: page
---

<script setup>
import IdeaSpaceCanvas from './.vitepress/theme/components/admin/IdeaSpaceCanvas.vue';
</script>

# Idea Space Explorer

<IdeaSpaceCanvas :collectionId="1" />
```

## Step 6: Register vue-konva Plugin (5 min)

Update `/docs/.vitepress/theme/index.mts`:

```typescript
import DefaultTheme from 'vitepress/theme';
import VueKonva from 'vue-konva';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.use(VueKonva);
  }
};
```

## Step 7: Test It! (10 min)

Start dev server:
```bash
npm run docs:dev
```

Navigate to `http://localhost:5173/admin` (or your test page).

**Expected Behavior**:
1. You see a dark canvas with 2-3 colored rectangles (items from seed data)
2. You can drag rectangles to new positions
3. You can pan the canvas (click and drag on empty space)
4. You can zoom with mouse wheel
5. Item positions persist after page refresh

**Debugging**:
- Check browser console for errors
- Verify DB has items: `SELECT * FROM collection_positions;`
- Check Konva is loaded: Look for `<canvas>` element in DOM

## Step 8: Add More Items (Optional, 15 min)

Create a simple "Add Item" form:

```vue
<template>
  <div class="add-item-form">
    <input v-model="newItem.title" placeholder="Title" />
    <input v-model="newItem.url" placeholder="URL" />
    <input v-model="tagsInput" placeholder="Tags (#music #jazz)" />
    <button @click="addItem">Add Item</button>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import Database from 'better-sqlite3';

const db = new Database('./data/ideas.db');

const newItem = ref({title: '', url: ''});
const tagsInput = ref('');

function addItem() {
  const tags = tagsInput.value.split(' ').filter(t => t.startsWith('#'));

  const result = db.prepare(`
    INSERT INTO items (type, title, url, data)
    VALUES (?, ?, ?, ?)
  `).run('pin', newItem.value.title, newItem.value.url, JSON.stringify({
    tags,
    notes: '',
    thumbnail: null
  }));

  console.log(`Created item ${result.lastInsertRowid}`);

  // Auto-position in collection 1 (grid layout)
  const count = db.prepare('SELECT COUNT(*) as c FROM collection_positions WHERE collection_id = 1').get().c;
  const x = (count % 10) * 200;
  const y = Math.floor(count / 10) * 200;

  db.prepare(`
    INSERT INTO collection_positions (collection_id, item_id, x, y, z_index)
    VALUES (1, ?, ?, ?, 0)
  `).run(result.lastInsertRowid, x, y);

  // Refresh canvas (emit event or use Pinia store)
  location.reload();
}
</script>
```

## Next Steps

Now that you have the basic canvas working:

1. **Add Search** (FR-026-027): Implement FTS5 full-text search
2. **Collection Switcher** (FR-012-020): Add dropdown to switch between collections
3. **Tag Query Builder** (FR-014-015): Build visual query builder UI
4. **Export/Import** (FR-036-040): Implement JSON export/import buttons
5. **Show Mode** (FR-021-025): Generate static pages at build time

Refer to [contracts/](./contracts/) for detailed API specs for each feature.

## Troubleshooting

### Canvas not rendering
- Check vue-konva is installed: `npm list vue-konva`
- Verify `app.use(VueKonva)` in theme/index.mts
- Check browser console for Konva errors

### Items not draggable
- Verify `draggable: true` in v-rect config
- Check z-index ordering (text layer might be on top)

### Positions not persisting
- Check DB write permissions
- Verify `positionItem()` SQL syntax
- Check browser console for DB errors

### Performance issues (lag during drag)
- Enable Konva layer caching: `layer.cache()`
- Implement viewport culling (only render visible items)
- Reduce item complexity (simpler shapes)

## Performance Benchmarks

After implementing this quickstart, you should see:
- **Drag latency**: <16ms (60fps)
- **Item load time**: <100ms for 50 items
- **Viewport save**: <10ms (debounced, non-blocking)

For 2000+ items, see [research.md](./research.md) for virtualization strategies.
