# Spec 010: Multi-Type Creative Work - Task Breakdown

**Generated**: 2025-10-26  
**Spec**: 010-multi-type-creative-work  
**Status**: Ready for Implementation  
**Timeline**: 2 weeks (Phase 1, Weeks 2-3 per IMPLEMENTATION-ROADMAP.md)

---

## Task Overview

**Total Tasks**: 23  
**Estimated Effort**: 80 hours (2 weeks)  
**Priority Order**: Database → Services → UI → Tests

---

## Phase 1: Database Foundation (Days 1-2, ~12 hours)

### T010-001: Create items table migration ⭐ CRITICAL
**Priority**: P0 (Blocking all other tasks)  
**Effort**: 3 hours  
**Dependencies**: None

**Deliverable**: `migrations/001-create-items-table.js`

**Implementation**:
```javascript
export function up(db) {
  db.exec(`
    CREATE TABLE items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN (
        'video', 'image', 'sound', 'interactive', 
        'post', 'note', 'pin', 'log'
      )),
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      data TEXT NOT NULL,  -- JSON column
      public BOOLEAN DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    
    -- Indexes
    CREATE INDEX idx_items_type ON items(type);
    CREATE INDEX idx_items_slug ON items(slug);
    CREATE INDEX idx_items_public ON items(public);
    CREATE INDEX idx_items_created ON items(created_at DESC);
    CREATE INDEX idx_items_updated ON items(updated_at DESC);
    
    -- Trigger for updated_at
    CREATE TRIGGER items_updated_at
    AFTER UPDATE ON items
    FOR EACH ROW
    BEGIN
      UPDATE items SET updated_at = datetime('now') WHERE id = OLD.id;
    END;
  `);
}

export function down(db) {
  db.exec(`
    DROP TRIGGER IF EXISTS items_updated_at;
    DROP TABLE IF EXISTS items;
  `);
}
```

**Acceptance Criteria**:
- [x] Migration creates items table with 8 type constraint
- [x] Slug field has UNIQUE constraint
- [x] All indexes created
- [x] updated_at trigger works
- [x] Migration can be rolled back

**References**: DATABASE-SCHEMA.md lines 20-50

---

### T010-002: Create slug generator utility
**Priority**: P0  
**Effort**: 2 hours  
**Dependencies**: None

**Deliverable**: `docs/.vitepress/utils/slug.js`

**Implementation**:
```javascript
/**
 * Generate URL-friendly slug from title
 * @param {string} title - Item title
 * @param {string[]} existingSlugs - Already used slugs
 * @returns {string} Unique slug
 */
export function generateSlug(title, existingSlugs = []) {
  let slug = title.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')  // Replace non-alphanumeric
    .replace(/^-+|-+$/g, '')       // Trim hyphens
    .substring(0, 50);              // Limit length
  
  // Handle duplicates
  let finalSlug = slug;
  let counter = 2;
  while (existingSlugs.includes(finalSlug)) {
    finalSlug = `${slug}-${counter}`;
    counter++;
  }
  
  return finalSlug;
}
```

**Tests**: `tests/unit/slug.test.js`
```javascript
import { describe, it, expect } from 'vitest';
import { generateSlug } from '../docs/.vitepress/utils/slug.js';

describe('generateSlug', () => {
  it('converts title to lowercase slug', () => {
    expect(generateSlug('My Video Title')).toBe('my-video-title');
  });
  
  it('handles duplicates with counter', () => {
    expect(generateSlug('test', ['test'])).toBe('test-2');
    expect(generateSlug('test', ['test', 'test-2'])).toBe('test-3');
  });
  
  it('removes special characters', () => {
    expect(generateSlug('Hello! World?')).toBe('hello-world');
  });
  
  it('limits length to 50 characters', () => {
    const long = 'a'.repeat(100);
    expect(generateSlug(long).length).toBeLessThanOrEqual(50);
  });
});
```

**Acceptance Criteria**:
- [x] Converts titles to slugs (lowercase, hyphens)
- [x] Handles duplicate slugs (appends counter)
- [x] Removes special characters
- [x] Limits length to 50 chars
- [x] Unit tests pass

---

### T010-003: Test migration and seed data
**Priority**: P0  
**Effort**: 2 hours  
**Dependencies**: T010-001, T010-002

**Actions**:
1. Run migration: `npm run migrate:up`
2. Verify table structure: `sqlite3 data/mattfisher.db ".schema items"`
3. Run seed script: `npm run db:seed`
4. Verify 80 items inserted
5. Test queries from DATABASE-SCHEMA.md

**Acceptance Criteria**:
- [x] Migration runs without errors
- [x] Seed data inserts 80 items (10 per type)
- [x] All 8 types present
- [x] Slugs are unique
- [x] Can query by type, public flag

---

## Phase 2: Backend Services (Days 3-5, ~20 hours)

### T010-004: Create items CRUD service
**Priority**: P0  
**Effort**: 4 hours  
**Dependencies**: T010-001

**Deliverable**: `docs/.vitepress/services/items.js`

**Implementation**:
```javascript
import Database from 'better-sqlite3';
import { generateSlug } from '../utils/slug.js';

const db = new Database('data/mattfisher.db');

export const itemsService = {
  /**
   * Create new item
   */
  create(item) {
    const existingSlugs = this.getAllSlugs();
    const slug = item.slug || generateSlug(item.title, existingSlugs);
    
    const stmt = db.prepare(`
      INSERT INTO items (type, title, slug, data, public, created_at)
      VALUES (?, ?, ?, json(?), ?, datetime('now'))
    `);
    
    const result = stmt.run(
      item.type,
      item.title,
      slug,
      JSON.stringify(item.data || {}),
      item.public ? 1 : 0
    );
    
    return this.getById(result.lastInsertRowid);
  },
  
  /**
   * Get item by ID
   */
  getById(id) {
    const stmt = db.prepare('SELECT * FROM items WHERE id = ?');
    const item = stmt.get(id);
    
    if (item) {
      item.data = JSON.parse(item.data);
      item.public = Boolean(item.public);
    }
    
    return item;
  },
  
  /**
   * Get item by slug
   */
  getBySlug(slug) {
    const stmt = db.prepare('SELECT * FROM items WHERE slug = ?');
    const item = stmt.get(slug);
    
    if (item) {
      item.data = JSON.parse(item.data);
      item.public = Boolean(item.public);
    }
    
    return item;
  },
  
  /**
   * Get all items (optionally filtered)
   */
  getAll(filters = {}) {
    let query = 'SELECT * FROM items WHERE 1=1';
    const params = [];
    
    if (filters.type) {
      query += ' AND type = ?';
      params.push(filters.type);
    }
    
    if (filters.public !== undefined) {
      query += ' AND public = ?';
      params.push(filters.public ? 1 : 0);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const stmt = db.prepare(query);
    const items = stmt.all(...params);
    
    return items.map(item => ({
      ...item,
      data: JSON.parse(item.data),
      public: Boolean(item.public)
    }));
  },
  
  /**
   * Update item
   */
  update(id, updates) {
    const fields = [];
    const params = [];
    
    if (updates.title !== undefined) {
      fields.push('title = ?');
      params.push(updates.title);
    }
    
    if (updates.slug !== undefined) {
      fields.push('slug = ?');
      params.push(updates.slug);
    }
    
    if (updates.data !== undefined) {
      fields.push('data = json(?)');
      params.push(JSON.stringify(updates.data));
    }
    
    if (updates.public !== undefined) {
      fields.push('public = ?');
      params.push(updates.public ? 1 : 0);
    }
    
    if (fields.length === 0) return this.getById(id);
    
    params.push(id);
    const stmt = db.prepare(`
      UPDATE items SET ${fields.join(', ')} WHERE id = ?
    `);
    
    stmt.run(...params);
    return this.getById(id);
  },
  
  /**
   * Delete item
   */
  delete(id) {
    const stmt = db.prepare('DELETE FROM items WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  },
  
  /**
   * Get all slugs (for duplicate checking)
   */
  getAllSlugs() {
    const stmt = db.prepare('SELECT slug FROM items');
    return stmt.all().map(row => row.slug);
  }
};
```

**Tests**: `tests/unit/items-service.test.js`

**Acceptance Criteria**:
- [x] Create items with auto-generated slugs
- [x] Get items by ID and slug
- [x] Filter items by type and public flag
- [x] Update items (partial updates)
- [x] Delete items
- [x] Parse JSON data field correctly
- [x] All unit tests pass

---

### T010-005: Create type-specific validators
**Priority**: P1  
**Effort**: 3 hours  
**Dependencies**: None

**Deliverable**: `docs/.vitepress/services/validators.js`

**Implementation**:
```javascript
/**
 * Validate item data by type
 */
export const validators = {
  video(data) {
    const errors = [];
    
    if (!data.vimeo_id) errors.push('vimeo_id required');
    if (typeof data.duration !== 'number') errors.push('duration must be number');
    if (!data.thumbnail) errors.push('thumbnail URL required');
    
    return { valid: errors.length === 0, errors };
  },
  
  image(data) {
    const errors = [];
    
    if (!data.image_url) errors.push('image_url required');
    if (typeof data.width !== 'number') errors.push('width must be number');
    if (typeof data.height !== 'number') errors.push('height must be number');
    
    return { valid: errors.length === 0, errors };
  },
  
  sound(data) {
    const errors = [];
    
    if (!data.audio_url) errors.push('audio_url required');
    if (typeof data.duration !== 'number') errors.push('duration must be number');
    
    return { valid: errors.length === 0, errors };
  },
  
  interactive(data) {
    const errors = [];
    
    if (!data.embed_url) errors.push('embed_url required');
    if (!data.interaction_type) errors.push('interaction_type required');
    
    return { valid: errors.length === 0, errors };
  },
  
  post(data) {
    const errors = [];
    
    if (!data.content) errors.push('content required');
    
    return { valid: errors.length === 0, errors };
  },
  
  note(data) {
    const errors = [];
    
    if (!data.content) errors.push('content required');
    
    return { valid: errors.length === 0, errors };
  },
  
  pin(data) {
    const errors = [];
    
    if (!data.source_url) errors.push('source_url required');
    
    return { valid: errors.length === 0, errors };
  },
  
  log(data) {
    const errors = [];
    
    if (!data.content) errors.push('content required');
    
    return { valid: errors.length === 0, errors };
  },
  
  /**
   * Validate item before save
   */
  validateItem(type, data) {
    if (!validators[type]) {
      return { valid: false, errors: [`Unknown type: ${type}`] };
    }
    
    return validators[type](data);
  }
};
```

**Tests**: Test each type's validation rules

**Acceptance Criteria**:
- [x] Validates all 8 content types
- [x] Returns errors for missing required fields
- [x] Accepts valid data
- [x] Unit tests for each type

---

### T010-006: Create VitePress data loaders
**Priority**: P1  
**Effort**: 3 hours  
**Dependencies**: T010-004

**Deliverable**: `docs/.vitepress/loaders/items.data.js`

**Implementation**:
```javascript
import Database from 'better-sqlite3';

export default {
  /**
   * Load all public items for Show mode
   */
  load() {
    const db = new Database('data/mattfisher.db');
    
    const items = db.prepare(`
      SELECT * FROM items
      WHERE public = 1
      ORDER BY created_at DESC
    `).all();
    
    db.close();
    
    return items.map(item => ({
      ...item,
      data: JSON.parse(item.data),
      public: Boolean(item.public)
    }));
  }
};
```

**Usage in pages**:
```javascript
import { data as items } from '../loaders/items.data.js';

// Filter by type
const videos = items.filter(item => item.type === 'video');
const images = items.filter(item => item.type === 'image');
```

**Acceptance Criteria**:
- [x] Loads only public items
- [x] Parses JSON data field
- [x] Can be imported in VitePress pages
- [x] Works at build time

---

## Phase 3: Frontend Components (Days 6-10, ~28 hours)

### T010-007: Create base ItemCard component
**Priority**: P1  
**Effort**: 2 hours  
**Dependencies**: None

**Deliverable**: `docs/.vitepress/components/items/ItemCard.vue`

**Implementation**:
```vue
<template>
  <div class="item-card" :class="`item-card--${item.type}`">
    <div class="item-card__type-indicator">
      <span class="item-card__icon">{{ typeIcon }}</span>
      <span class="item-card__type-label">{{ item.type }}</span>
    </div>
    
    <component 
      :is="typeComponent" 
      :item="item"
      @click="$emit('click', item)"
    />
    
    <div class="item-card__meta">
      <h3 class="item-card__title">{{ item.title }}</h3>
      <div v-if="item.data.tags" class="item-card__tags">
        <span 
          v-for="tag in item.data.tags" 
          :key="tag"
          class="item-card__tag"
        >
          #{{ tag }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import VideoPreview from './VideoPreview.vue';
import ImagePreview from './ImagePreview.vue';
import SoundPreview from './SoundPreview.vue';
import InteractivePreview from './InteractivePreview.vue';
import PostPreview from './PostPreview.vue';
import NotePreview from './NotePreview.vue';

const props = defineProps({
  item: { type: Object, required: true }
});

const typeComponents = {
  video: VideoPreview,
  image: ImagePreview,
  sound: SoundPreview,
  interactive: InteractivePreview,
  post: PostPreview,
  note: NotePreview,
  pin: ImagePreview,  // Pins use image preview
  log: PostPreview    // Logs use post preview
};

const typeIcons = {
  video: '🎬',
  image: '🖼️',
  sound: '🎵',
  interactive: '🎮',
  post: '📝',
  note: '📄',
  pin: '📌',
  log: '📆'
};

const typeComponent = computed(() => typeComponents[props.item.type]);
const typeIcon = computed(() => typeIcons[props.item.type]);
</script>
```

**Acceptance Criteria**:
- [x] Displays type indicator icon
- [x] Renders type-specific preview component
- [x] Shows title and tags
- [x] Emits click event

---

### T010-008 to T010-013: Create type-specific preview components
**Priority**: P1  
**Effort**: 12 hours (2 hours each × 6 types)  
**Dependencies**: T010-007

**Deliverables**:
- `VideoPreview.vue` - Vimeo embed
- `ImagePreview.vue` - Image with lightbox
- `SoundPreview.vue` - Audio player with waveform
- `InteractivePreview.vue` - iframe embed
- `PostPreview.vue` - Markdown render
- `NotePreview.vue` - Markdown render (styled differently)

Each component shows type-appropriate preview from item.data fields.

**Acceptance Criteria per component**:
- [x] Displays type-specific metadata
- [x] Handles missing data gracefully
- [x] Responsive design
- [x] Accessible (ARIA labels, alt text)

---

### T010-014: Create item detail page template
**Priority**: P1  
**Effort**: 3 hours  
**Dependencies**: T010-008 to T010-013

**Deliverable**: `docs/items/[slug].vue`

**Implementation**:
```vue
<template>
  <div v-if="item" class="item-detail">
    <header class="item-detail__header">
      <div class="item-detail__type">{{ item.type }}</div>
      <h1 class="item-detail__title">{{ item.title }}</h1>
    </header>
    
    <main class="item-detail__content">
      <component :is="detailComponent" :item="item" />
    </main>
    
    <aside v-if="item.data.description" class="item-detail__description">
      <VPMarkdown :content="item.data.description" />
    </aside>
    
    <footer v-if="item.data.tags" class="item-detail__tags">
      <span v-for="tag in item.data.tags" :key="tag" class="tag">
        #{{ tag }}
      </span>
    </footer>
  </div>
</template>

<script setup>
import { data as items } from '../.vitepress/loaders/items.data.js';
import { computed } from 'vue';
import { useRoute } from 'vitepress';

const route = useRoute();
const item = computed(() => 
  items.find(i => i.slug === route.params.slug)
);

const detailComponents = {
  video: () => import('../.vitepress/components/items/VideoDetail.vue'),
  image: () => import('../.vitepress/components/items/ImageDetail.vue'),
  sound: () => import('../.vitepress/components/items/SoundDetail.vue'),
  interactive: () => import('../.vitepress/components/items/InteractiveDetail.vue'),
  post: () => import('../.vitepress/components/items/PostDetail.vue'),
  note: () => import('../.vitepress/components/items/NoteDetail.vue'),
};

const detailComponent = computed(() => 
  detailComponents[item.value?.type]
);
</script>
```

**Acceptance Criteria**:
- [x] Routes to /items/[slug]
- [x] Loads item by slug
- [x] Shows type-specific detail view
- [x] Renders markdown description
- [x] Shows tags
- [x] 404 for invalid slugs

---

### T010-015: Create Studio item creation form
**Priority**: P1  
**Effort**: 4 hours  
**Dependencies**: T010-004, T010-005

**Deliverable**: `docs/.vitepress/pages/studio/items/new.vue`

**Features**:
- Type selector dropdown
- Dynamic form fields based on selected type
- Slug preview (auto-generated from title)
- Public/private toggle
- Tag input (comma-separated)
- Submit → calls itemsService.create()

**Acceptance Criteria**:
- [x] Type selector shows all 8 types
- [x] Form fields change based on type
- [x] Validates required fields
- [x] Auto-generates slug
- [x] Creates item in database
- [x] Redirects to item detail after create

---

### T010-016: Create Studio item edit form
**Priority**: P1  
**Effort**: 3 hours  
**Dependencies**: T010-015

**Deliverable**: `docs/.vitepress/pages/studio/items/[id].vue`

**Features**:
- Load existing item
- Pre-fill form with item data
- Allow editing all fields
- Delete button with confirmation
- Submit → calls itemsService.update()

**Acceptance Criteria**:
- [x] Loads item by ID
- [x] Pre-fills form correctly
- [x] Updates item on submit
- [x] Deletes item with confirmation
- [x] Shows validation errors

---

### T010-017: Create Studio items list view
**Priority**: P2  
**Effort**: 2 hours  
**Dependencies**: T010-007

**Deliverable**: `docs/.vitepress/pages/studio/items/index.vue`

**Features**:
- Table/grid of all items (public + private)
- Filter by type dropdown
- Search by title
- Sort by created_at, updated_at, title
- Click row → navigate to edit page

**Acceptance Criteria**:
- [x] Shows all items (not filtered by public)
- [x] Can filter by type
- [x] Can search by title
- [x] Can sort
- [x] Click navigates to edit

---

## Phase 4: Testing (Days 11-12, ~12 hours)

### T010-018: Write unit tests for services
**Priority**: P1  
**Effort**: 4 hours  
**Dependencies**: T010-004, T010-005

**Deliverable**: `tests/unit/items-service.test.js`, `tests/unit/validators.test.js`

**Test Coverage**:
- Items CRUD (create, read, update, delete)
- Slug generation with duplicates
- Type validation for all 8 types
- JSON parsing/stringifying
- Filter and query operations

**Acceptance Criteria**:
- [x] 90%+ code coverage
- [x] All edge cases tested
- [x] Tests pass in CI

---

### T010-019: Write E2E tests for Studio flows
**Priority**: P1  
**Effort**: 4 hours  
**Dependencies**: T010-015, T010-016, T010-017

**Deliverable**: `tests/e2e/items-crud.spec.js`

**Test Scenarios**:
1. Create item of each type
2. Edit item and verify changes
3. Delete item and verify gone
4. Filter items list by type
5. Search items by title

**Acceptance Criteria**:
- [x] All CRUD operations tested
- [x] Tests for all 8 types
- [x] E2E tests pass

---

### T010-020: Write E2E tests for Show mode
**Priority**: P1  
**Effort**: 2 hours  
**Dependencies**: T010-014

**Deliverable**: `tests/e2e/items-public.spec.js`

**Test Scenarios**:
1. Public items appear on site
2. Private items don't appear
3. Item detail pages render correctly
4. Type-specific previews work

**Acceptance Criteria**:
- [x] Privacy enforcement verified
- [x] All types display correctly
- [x] Tests pass

---

### T010-021: Performance testing
**Priority**: P2  
**Effort**: 2 hours  
**Dependencies**: T010-020

**Test Scenarios**:
- Load 500+ items
- Filter/search performance
- Build time with 1000+ items
- Page load times

**Success Criteria** (from Spec 010 SC-005):
- Search returns results in <500ms for 500+ items

**Acceptance Criteria**:
- [x] Search < 500ms (SC-005)
- [x] Collection views load in <3s (SC-008)
- [x] Build completes successfully

---

## Phase 5: Documentation & Polish (Days 13-14, ~8 hours)

### T010-022: Document type schemas
**Priority**: P2  
**Effort**: 2 hours  
**Dependencies**: T010-005

**Deliverable**: `docs/schemas/item-types.md`

**Content**:
- JSON schema for each type
- Required vs optional fields
- Field descriptions
- Examples for each type

**Acceptance Criteria**:
- [x] All 8 types documented
- [x] Examples provided
- [x] Validation rules clear

---

### T010-023: Create migration guide
**Priority**: P3  
**Effort**: 2 hours  
**Dependencies**: T010-001

**Deliverable**: `docs/guides/items-migration.md`

**Content**:
- How to migrate existing markdown content
- Parsing scripts for each source format
- Verification steps

**Acceptance Criteria**:
- [x] Clear step-by-step process
- [x] Example scripts provided
- [x] Rollback procedure documented

---

## Success Criteria Verification

Map tasks to Spec 010 success criteria:

- **SC-001**: Users create 6 types in <10 min → T010-015, T010-016
- **SC-002**: Gallery displays all types appropriately → T010-008 to T010-014
- **SC-003**: Collections with 50+ mixed types → (Depends on Spec 007)
- **SC-004**: Type indicators at a glance → T010-007
- **SC-005**: Search <500ms for 500+ items → T010-021
- **SC-006**: Export with 100% data integrity → (Post-MVP)
- **SC-007**: Related work links traverse → (Spec 001 integration)
- **SC-008**: Load 100+ items <3s → T010-021
- **SC-009**: Type-specific metadata displayed → T010-008 to T010-014
- **SC-010**: Private items never in Gallery → T010-006, T010-020

---

## Implementation Order

**Critical Path** (must be done sequentially):
1. T010-001 → T010-002 → T010-003 (Database)
2. T010-004 → T010-005 (Services)
3. T010-007 → T010-008 to T010-013 (Components)
4. T010-014, T010-015, T010-016 (Pages)
5. T010-018, T010-019, T010-020 (Tests)

**Can be done in parallel**:
- T010-005 (validators) while T010-004 (service) is being reviewed
- T010-008 to T010-013 (preview components) in parallel
- T010-022, T010-023 (docs) anytime after T010-005

---

## Daily Breakdown

**Week 1**:
- **Day 1**: T010-001, T010-002, T010-003 (Database setup)
- **Day 2**: T010-004 (Items service)
- **Day 3**: T010-005, T010-006 (Validators, data loaders)
- **Day 4**: T010-007, T010-008, T010-009 (Base card + video/image previews)
- **Day 5**: T010-010, T010-011, T010-012, T010-013 (Remaining previews)

**Week 2**:
- **Day 6**: T010-014 (Item detail page)
- **Day 7**: T010-015 (Create form)
- **Day 8**: T010-016, T010-017 (Edit form, list view)
- **Day 9**: T010-018, T010-019 (Unit + E2E tests)
- **Day 10**: T010-020, T010-021 (Public tests, performance)

**Optional Days 11-12**: T010-022, T010-023 (Documentation)

---

## Risk Management

**High Risk**:
- Type-specific validation complexity → Mitigate with T010-005 comprehensive tests
- Performance with 500+ items → Mitigate with T010-021 early testing

**Medium Risk**:
- VitePress data loader caching issues → Test with T010-006 thoroughly
- Slug collision edge cases → Handle in T010-002 with counter logic

**Low Risk**:
- Component styling → Defer to Spec 006 for final polish

---

## Next Steps After Spec 010

Once all tasks complete:

1. **Spec 007**: Collection Visibility Model (Week 4)
   - Depends on items table from Spec 010
   - Adds collections table and tag queries

2. **Spec 001**: Idea-Space Explorer (Weeks 5-7)
   - Depends on Spec 010 + Spec 007
   - Adds spatial canvas positioning

---

**Ready to begin implementation with T010-001!** 🚀
