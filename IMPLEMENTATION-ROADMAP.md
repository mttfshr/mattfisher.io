# Implementation Roadmap

**Based on**: SYSTEM-ARCHITECTURE.md  
**Purpose**: Concrete implementation plan with milestones  
**Status**: Active Development Guide

---

## Quick Reference

```
FOUNDATION (4-5 weeks)
  ↓ 010 Multi-Type Creative Work (2 weeks)
  ↓ 007 Collection Visibility (1 week)
  ↓ 001 Idea-Space Explorer (3 weeks)
  
CONTENT LAYERS (6-8 weeks, parallel)
  ↓ 002 Bookmark Sync (2 weeks)
  ↓ 005 Microblog View (1 week)
  ↓ 011 Notes (2 weeks)
  ↓ 008 Item Sharing (1 week)
  
PRESENTATION (2-3 weeks)
  ↓ 012 Workbook View (1 week)
  ↓ 013 Collection Nav (1 week)
  
POLISH (optional, 1 week each)
  ↓ 003, 004, 006, 009
```

**Total MVP Timeline**: 12-16 weeks to working system  
**Minimum Viable**: Foundation only (4-5 weeks)

---

## Phase 0: System Setup (Week 1)

### Goal: Development environment ready for spec implementation

### Tasks

- [ ] **T000** Create project database directory structure
  ```bash
  mkdir -p data migrations tests/{unit,e2e}
  touch data/mattfisher.db
  ```

- [ ] **T001** Install core dependencies
  ```bash
  npm install better-sqlite3 vitepress vue@3
  npm install -D vitest @playwright/test
  ```

- [ ] **T002** Create migration system in `migrations/run.js`
  ```javascript
  // Simple migration runner
  import Database from 'better-sqlite3';
  import fs from 'fs';
  
  export function runMigrations() {
    const db = new Database('data/mattfisher.db');
    const files = fs.readdirSync('migrations').filter(f => f.endsWith('.js')).sort();
    
    for (const file of files) {
      const { up } = await import(`./migrations/${file}`);
      up(db);
    }
    
    db.close();
  }
  ```

- [ ] **T003** Create environment detection utility in `docs/.vitepress/utils/env.js`
  ```javascript
  export const isCreateMode = () => {
    return import.meta.env.DEV || process.env.NODE_ENV === 'development';
  };
  ```

- [ ] **T004** Setup test configuration
  - `vitest.config.js` for unit tests
  - `playwright.config.js` for E2E tests

- [ ] **T005** Create seed data script: `scripts/seed.js`
  - 10 sample items of each type
  - 5 sample collections
  - Used for development and testing

### Checkpoint
✅ Can run `npm run migrate:up` and see empty tables  
✅ Can run `npm run dev` and see VitePress site  
✅ Can run `npm test` and see test framework working

---

## Phase 1: Foundation (Weeks 2-5)

### Milestone 1.1: Multi-Type Creative Work (Spec 010, Weeks 2-3)

**Goal**: Core items table with all content types functional

#### Week 2: Data Layer

- [ ] **T010** Create migration `001-create-items-table.js`
  - Items table with 8 types
  - Indexes on type, public, created_at
  - Run migration

- [ ] **T011** Create type registry in `docs/.vitepress/utils/typeRegistry.js`
  - Validation functions for each type
  - Type metadata (label, icon, required fields)

- [ ] **T012** Create CRUD service in `docs/.vitepress/utils/services/itemService.js`
  - createItem(type, data)
  - updateItem(id, updates)
  - deleteItem(id)
  - getItemsByType(type, publicOnly=true)

- [ ] **T013** Write unit tests for itemService
  - Test each type's validation
  - Test CRUD operations
  - Test public/private filtering

#### Week 3: UI Components

- [ ] **T014** Create base components for each type:
  - `VideoPlayer.vue` (Vimeo embed)
  - `ImageViewer.vue` (lightbox)
  - `AudioPlayer.vue` (HTML5 audio)
  - `InteractiveEmbed.vue` (iframe)
  - `MarkdownRenderer.vue` (posts/notes)

- [ ] **T015** Create item editor component `ItemEditor.vue`
  - Type selector
  - Dynamic form based on type
  - Save/cancel actions
  - Validation feedback

- [ ] **T016** Create item browser component `ItemBrowser.vue`
  - Grid layout
  - Type filters
  - Public/private toggle (Create mode only)

- [ ] **T017** Add `/items/[id]` page in `docs/items/[id].md`
  - Dynamic route
  - Type-specific rendering
  - Admin overlay for edit/delete

- [ ] **T018** E2E test: Create item of each type, view in Show mode

**Checkpoint**: Can create, edit, and view items of all 8 types

---

### Milestone 1.2: Collection Visibility (Spec 007, Week 4)

**Goal**: Tag-based collections with public/private visibility

#### Week 4: Collections System

- [ ] **T020** Create migration `002-create-collections-table.js`
  - Collections table
  - Indexes on visibility, slug

- [ ] **T021** Create tag query parser in `docs/.vitepress/utils/tagQuery.js`
  - parseTagQuery(ast) - validates AST structure
  - evaluateTagQuery(itemTags, queryAST) - returns boolean

- [ ] **T022** Create collection service in `docs/.vitepress/utils/services/collectionService.js`
  - createCollection(name, tagQuery, visibility)
  - updateCollection(id, updates)
  - deleteCollection(id)
  - getCollectionItems(id) - evaluates tag query

- [ ] **T023** Create visual tag query builder `TagQueryBuilder.vue`
  - Add tag chips
  - AND/OR/NOT operators
  - Preview item count
  - Generate AST

- [ ] **T024** Create collection manager UI `CollectionManager.vue`
  - CRUD operations
  - Visibility toggle
  - Tag query editor

- [ ] **T025** Create VitePress data loader `docs/collections.data.js`
  - Build-time filtering: `WHERE visibility = 'public'`

- [ ] **T026** Create `/collections/[slug]` page in `docs/collections/[slug].md`
  - Display collection items
  - Grid layout
  - Type indicators

- [ ] **T027** E2E test: Create collection, verify public/private enforcement

**Checkpoint**: Can create collections with tag rules, verify build-time filtering works

---

### Milestone 1.3: Spatial Canvas (Spec 001, Week 5)

**Goal**: Infinite canvas for spatially arranging items

#### Week 5: Canvas Implementation

- [ ] **T030** Research canvas libraries
  - Evaluate Konva.js, Fabric.js, Paper.js
  - Decision: Konva.js (recommended)
  - Install: `npm install konva vue-konva`

- [ ] **T031** Create migration `003-create-positions-table.js`
  - collection_positions table
  - Indexes on collection_id, item_id

- [ ] **T032** Create migration `004-create-fts-table.js`
  - items_fts virtual table
  - Triggers for auto-sync

- [ ] **T033** Create spatial service in `docs/.vitepress/dev-tools/ideaSpaceService.js`
  - positionItem(collectionId, itemId, x, y)
  - getCollectionItems(collectionId, viewport)
  - updateViewportState(collectionId, {x, y, scale})
  - autoLayoutItems(collectionId) - grid layout for new items

- [ ] **T034** Create canvas component `IdeaSpaceCanvas.vue`
  - Konva Stage and Layer
  - Render items as thumbnails
  - Drag interaction
  - Pan/zoom with mouse/trackpad

- [ ] **T035** Create search service `docs/.vitepress/dev-tools/searchService.js`
  - searchItems(query) - uses FTS5
  - <500ms for 2000 items

- [ ] **T036** Create search UI `SearchBar.vue` + `SearchResults.vue`
  - Debounced input (300ms)
  - Click result → pan to item

- [ ] **T037** Integrate canvas into `/admin` page
  - Collection selector
  - Canvas controls (pan, zoom, search)
  - Floating "+" button for new items

- [ ] **T038** E2E test: Drag items, verify positions persist after reload

**Checkpoint**: Can spatially arrange 100+ items on canvas, search works, positions persist

---

## Phase 2: Content Population (Weeks 6-11, Parallel)

### Milestone 2.1: Bookmark Sync (Spec 002, Weeks 6-7)

**Goal**: Import bookmarks from social platforms as pins

- [ ] **T040** Setup OAuth for YouTube, Vimeo, Spotify
  - Environment variables for API keys
  - OAuth callback handlers

- [ ] **T041** Create sync service `docs/.vitepress/dev-tools/syncService.js`
  - syncPlatform(platform) - imports bookmarks
  - createPin(item) - creates item with type='pin'

- [ ] **T042** Create sync UI `SyncManager.vue`
  - Platform connection buttons
  - Sync progress indicators
  - Duplicate detection

- [ ] **T043** E2E test: Sync from YouTube, verify pins appear in canvas

**Checkpoint**: Can import 100+ bookmarks, see them as pins in collections

---

### Milestone 2.2: Microblog View (Spec 005, Weeks 8-9)

**Goal**: Chronological timeline of log entries

- [ ] **T050** Create log entry editor `LogEditor.vue`
  - Title, content, tags
  - Type='log', auto-set publish date

- [ ] **T051** Create `/log` page in `docs/log/index.md`
  - Chronological listing (newest first)
  - Pagination (20 per page)

- [ ] **T052** Create log card component `LogCard.vue`
  - Compact display
  - Expand for full content
  - Tags, date

- [ ] **T053** E2E test: Create log entry, verify appears in timeline

**Checkpoint**: Can post log entries, see chronological timeline in Show mode

---

### Milestone 2.3: Notes System (Spec 011, Weeks 9-10)

**Goal**: Hierarchical notes with filesystem browser

- [ ] **T060** Create notes service `docs/.vitepress/utils/content/notes.js`
  - getNotesByPath(path)
  - extractFolderItems(notes, currentPath)

- [ ] **T061** Create `/notes` page in `docs/notes/index.md`
  - Root browser

- [ ] **T062** Create `docs/notes/[...path].md` dynamic route
  - Folder listings or note pages

- [ ] **T063** Create note browser `NoteBrowser.vue`
  - Folder/file grid
  - Breadcrumb navigation

- [ ] **T064** Create note editor `NoteEditor.vue` (Create mode)
  - Path input (folder picker)
  - Content textarea
  - Visibility toggle

- [ ] **T065** E2E test: Create nested note, verify hierarchical browser works

**Checkpoint**: Can create hierarchical notes, browse like filesystem

---

### Milestone 2.4: Item Sharing (Spec 008, Week 11)

**Goal**: Canonical URLs and social sharing

- [ ] **T070** Update `/items/[id]` page for canonical URLs
  - Open Graph meta tags
  - Collection context via query params

- [ ] **T071** Create Bluesky posting service `docs/.vitepress/utils/services/blueskyService.js`
  - postToBluesky(item) - uses @atproto/api
  - markForPosting(itemId)

- [ ] **T072** Create sharing UI `SharePanel.vue`
  - Copy URL button
  - Bluesky posting toggle
  - Custom post text

- [ ] **T073** E2E test: Share item, verify Open Graph tags present

**Checkpoint**: Can share items with proper metadata, post to Bluesky

---

## Phase 3: Presentation Views (Weeks 12-13)

### Milestone 3.1: Workbook Viewer (Spec 012, Week 12)

**Goal**: Full-screen media viewer with keyboard navigation

- [ ] **T080** Create workbook viewer `WorkbookViewer.vue`
  - Full-screen layout
  - Minimal chrome
  - Keyboard navigation (arrow keys)

- [ ] **T081** Create composable `useKeyboardNav.js`
  - Arrow key handlers
  - Item navigation logic

- [ ] **T082** Add `?view=workbook` support to `/items/[id]`
  - Query param detection
  - View switcher button

- [ ] **T083** E2E test: Navigate with keyboard, verify autoplay

**Checkpoint**: Can view collection as full-screen slideshow

---

### Milestone 3.2: Collection Navigation (Spec 013, Week 13)

**Goal**: System-wide collection browser

- [ ] **T090** Create collection browser `CollectionBrowser.vue`
  - Grid of public collections
  - Collection cards with preview

- [ ] **T091** Create `/collections` page in `docs/collections/index.md`
  - All public collections

- [ ] **T092** Add breadcrumb navigation component `Breadcrumbs.vue`
  - Used across all pages

- [ ] **T093** E2E test: Navigate from home → collection → item → back

**Checkpoint**: Can browse all collections, navigate hierarchically

---

## Phase 4: Polish (Weeks 14-16, Optional)

### Optional Enhancements (1 week each)

- [ ] **Spec 003** - External media strategy
- [ ] **Spec 004** - NAS media workflow
- [ ] **Spec 006** - New media styling
- [ ] **Spec 009** - Artist support links

---

## Testing & Validation

### Continuous Testing (Every Week)

- [ ] **Unit tests pass** (`npm test`)
- [ ] **E2E tests pass** (`npm run test:e2e`)
- [ ] **Build succeeds** (`npm run build`)
- [ ] **No private data in build** (`npm run verify-privacy`)

### Milestone Validation

After each milestone:
1. Manual QA of new features
2. Performance benchmarks (if applicable)
3. Update documentation
4. Tag release in Git

### Pre-Production Checklist

Before deploying to production:
- [ ] All E2E tests pass
- [ ] Performance targets met (60fps canvas, <500ms search, <60s build)
- [ ] Privacy enforcement verified (grep for private data in dist/)
- [ ] Export/import tested with full dataset
- [ ] Documentation complete
- [ ] Backup strategy in place

---

## Risk Management

### High-Risk Areas

1. **Canvas Performance** (Spec 001)
   - **Risk**: Laggy with 2000+ items
   - **Mitigation**: Viewport culling, Konva layer caching
   - **Fallback**: Reduce item count or switch to simpler rendering

2. **Build-Time Privacy** (Spec 007)
   - **Risk**: Private data leaks into public build
   - **Mitigation**: Post-build verification script
   - **Fallback**: Manual review before deploy

3. **OAuth Token Security** (Spec 002)
   - **Risk**: Leaked API keys
   - **Mitigation**: Encrypted storage, never commit to Git
   - **Fallback**: Revoke tokens, regenerate

### Medium-Risk Areas

1. **Tag Query Complexity** (Spec 007)
   - **Risk**: Nested queries slow with 2000+ items
   - **Mitigation**: Optimize evaluation algorithm
   - **Fallback**: Limit query depth

2. **FTS Search Performance** (Spec 001)
   - **Risk**: >500ms with large datasets
   - **Mitigation**: SQLite FTS5 optimization
   - **Fallback**: Client-side filtering

---

## Success Metrics

### MVP Success (End of Phase 1)

- [ ] 100+ items created (mixed types)
- [ ] 10+ collections with tag rules
- [ ] Spatial canvas with 50+ items positioned
- [ ] Search returns results in <500ms
- [ ] Build completes in <60s
- [ ] Zero private data in public build

### Full System Success (End of Phase 3)

- [ ] 500+ items across all types
- [ ] 20+ collections
- [ ] Bookmark sync working for 3+ platforms
- [ ] Chronological log with 50+ entries
- [ ] Hierarchical notes with 100+ notes
- [ ] Workbook viewer functional
- [ ] All E2E tests passing

---

## Communication & Collaboration

### Weekly Cadence

- **Monday**: Review last week's progress
- **Wednesday**: Mid-week sync (blockers, questions)
- **Friday**: Demo completed milestones

### Documentation Updates

- Update `SYSTEM-ARCHITECTURE.md` when decisions change
- Update this roadmap weekly with progress
- Commit completed tasks to Git with clear messages

### Handoff Artifacts

At end of each milestone:
- README with setup instructions
- Test coverage report
- Performance benchmark results
- Known issues / technical debt log

---

## Next Actions

1. **Immediate**: Review this roadmap with team
2. **Week 1**: Execute Phase 0 setup tasks
3. **Week 2**: Begin Spec 010 implementation
4. **Weekly**: Update progress in this document

---

**Version**: 1.0.0  
**Last Updated**: 2025-10-26  
**Next Review**: 2025-11-02 (after Phase 0 complete)
