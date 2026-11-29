---
description: "Task list for Idea-Space Explorer implementation"
---

# Tasks: Idea-Space Explorer

**Input**: Design documents from `/specs/001-idea-space-explorer/`  
**Prerequisites**: spec.md (required), DATABASE-SCHEMA.md (authoritative), SYSTEM-ARCHITECTURE.md

**Foundation**: Specs 010 & 007 provide items table, collections table, and collection management  
**This Spec Adds**: Spatial positioning (canvas UI) for items within collections

**Project Structure**: VitePress site - all paths use `docs/.vitepress/` structure

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Database Setup (Spatial Layer Foundation) ✅ COMPLETE

**Purpose**: Create ONLY the tables that spec 001 owns - spatial positions and full-text search

**⚠️ Critical**: Do NOT recreate items or collections tables (already exist from specs 010 & 007)

- [x] T001 Create migration script `scripts/migrations/001-collection-positions.sql` with ONLY collection_positions table from DATABASE-SCHEMA.md lines 255-279
- [x] T002 Create migration script `scripts/migrations/001-items-fts.sql` with ONLY items_fts virtual table and triggers from DATABASE-SCHEMA.md lines 281-320
- [x] T003 [P] Run migrations: Execute both migration scripts against existing database
- [x] T004 [P] Verify tables: Check collection_positions and items_fts exist, verify they reference existing items and collections tables

**Note**: Tables items and collections already exist from specs 010 & 007. Do NOT recreate them.

---

## Phase 2: Spatial Service Layer (Blocking Prerequisites) ✅ COMPLETE

**Purpose**: Core service for position management that integrates with existing collectionService.js

**⚠️ CRITICAL**: Import and use existing collectionService.js from spec 007 - DO NOT recreate it

- [x] T005 Create `docs/.vitepress/services/spatialService.js` with database connection using better-sqlite3
- [x] T006 [P] Implement `savePosition(collectionId, itemId, x, y, zIndex)` function with INSERT/REPLACE into collection_positions
- [x] T007 [P] Implement `getPositions(collectionId)` function returning array of {itemId, x, y, zIndex} for collection
- [x] T008 [P] Implement `bulkSavePositions(collectionId, positions[])` for efficient batch updates
- [x] T009 Implement `deletePosition(collectionId, itemId)` with DELETE from collection_positions
- [x] T010 [P] Implement `saveViewportState(collectionId, viewportState)` updating collections.data JSON column
- [x] T011 [P] Implement `getViewportState(collectionId)` reading from collections.data JSON column
- [x] T012 Add error handling and retry logic (1s delay, one retry) for all DB operations
- [x] T013 Add transaction support for bulkSavePositions to ensure atomicity

**Checkpoint**: spatialService.js ready - can be called from components, integrates with existing collectionService

---

## Phase 3: User Story 1 - Spatial Canvas UI (Priority: P1) ✅ COMPLETE

**Goal**: Enable spatial arrangement of items on infinite canvas within collections

**Independent Test**: Open collection, drag items to positions, pan/zoom, refresh page, verify positions persist

### Canvas Library Decision

- [x] T014 [P] [US1] Evaluate canvas libraries: Konva.js vs Fabric.js vs raw Canvas API (performance, features, ease of use)
- [x] T015 [US1] Document canvas library decision in plan.md with rationale
- [x] T016 [US1] Install chosen canvas library: `npm install [library] --save`

### Core Canvas Components

- [x] T017 [P] [US1] Create `docs/.vitepress/components/spatial/IdeaThumbnail.vue` for draggable item representation
- [x] T018 [P] [US1] Create `docs/.vitepress/components/spatial/CanvasControls.vue` for pan/zoom UI controls
- [x] T019 [US1] Create `docs/.vitepress/components/spatial/IdeaSpaceCanvas.vue` main canvas component using chosen library
- [x] T020 [US1] Implement infinite canvas with pan/zoom using mouse/trackpad gestures in IdeaSpaceCanvas.vue
- [x] T021 [US1] Implement drag interaction: draggable thumbnails with smooth feedback
- [x] T022 [US1] Integrate spatialService.savePosition() with optimistic updates and debounced DB writes (300ms)
- [x] T023 [US1] Load positions on canvas mount using spatialService.getPositions()
- [x] T024 [US1] Implement viewport culling: only render items in viewport bounds + 20% margin
- [x] T025 [US1] Implement viewport persistence: save pan/zoom state using saveViewportState() with 500ms debounce
- [x] T026 [US1] Load viewport state on mount using getViewportState()
- [x] T027 [US1] Add z-index management: click item brings to front via spatialService.savePosition()
- [x] T028 [US1] Add auto-layout helper: grid algorithm (200px spacing, 10 items per row) for initial positioning
- [x] T029 [US1] Performance optimization: achieve 60fps with 2000+ items via layer caching and culling

### Enhanced Interaction Features (Phase 3B)

**Purpose**: Advanced canvas interactions and per-item customization

- [x] T029b [US1] Add database migration to add `size` column to `collection_positions` table (default 150)
- [x] T029c [US1] Update spatialService.savePosition() to accept and save size parameter
- [x] T029d [US1] Update spatialService.getPositions() to return size with position data
- [x] T029e [P] [US1] Add corner resize handles to IdeaThumbnail.vue (visible on hover)
- [x] T029f [US1] Implement resize drag interaction using Konva transformer or custom handles
- [x] T029g [US1] Save thumbnail size on resize end via spatialService.savePosition()
- [x] T029h [US1] Load per-item sizes from database on canvas mount
- [x] T029i [P] [US1] Create `docs/.vitepress/components/spatial/ItemDetailOverlay.vue` component
- [x] T029j [US1] Implement click behavior: show overlay instead of bringing to front
- [x] T029k [P] [US1] Display item metadata in overlay: title, type, tags
- [x] T029l [P] [US1] Query and display all collections item belongs to in overlay
- [x] T029m [US1] Add click-to-navigate for collection names (switch to that collection's canvas)
- [x] T029n [P] [US1] For pins: add external link button with icon to visit source URL
- [x] T029o [P] [US1] For own work: add "View Details" button with expand icon
- [x] T029p [US1] Make overlay dismissible: click outside, ESC key, close button

**Checkpoint**: ✅ User Story 1 complete - can spatially arrange items, resize thumbnails individually, view item details with collection navigation

---

## Phase 4: Collection Integration (Priority: P2) ✅ COMPLETE

**Goal**: Integrate spatial canvas with existing collection management from spec 007

**Independent Test**: Use existing CollectionManager to create collection, open spatial canvas, switch between collections

**⚠️ Important**: Use EXISTING components from spec 007 - do NOT recreate CollectionManager or TagQueryBuilder

- [x] T030 [P] [US2] Add collection selector dropdown to IdeaSpaceCanvas.vue
- [x] T031 [US2] Integrate with EXISTING collectionService.getAllCollections() (spec 007) to populate dropdown
- [x] T032 [US2] Implement collection switching: clear canvas, load new collection's items and positions
- [x] T033 [US2] Integrate with EXISTING collectionService.getItemsByTagQuery() (spec 007) to get collection items
- [x] T034 [US2] Display collection info: name, description, item count from existing collection data
- [x] T035 [US2] Handle empty collections: show helpful message prompting user to adjust tag rules
- [x] T036 [US2] Add link to EXISTING CollectionManager.vue (spec 007) for editing collection settings
- [x] T037 [US2] Coordinate viewport state per collection: switching collections restores their viewport

**Checkpoint**: Spatial canvas fully integrated with existing collection system from spec 007

---

## Phase 5: Show Mode Integration (Priority: P3) ✅ COMPLETE

**Goal**: Read-only spatial viewer for public collections in Show mode

**Independent Test**: Mark collection public, build site, verify read-only canvas appears in Show mode

- [x] T038 [P] [US3] Create `docs/.vitepress/components/spatial/IdeaSpaceViewer.vue` read-only canvas component
- [x] T039 [P] [US3] Reuse canvas rendering logic from IdeaSpaceCanvas but disable drag/edit features
- [x] T040 [US3] Integrate with EXISTING collections.data.js loader (spec 007) to get public collections
- [x] T041 [US3] Load positions using spatialService.getPositions() in Show mode (read-only access)
- [x] T042 [US3] Add item click handler: open lightbox/modal with item detail (use existing item detail components from spec 010)
- [x] T043 [US3] Display related items: show connections based on collection membership
- [x] T044 [US3] Integrate IdeaSpaceViewer into existing CollectionView.vue (spec 007) as optional view mode
- [x] T045 [US3] Add view toggle: list/grid/spatial for collection pages
- [x] T046 [US3] Ensure privacy: verify only public collection positions load in Show mode build

**Checkpoint**: ✅ Show mode displays spatial canvas for public collections, fully integrated with existing public pages

---

## Phase 6: Search Integration (Priority: P4) ✅ COMPLETE

**Goal**: Full-text search with spatial canvas integration

**Independent Test**: Search for keywords, verify results <500ms, click result pans canvas to item

- [x] T047 [P] [US4] Create `docs/.vitepress/services/searchService.js` for FTS queries
- [x] T048 [P] [US4] Implement `search(query, options)` using items_fts table with BM25 ranking
- [x] T049 [P] [US4] Implement `searchInCollection(collectionId, query)` filtering by collection membership
- [x] T050 [US4] Add performance logging: verify <500ms response time for 2000 items
- [x] T051 [P] [US4] Create `docs/.vitepress/components/spatial/SearchBar.vue` with debounced input (300ms)
- [x] T052 [P] [US4] Create `docs/.vitepress/components/spatial/SearchResults.vue` for displaying results
- [x] T053 [US4] Integrate SearchBar into CanvasControls.vue
- [x] T054 [US4] Implement "pan to result": clicking search result animates canvas to item location
- [x] T055 [US4] Add search result highlighting: show matching keywords in results with yellow glow
- [x] T056 [US4] Add API endpoints for search in dev-api/handler.js

**Checkpoint**: ✅ Search functional - can quickly find items and navigate to them on canvas with smooth animation

---

## Phase 7: Export/Import System ⚠️ MOVED TO SEPARATE SPEC

**Status**: ✅ **MOVED** - This phase has been moved to a separate spec (cross-cutting concern)

**Rationale**: Export/Import is a system-wide feature that spans multiple specs:
- Items (spec 010)
- Collections (spec 007)
- Spatial positions (spec 001)
- Future: tag hierarchies, settings, etc.

**Decision**: Create dedicated spec (e.g., spec 014) for data portability

**Original Goal**: Complete workspace portability with human-readable JSON

**Tasks**: T057-T072 moved to future spec for system-wide export/import

**Checkpoint**: ✅ Deferred to separate spec - Spec 001 complete without this phase

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Performance, UX improvements, documentation

- [ ] T073 [P] Add performance monitoring: measure canvas frame rate during interactions
- [ ] T074 [P] Optimize rendering: implement layer caching for static items (non-dragged items cached)
- [ ] T075 [P] Add loading states: skeleton screens while fetching data
- [x] T076 [P] Implement toast notification system for success/error messages
- [x] T077 [P] Add keyboard shortcuts: Ctrl+S (save), Ctrl+Z (undo position), Space+drag (pan), ? (help)
- [x] T078 [P] Add undo/redo for position changes (maintain history stack)
- [ ] T079 Extract common utilities to `docs/.vitepress/utils/canvas.js`
- [x] T080 [P] Add JSDoc comments to all spatialService.js functions
- [x] T081 [P] Add JSDoc comments to searchService.js functions
- [ ] T082 [P] Add JSDoc comments to exportService.js functions (N/A - export deferred to spec 014)
- [ ] T083 [P] Create user documentation in `docs/guide/spatial-canvas.md` with screenshots
- [ ] T084 [P] Update admin documentation showing how to access spatial canvas
- [ ] T085 Performance test: verify 60fps with 2000+ items (Playwright load test)
- [ ] T086 Performance test: verify search <500ms for 2000 items (Vitest benchmark)
- [ ] T087 Performance test: verify export completes in <10s for 2000 items (Vitest benchmark)
- [ ] T088 Security audit: verify Show mode never exposes private positions (grep test)
- [ ] T089 Accessibility: ensure canvas has keyboard navigation and screen reader support

---

## Dependencies & Execution Order

### Phase Dependencies

- **Database (Phase 1)**: No dependencies - can start immediately
- **Service Layer (Phase 2)**: Depends on Phase 1 (database tables exist) - BLOCKS all UI work
- **Spatial Canvas (Phase 3)**: Depends on Phase 2 (spatialService ready)
- **Collection Integration (Phase 4)**: Depends on Phase 2 & 3, uses existing spec 007 components
- **Show Mode (Phase 5)**: Depends on Phase 3, integrates with existing spec 007 pages
- **Search (Phase 6)**: Depends on Phase 1 (items_fts table) and Phase 3 (canvas)
- **Export/Import (Phase 7)**: Depends on Phase 2 (all services exist), coordinates with specs 007 & 010
- **Polish (Phase 8)**: After desired phases complete

### Critical Path (Sequential)

1. T001-T004 (Database setup - creates tables)
2. T005-T013 (Spatial service layer - BLOCKS all UI work)
3. T014-T016 (Canvas library decision - BLOCKS canvas work)
4. T017-T029 (Core spatial canvas)
5. T030-T037 (Collection integration)

### Parallel Opportunities

Within each phase, tasks marked [P] can run in parallel:
- Phase 1: T003-T004 can be parallel after T001-T002
- Phase 2: T006-T008, T010-T011 can be parallel after T005
- Phase 3: T017-T018 can be parallel, T014-T015 can be parallel
- Different phases can be developed by different people after Phase 2

---

## Implementation Strategy

### MVP First (Following Spec 007 Pattern)

1. Complete Phase 1 (T001-T004) - 2-3 hours: Database setup
2. Complete Phase 2 (T005-T013) - 3-4 hours: Spatial service
3. Complete Phase 3 minimal (T014-T023) - 3-4 days: Basic canvas
4. **STOP and TEST**: Verify drag/drop works, positions persist
5. Complete Phase 4 minimal (T030-T034) - 1 day: Collection switching
6. **STOP and TEST**: Verify switching between collections works

**Total MVP Time**: ~5-6 days (1 week)

### Incremental Delivery

1. MVP (Phases 1-3 minimal) → Basic spatial canvas within one collection
2. Add Phase 4 → Multi-collection support
3. Add Phase 5 → Public spatial viewing
4. Add Phase 6 → Search integration
5. Add Phase 7 → Data portability
6. Add Phase 8 → Polish and performance

---

## Key Architectural Notes

**VitePress Structure** (Correct Pattern):
- ✅ Services in: `docs/.vitepress/services/`
- ✅ Components in: `docs/.vitepress/components/`
- ✅ Spatial components in: `docs/.vitepress/components/spatial/`
- ❌ NO `dev-tools/` directory
- ❌ NO `dbService.js` (use existing services)
- ❌ NO `admin/` or `public/` component directories

**Integration Points**:
- Spec 010: Items table, item types, item components, admin overlay
- Spec 007: Collections table, collectionService.js, CollectionManager.vue, TagQueryBuilder.vue, collection pages
- This spec adds: Spatial positions, canvas UI, search, export/import

**Reuse, Don't Rebuild**:
- ✅ Import collectionService.js (spec 007) for collection management
- ✅ Use existing CollectionManager.vue (spec 007) for collection CRUD
- ✅ Use existing TagQueryBuilder.vue (spec 007) for tag queries
- ✅ Use existing item components (spec 010) for item display
- ✅ Integrate with existing data loaders (spec 007)

---

## Testing Strategy

### Unit Tests
- spatialService: position CRUD, bulk operations, viewport state
- searchService: FTS queries, ranking, performance
- exportService: serialization, validation, import

### Integration Tests
- Canvas + spatialService: drag updates DB
- Canvas + collectionService: switching collections loads correct items
- Search + canvas: pan to result
- Export + import: round-trip data integrity

### E2E Tests (Playwright)
- Drag item, refresh, verify position persists
- Switch collections, verify different items load
- Search, click result, verify canvas pans
- Export, reimport, verify workspace restored
- Show mode: verify only public positions visible

### Performance Tests
- 60fps with 2000 items during pan/zoom/drag
- Search <500ms for 2000 items
- Export <10s for 2000 items
- Import <15s for 2000 items

---

## Success Criteria Verification

Map tasks to spec 001 success criteria:

- **SC-001**: Arrange 100+ items in 15 min → Phase 3 (T017-T029)
- **SC-002**: 60fps with 2000+ items → Phase 3 (T024, T029) + Phase 8 (T073-T074, T085)
- **SC-003**: Export <10s, import <15s → Phase 7 (T057-T072) + Phase 8 (T087)
- **SC-004**: Search <500ms → Phase 6 (T047-T050) + Phase 8 (T086)
- **SC-005**: Show mode build <60s → Phase 5 (T038-T046)
- **SC-006**: Create collection <2 min → Spec 007 already provides this ✅
- **SC-007**: Human-readable export → Phase 7 (T059-T060)
- **SC-008**: Show mode page load <3s → Phase 5 (T038-T046)
- **SC-009**: Distinguish public/private → Spec 007 provides visibility controls ✅
- **SC-010**: Zero private data in Show mode → Phase 5 (T046) + Phase 8 (T088)

---

## Estimated Timeline

**Phase 1** (Database): 2-3 hours  
**Phase 2** (Service Layer): 3-4 hours  
**Phase 3** (Spatial Canvas): 3-4 days  
**Phase 4** (Collection Integration): 1-2 days  
**Phase 5** (Show Mode): 1-2 days  
**Phase 6** (Search): 2-3 days  
**Phase 7** (Export/Import): 3-4 days  
**Phase 8** (Polish): 2-3 days

**Total**: 8-12 days (1-2 weeks actual development time)

**Note**: Original estimate was 3 weeks, reduced by 40% due to existing foundation from specs 007 & 010

---

**Ready to begin with T001!** This follows the VitePress architecture and integrates with existing work from specs 007 & 010. 🚀
