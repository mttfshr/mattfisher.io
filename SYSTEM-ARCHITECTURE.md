# System Architecture Analysis

**Created**: 2025-10-26  
**Purpose**: Holistic analysis of all features as an integrated system  
**Status**: Foundation Document - Read Before Implementation

---

## Executive Summary

This document provides the **missing Phase 0** that should exist before any spec implementation begins. It analyzes all 13 feature specs as a unified system, identifies the foundational data model, resolves conflicts, and establishes the correct implementation order.

**Critical Finding**: **Spec 010 (Multi-Type Creative Work)** is the foundational data model that ALL other features depend on. It must be implemented first.

---

## System Overview

### Core System Purpose

**mattfisher.io** is a personal creative portfolio and research tool with dual modes:
- **Create Mode** (local dev): Private workspace for organizing creative work and research
- **Show Mode** (static build): Public showcase of selected creative work and collections

### Dual Interface Architecture

```
┌─────────────────────────────────────────┐
│         CREATE MODE (Local Dev)         │
│  - Private workspace                    │
│  - Full CRUD operations                 │
│  - All items visible (public + private) │
│  - Spatial canvas for organizing        │
│  - Tag-based collections                │
│  - Import bookmarks from platforms      │
└─────────────────────────────────────────┘
                    ↓
              VitePress Build
                    ↓
┌─────────────────────────────────────────┐
│       SHOW MODE (Static Deploy)         │
│  - Public portfolio                     │
│  - Read-only presentation               │
│  - Public items only                    │
│  - Collection-based navigation          │
│  - Workbook full-screen viewer          │
│  - Chronological log view               │
└─────────────────────────────────────────┘
```

---

## Canonical Data Model

### Foundation: Items Table (Spec 010)

The **items** table is the single source of truth for ALL content in the system:

```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK(type IN (
    'video',      -- Creative work: videos hosted on Vimeo
    'image',      -- Creative work: images (photography, design)
    'sound',      -- Creative work: sound clips/music
    'interactive',-- Creative work: p5.js sketches, WebGL
    'post',       -- Creative work: polished writing
    'note',       -- Creative work: rough notes/thinking
    'pin',        -- Research: bookmarks from web/platforms
    'log'         -- Microblog: short chronological entries
  )),
  title TEXT NOT NULL,
  url TEXT,           -- Source URL (for pins, optional for others)
  data TEXT NOT NULL, -- JSON: type-specific metadata + tags + notes
  public BOOLEAN DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_items_type ON items(type);
CREATE INDEX idx_items_public ON items(public);
CREATE INDEX idx_items_created ON items(created_at DESC);
CREATE INDEX idx_items_type_public ON items(type, public);
```

### Core Content Types

| Type | Purpose | Spec | Public Display |
|------|---------|------|----------------|
| **video** | Creative work videos | 010 | Show mode |
| **image** | Creative work images | 010 | Show mode |
| **sound** | Creative work audio | 010 | Show mode |
| **interactive** | Creative work (p5.js, WebGL) | 010 | Show mode |
| **post** | Polished writing | 010 | Show mode |
| **note** | Rough notes/thinking | 011 | Show mode |
| **pin** | Bookmarks/research | 002 | Show mode |
| **log** | Microblog entries | 005 | Show mode |

### Supporting Tables

#### Collections Table (Spec 007)

```sql
CREATE TABLE collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  tag_query TEXT NOT NULL,  -- JSON boolean AST
  visibility TEXT NOT NULL CHECK(visibility IN ('public', 'private')) DEFAULT 'private',
  sort_order TEXT CHECK(sort_order IN ('manual', 'date', 'alpha')) DEFAULT 'manual',
  viewport_state TEXT,      -- JSON: {x, y, scale} for canvas
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_collections_visibility ON collections(visibility);
CREATE INDEX idx_collections_slug ON collections(slug);
```

**Purpose**: Tag-based groupings of items. Collections auto-populate based on tag rules.

#### Collection Positions Table (Spec 001)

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

**Purpose**: Stores spatial coordinates for items within collections (Create mode canvas).

#### Items FTS Table (Spec 001)

```sql
CREATE VIRTUAL TABLE items_fts USING fts5(
  title,
  notes,
  tags,
  content='items',
  content_rowid='id',
  tokenize='porter unicode61'
);
```

**Purpose**: Full-text search across items (Create mode).

---

## Feature Dependency Graph

### Critical Path: Implementation Order

```
010 (Multi-Type Creative Work) ← FOUNDATION
  ↓
007 (Collection Visibility Model)
  ↓
001 (Idea-Space Explorer) ← Adds spatial canvas
  ↓
┌─────────┬─────────┬─────────┬─────────┐
│   002   │   005   │   011   │   008   │
│ Bookmark│ Microblog│  Notes  │ Sharing │
│  Sync   │   View  │         │         │
└─────────┴─────────┴─────────┴─────────┘
  ↓         ↓         ↓         ↓
012 (Workbook View) ← Requires all content types
  ↓
013 (Collection Navigation) ← System-wide navigation
```

### Dependency Details

**Tier 0: Foundation (Must Implement First)**
- **010** - Defines items table with all content types
- **007** - Defines collections table and tag query system

**Tier 1: Spatial Organization**
- **001** - Adds spatial canvas (collection_positions table, viewport state)
  - Depends on: 010 (items), 007 (collections)

**Tier 2: Content Population (Can be done in parallel)**
- **002** - Bookmark sync (adds pins to items table)
  - Depends on: 010 (items with type='pin')
- **005** - Microblog view (chronological display of log entries)
  - Depends on: 010 (items with type='log')
- **011** - Notes system (hierarchical notes)
  - Depends on: 010 (items with type='note')
- **008** - Item sharing (canonical URLs, Open Graph, Bluesky posting)
  - Depends on: 010 (items table), 007 (public/private)

**Tier 3: Presentation Views**
- **012** - Workbook full-screen viewer
  - Depends on: 010 (all creative work types), 007 (collections)
- **013** - Collection-based navigation
  - Depends on: 007 (collections), all content-generating specs

**Tier 4: Content Styling (Optional enhancements)**
- **003** - External media strategy (hosting decisions)
- **004** - NAS media workflow (local media management)
- **006** - New media styling (CSS/design enhancements)
- **009** - Artist support links (donation/support CTAs)

---

## Schema Evolution

### Phase 1: Foundation (010 + 007)

```sql
-- Create items table (all content types)
CREATE TABLE items ( ... );

-- Create collections table (tag-based grouping)
CREATE TABLE collections ( ... );
```

### Phase 2: Spatial Canvas (001)

```sql
-- Add spatial positioning
CREATE TABLE collection_positions ( ... );

-- Add FTS search
CREATE VIRTUAL TABLE items_fts USING fts5( ... );
```

### Phase 3: Bookmark Sync (002)

```sql
-- Extend items.data JSON for pins
-- Add source platform metadata
{
  "source": "youtube",
  "source_id": "abc123",
  "synced_at": "2025-10-26T10:00:00Z"
}
```

### Phase 4: Sharing (008)

```sql
-- Extend items.data JSON for Bluesky
{
  "bluesky_marked": true,
  "bluesky_posted_at": "2025-10-26T10:00:00Z",
  "bluesky_post_text": "Check out my new video..."
}
```

**Key Insight**: No new tables needed after Phase 2. All features extend the core schema via JSON data columns.

---

## Architectural Patterns

### Pattern 1: Type-Driven Polymorphism

**Problem**: Different content types (video, image, sound, etc.) have different metadata needs.

**Solution**: Single items table with `type` enum + flexible JSON `data` column.

**Benefits**:
- Single source of truth for all content
- Easy to query across types (collections with mixed content)
- Type-specific metadata stored without schema bloat
- New types can be added without migrations

**Example**:
```javascript
// Video item
{
  type: 'video',
  data: {
    vimeo_id: '123456',
    duration: 180,
    tags: ['music', 'live']
  }
}

// Image item
{
  type: 'image',
  data: {
    image_url: 'https://...',
    width: 1920,
    height: 1080,
    tags: ['design']
  }
}
```

### Pattern 2: Tag-Based Collections (Saved Searches)

**Problem**: Organizing thousands of items manually is impractical.

**Solution**: Collections defined by boolean tag queries (AND/OR/NOT expressions).

**Benefits**:
- Items auto-populate into collections based on tags
- Single item can belong to multiple collections
- Tag rules stored as JSON AST (flexible, human-readable)
- No duplication of items across collections

**Example**:
```json
{
  "operator": "AND",
  "operands": [
    {"type": "tag", "value": "music"},
    {
      "operator": "OR",
      "operands": [
        {"type": "tag", "value": "ambient"},
        {"type": "tag", "value": "experimental"}
      ]
    }
  ]
}
```

### Pattern 3: Build-Time Privacy Enforcement

**Problem**: Private content must never leak into public builds.

**Solution**: VitePress data loaders filter `WHERE public = 1` at build time.

**Benefits**:
- No runtime authorization needed
- Private data excluded from static build (no JS hiding)
- Zero risk of accidental exposure
- Simple boolean flag (explicit visibility)

**Implementation**:
```javascript
// Show mode data loader
export default {
  async load() {
    const db = new Database('mattfisher.db');
    const items = db.prepare(`
      SELECT * FROM items WHERE public = 1
    `).all();
    return items;
  }
};
```

### Pattern 4: Canonical URLs + Context Parameters

**Problem**: Items appear in multiple contexts (collections, spatial canvas, workbook viewer).

**Solution**: Single canonical URL per item (`/items/[id]`) + context via query params.

**Benefits**:
- SEO-friendly (one URL per item)
- Shareable links (copy from any view)
- Browser history works correctly
- No URL duplication

**Example**:
```
/items/42                    -- Item detail page
/items/42?collection=music   -- Same item, collection context
/items/42?view=workbook      -- Same item, workbook viewer
```

### Pattern 5: Admin Overlay (Create Mode)

**Problem**: Need CRUD UI in dev mode without affecting public build.

**Solution**: Conditional rendering based on `import.meta.env.DEV`.

**Benefits**:
- Same codebase for Create and Show modes
- Admin UI automatically excluded from production build
- No separate admin backend needed
- Fast development iteration

**Implementation**:
```vue
<template>
  <div class="collection-card">
    <h3>{{ collection.name }}</h3>
    <!-- Admin actions: only in Create mode -->
    <div v-if="isCreateMode" class="admin-overlay">
      <button @click="edit">Edit</button>
      <button @click="delete">Delete</button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
const isCreateMode = computed(() => import.meta.env.DEV);
</script>
```

---

## Conflict Resolution

### Conflict 1: Items Table Ownership

**Issue**: Specs 001 and 010 both define the items table.

**Resolution**:
- **010 is authoritative** (comprehensive type system)
- **001 assumes 010 exists** (references items, adds spatial layer)
- **Action**: Implement 010 first, update 001 tasks to reference existing items table

### Conflict 2: Collection Definitions

**Issue**: Specs 001 and 007 both discuss collections.

**Resolution**:
- **007 defines the collections table** (tag-based, public/private)
- **001 adds spatial positioning** (collection_positions table)
- **Action**: Implement 007 first (table), then 001 (positioning)

### Conflict 3: Notes vs. Post Types

**Issue**: Spec 010 defines "note" type, Spec 011 adds hierarchical notes system.

**Resolution**:
- **010 defines the data model** (type='note' in items table)
- **011 adds presentation layer** (filesystem browser, path-based routing)
- **Note**: These are compatible - 011 extends 010's notes with hierarchical organization
- **Action**: Implement 010 first (data), then 011 (UI)

### Conflict 4: Canvas Rendering Library

**Issue**: Spec 001 mentions "Konva.js / Fabric.js / Paper.js / custom" without commitment.

**Resolution**:
- Research phase (spec 001 research.md) should evaluate libraries
- Recommendation: **Konva.js** (balance of features vs. bundle size)
- Justification: 60fps performance with 2000+ items requires optimized rendering

---

## Cross-Cutting Concerns

### Concern 1: Public/Private Enforcement

**Every spec must respect**: Items with `public = 0` never appear in Show mode.

**Implementation**:
- All VitePress data loaders: `WHERE public = 1`
- All components: Check `isCreateMode` before showing private data
- Build verification: `grep -r "public.*0" dist/` should return nothing

### Concern 2: Tag System

**Tag format**: `#hashtag` (case-insensitive, no spaces)

**Tag storage**: JSON array in `items.data.tags`

**Tag queries**: Boolean AST in `collections.tag_query`

**Consistency**: All features use same tag format and query engine.

### Concern 3: Export/Import (Data Portability)

**Constitutional requirement**: All data must be exportable as human-readable JSON.

**Implementation**:
```json
{
  "version": "1.0.0",
  "exported_at": "2025-10-26T10:00:00Z",
  "items": [...],
  "collections": [...],
  "collection_positions": [...]
}
```

**Scope**: Export includes ALL tables (items, collections, positions).

### Concern 4: Search (Full-Text)

**Requirement**: <500ms search latency for 2000+ items.

**Implementation**: SQLite FTS5 virtual table (spec 001).

**Index fields**: title, notes, tags (from items.data JSON).

### Concern 5: Performance Targets

| Operation | Target | Spec | Implementation |
|-----------|--------|------|----------------|
| Canvas rendering | 60fps, 2000+ items | 001 | Konva.js with virtualization |
| Search latency | <500ms, 2000 items | 001 | FTS5 index |
| Build time | <60s, 2000 items | 007 | VitePress incremental builds |
| Export time | <10s, 2000 items | 001 | Streaming JSON |
| Page load | <3s on 3G | 008 | Static HTML, lazy images |

---

## Implementation Roadmap

### Phase 0: System Setup (Before Any Spec)

**Tasks**:
1. Create SQLite database: `data/mattfisher.db`
2. Setup migration system: `migrations/` directory
3. Install base dependencies: better-sqlite3, VitePress, Vue 3
4. Create development environment detection: `utils/env.js`

**Deliverable**: Empty database with migration system ready.

---

### Phase 1: Foundation (Spec 010 + 007)

**Duration**: 2-3 weeks

**Spec 010 - Multi-Type Creative Work**:
1. Create items table with all 8 types
2. Implement type registry and validation
3. Create basic CRUD operations (Create mode)
4. Build type-specific Vue components (VideoPlayer, ImageViewer, etc.)
5. Test with sample data (10-20 items of each type)

**Spec 007 - Collection Visibility Model**:
1. Create collections table
2. Implement tag query AST parser
3. Build tag query evaluation engine
4. Create collection CRUD UI (Create mode)
5. Implement build-time filtering (Show mode)

**Checkpoint**: Can create items of any type, organize into collections, build static site with only public items.

---

### Phase 2: Spatial Organization (Spec 001)

**Duration**: 3-4 weeks

**Spec 001 - Idea-Space Explorer**:
1. Research canvas libraries (Konva.js recommended)
2. Create collection_positions table
3. Build spatial canvas component (IdeaSpaceCanvas.vue)
4. Implement drag-and-drop positioning
5. Add pan/zoom navigation
6. Implement viewport state persistence
7. Create FTS search index
8. Build search UI

**Checkpoint**: Can spatially arrange items on canvas, search across all items, navigate collections.

---

### Phase 3: Content Population (Parallel)

**Duration**: 2-3 weeks per spec (can be done simultaneously by different developers)

**Spec 002 - Social Bookmark Sync**:
- Add OAuth integration (YouTube, Vimeo, Spotify, etc.)
- Import bookmarks as pins (type='pin')
- Store source metadata in items.data

**Spec 005 - Microblog View**:
- Add log entry creation UI (type='log')
- Build chronological timeline view
- Implement RSS feed generation

**Spec 011 - Notes**:
- Add hierarchical path structure (type='note')
- Build filesystem-style browser
- Implement path-based routing

**Spec 008 - Item Sharing**:
- Generate canonical URLs (`/items/[id]`)
- Add Open Graph metadata
- Implement Bluesky posting

**Checkpoint**: System populated with diverse content (creative work, bookmarks, notes, logs).

---

### Phase 4: Presentation Views

**Duration**: 1-2 weeks per spec

**Spec 012 - Workbook View**:
- Build full-screen media viewer
- Implement keyboard navigation
- Add autoplay for video/audio
- Create view switcher (Canvas ↔ Workbook)

**Spec 013 - Collection Navigation**:
- Build collection browser UI
- Add breadcrumb navigation
- Implement collection filtering

**Checkpoint**: Complete public-facing experience with multiple viewing modes.

---

### Phase 5: Polish & Enhancements

**Duration**: 1 week per spec (optional)

**Spec 003 - External Media Strategy**: Hosting decisions
**Spec 004 - NAS Media Workflow**: Local media management
**Spec 006 - New Media Styling**: CSS enhancements
**Spec 009 - Artist Support Links**: Donation CTAs

**Checkpoint**: Production-ready system with polish and monetization options.

---

## Migration Strategy

### Database Migrations

**Pattern**: Incremental migrations, one per phase.

**Structure**:
```
migrations/
├── 001-create-items-table.js         (Phase 1: Spec 010)
├── 002-create-collections-table.js   (Phase 1: Spec 007)
├── 003-create-positions-table.js     (Phase 2: Spec 001)
├── 004-create-fts-table.js           (Phase 2: Spec 001)
└── 005-add-bluesky-fields.js         (Phase 3: Spec 008)
```

**Migration Script**:
```javascript
// migrations/001-create-items-table.js
export function up(db) {
  db.exec(`
    CREATE TABLE items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('video', 'image', 'sound', 'interactive', 'post', 'note', 'pin', 'log')),
      title TEXT NOT NULL,
      url TEXT,
      data TEXT NOT NULL,
      public BOOLEAN DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX idx_items_type ON items(type);
    CREATE INDEX idx_items_public ON items(public);
  `);
}

export function down(db) {
  db.exec(`DROP TABLE items;`);
}
```

**Running Migrations**:
```bash
npm run migrate:up    # Apply all pending migrations
npm run migrate:down  # Rollback last migration
```

---

## Testing Strategy

### Unit Tests (Vitest)

**Coverage targets**: 80% for services, 60% for components

**Critical paths**:
- Type validation (010)
- Tag query evaluation (007)
- Spatial positioning logic (001)
- Search ranking (001)
- Export/import fidelity (001)

### Integration Tests (Playwright)

**E2E scenarios**:
- Create item → add to collection → view in Show mode
- Import bookmarks → organize spatially → export workspace
- Search items → navigate to result → edit in Create mode
- Switch between views (Canvas → Workbook → Log)

### Performance Tests

**Benchmarks**:
- Canvas rendering: 60fps with 2000 items (visual regression test)
- Search latency: <500ms for 2000 items (benchmark test)
- Build time: <60s for 2000 items (CI/CD test)

---

## Security Considerations

### Private Data Exposure

**Risk**: Private items leaking into public builds.

**Mitigation**:
- Build-time filtering (`WHERE public = 1`)
- Post-build verification script: `grep -r "private" dist/`
- E2E test: Verify private items not in DOM

### OAuth Token Storage

**Risk**: Leaked API tokens (spec 002).

**Mitigation**:
- Store tokens in `~/.mattfisher/*.json.enc` (encrypted with AES-256-GCM)
- Never commit tokens to Git
- Document: tokens are local-only, never deployed

### XSS in User Content

**Risk**: Malicious markdown/HTML in notes (spec 011).

**Mitigation**:
- Sanitize markdown with DOMPurify
- Strip script tags and inline styles
- CSP headers in VitePress config

---

## Open Questions

### Q1: Should pins be public-able?

**Context**: Spec 002 says "Create mode only" but spec 010 says all items can be public.

**Recommendation**: Keep pins private by default, but allow marking public for curated research showcases.

**Rationale**: Aligns with constitution (explicit public/private control).

### Q2: Should collections have visibility inheritance?

**Context**: If collection is private, should all items auto-hide from Show mode?

**Recommendation**: No. Collection visibility controls whether collection page appears in Show mode. Item visibility controls whether individual item appears anywhere.

**Rationale**: Allows flexible curation (public items can belong to private collections).

### Q3: Should export include binary media?

**Context**: Spec 001 says export is JSON. Media hosted externally.

**Recommendation**: Export includes URLs only, not binary files. Document: "Export is data portability, not full backup."

**Rationale**: Keeps exports human-readable and small (<10MB for 2000 items).

---

## Next Steps

1. **Review this document** with the entire team
2. **Resolve open questions** (Q1-Q3 above)
3. **Update spec 001 tasks** to reflect 010+007 dependency
4. **Create Phase 0 setup script**: `npm run init-db`
5. **Begin Phase 1 implementation**: Spec 010 foundation

---

## Appendix: Spec Summary Table

| Spec | Name | Priority | Foundation? | Depends On | Status |
|------|------|----------|-------------|------------|--------|
| 010 | Multi-Type Creative Work | P1 | **YES** | None | Draft |
| 007 | Collection Visibility Model | P1 | **YES** | 010 | Draft |
| 001 | Idea-Space Explorer | P1 | No | 010, 007 | Draft |
| 002 | Social Bookmark Sync | P2 | No | 010 | Draft |
| 005 | Microblog Chronological View | P2 | No | 010 | Draft |
| 011 | Notes | P2 | No | 010 | Draft |
| 008 | Item Sharing & Bluesky | P2 | No | 010, 007 | Draft |
| 012 | Workbook View | P3 | No | 010, 007 | Draft |
| 013 | Collection Navigation | P3 | No | 007, All | Draft |
| 003 | External Media Strategy | P4 | No | None | Draft |
| 004 | NAS Media Workflow | P4 | No | None | Draft |
| 006 | New Media Styling | P4 | No | None | Draft |
| 009 | Artist Support Links | P4 | No | None | Draft |

---

**Document Maintenance**: This document should be updated whenever:
- New specs are added
- Spec dependencies change
- Conflicts are discovered
- Architecture decisions are made

**Version**: 1.0.0  
**Last Updated**: 2025-10-26
