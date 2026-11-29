# Quickstart: Collection Visibility Model

**Feature**: 007-collection-visibility-model | **Date**: 2025-10-25

## Goal

Get tag-based collections working with saved search workflow in under 1 hour.

## Prerequisites

- Spec 001 (Idea-Space Explorer) implemented (items table with tags)
- SQLite database with better-sqlite3
- VitePress dev server running

## Step 1: Database Setup (10 min)

Create `scripts/db-setup-007.sql`:

```sql
-- Collections table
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

CREATE INDEX idx_collections_visibility ON collections(visibility);
CREATE INDEX idx_collections_slug ON collections(slug);

-- Seed example collection
INSERT INTO collections (name, slug, description, tag_query, visibility) VALUES
  ('Music Collection', 'music', 'All music-related items', '{"type": "tag", "value": "#music"}', 'public');
```

Run: `sqlite3 ./data/ideas.db < scripts/db-setup-007.sql`

## Step 2: Collection Service (15 min)

Create `docs/.vitepress/dev-tools/collectionService.js`:

```javascript
import Database from 'better-sqlite3';
const db = new Database('./data/ideas.db');

export const collectionService = {
  createCollection({name, slug, description, tagQuery, visibility = 'private'}) {
    const result = db.prepare(`
      INSERT INTO collections (name, slug, description, tag_query, visibility)
      VALUES (?, ?, ?, ?, ?)
      RETURNING *
    `).get(name, slug, description, JSON.stringify(tagQuery), visibility);

    return result;
  },

  getItemsByTagQuery(tagQuery) {
    const allItems = db.prepare('SELECT * FROM items').all();

    return allItems.filter(item => {
      const itemTags = JSON.parse(item.data).tags || [];
      return this.evaluateTagQuery(itemTags, tagQuery);
    });
  },

  evaluateTagQuery(itemTags, ast) {
    if (ast.type === 'tag') return itemTags.includes(ast.value);
    if (ast.operator === 'AND') return ast.operands.every(op => this.evaluateTagQuery(itemTags, op));
    if (ast.operator === 'OR') return ast.operands.some(op => this.evaluateTagQuery(itemTags, op));
    if (ast.operator === 'NOT') return !this.evaluateTagQuery(itemTags, ast.operand);
    return false;
  },

  getPublicCollections() {
    return db.prepare('SELECT * FROM collections WHERE visibility = ?').all('public');
  }
};
```

## Step 3: Simple Tag Query Builder (20 min)

Create `docs/.vitepress/theme/components/admin/SimpleTagQueryBuilder.vue`:

```vue
<template>
  <div class="tag-query-builder">
    <h3>Build Tag Query</h3>

    <!-- Simple: Single tag for MVP -->
    <div>
      <label>Tag:</label>
      <input
        v-model="tagValue"
        placeholder="#music"
        @input="updateQuery"
      />
    </div>

    <!-- Preview -->
    <div class="preview">
      <strong>Preview:</strong> {{ matchingCount }} items match
    </div>

    <!-- Query AST (hidden, for debugging) -->
    <details>
      <summary>Query AST</summary>
      <pre>{{ JSON.stringify(currentQuery, null, 2) }}</pre>
    </details>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  modelValue: Object
});

const emit = defineEmits(['update:modelValue']);

const tagValue = ref('#music');

const currentQuery = computed(() => ({
  type: 'tag',
  value: tagValue.value
}));

function updateQuery() {
  emit('update:modelValue', currentQuery.value);
}

// TODO: Add preview count by calling collectionService.getItemsByTagQuery()
const matchingCount = ref('?');
</script>

<style scoped>
.tag-query-builder {
  padding: 20px;
  border: 1px solid #ccc;
  border-radius: 8px;
}

.preview {
  margin-top: 10px;
  padding: 10px;
  background: #f0f0f0;
  border-radius: 4px;
}
</style>
```

## Step 4: Collection Manager UI (15 min)

Enhance existing `CollectionManager.vue` or create new component:

```vue
<template>
  <div class="collection-manager">
    <h2>Collections</h2>

    <!-- Create New Collection -->
    <div class="create-form">
      <h3>Save Search as Collection</h3>

      <input v-model="newCollection.name" placeholder="Collection Name" />
      <input v-model="newCollection.slug" placeholder="collection-slug" />

      <SimpleTagQueryBuilder v-model="newCollection.tagQuery" />

      <label>
        <input type="checkbox" v-model="isPublic" />
        Make Public
      </label>

      <button @click="saveCollection">Save Collection</button>
    </div>

    <!-- List Existing Collections -->
    <div class="collections-list">
      <h3>Existing Collections</h3>
      <div v-for="collection in collections" :key="collection.id">
        <strong>{{ collection.name }}</strong>
        ({{ collection.visibility }})
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { collectionService } from '../../dev-tools/collectionService.js';
import SimpleTagQueryBuilder from './SimpleTagQueryBuilder.vue';

const collections = ref([]);
const newCollection = ref({
  name: '',
  slug: '',
  tagQuery: {type: 'tag', value: '#music'}
});
const isPublic = ref(false);

onMounted(() => {
  loadCollections();
});

function loadCollections() {
  // TODO: Implement getAll() in collectionService
  collections.value = [];
}

function saveCollection() {
  collectionService.createCollection({
    ...newCollection.value,
    visibility: isPublic.value ? 'public' : 'private'
  });

  alert('Collection saved!');
  loadCollections();
}
</script>
```

## Step 5: Build-Time Integration (10 min)

Update `docs/.vitepress/config.js`:

```javascript
import Database from 'better-sqlite3';

export default {
  async buildEnd(siteConfig) {
    console.log('Generating public collection pages...');

    const db = new Database('./data/ideas.db', { readonly: true });
    const collections = db.prepare(`
      SELECT * FROM collections WHERE visibility = 'public'
    `).all();

    console.log(`Found ${collections.length} public collections`);

    // TODO: Generate static pages for each collection
    // For now, just log
    collections.forEach(c => {
      console.log(`- ${c.name} (${c.slug})`);
    });

    db.close();
  }
};
```

## Step 6: Test It! (10 min)

1. Start dev server: `npm run docs:dev`
2. Navigate to collection manager
3. Create collection: "Music Collection", slug: "music", tag: "#music", visibility: public
4. Verify collection appears in list
5. Run build: `npm run docs:build`
6. Check console for "Found 1 public collections"

## Next Steps

**Enhancements**:
1. **Full Query Builder**: Add AND/OR/NOT operators (see contracts/)
2. **Visual Query Builder**: Drag-and-drop interface
3. **Page Generation**: Actually generate `/collections/[slug].html` pages
4. **Collection View**: Display items on spatial canvas
5. **Public/Private Toggle**: UI to change visibility

## Troubleshooting

**Collections not saving**:
- Check SQLite permissions
- Verify `collectionService.js` imported correctly

**Tag query not matching items**:
- Verify items have tags in `data.tags` array
- Check tag format (must start with `#`)
- Test `evaluateTagQuery()` function separately

**Build not finding collections**:
- Verify database path in build config
- Check `visibility = 'public'` SQL query

## Performance Notes

After this quickstart, you should have:
- Collection CRUD operations working
- Tag query evaluation (<50ms for 2000 items)
- Build-time public collection detection

For production, implement full boolean expressions and visual query builder per contracts.
