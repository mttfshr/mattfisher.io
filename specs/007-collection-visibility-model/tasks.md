---
description: "Task list for Collection Visibility Model implementation"
---

# Tasks: Collection Visibility Model

**Input**: Design documents from `/specs/007-collection-visibility-model/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), data-model.md, contracts/, quickstart.md

**Project Structure**: VitePress site - all paths use `docs/.vitepress/` structure (NO src/ or api/ directories)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Database setup and basic structure

- [ ] T001 Create database migration script in `scripts/migrations/007-collections.sql` with collections table schema from data-model.md
- [ ] T002 Create collection_positions table in same migration for spatial layout integration (from spec 001)
- [ ] T003 [P] Run migration: `sqlite3 ./data/mattfisher.db < scripts/migrations/007-collections.sql`
- [ ] T004 [P] Verify tables created: `sqlite3 ./data/mattfisher.db ".schema collections"`

**Note**: better-sqlite3 already installed from spec 010

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core service layer that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T005 Create `docs/.vitepress/services/collectionService.js` with database connection
- [ ] T006 [P] Implement `evaluateTagQuery(itemTags, ast)` function in collectionService.js per data-model.md algorithm
- [ ] T007 [P] Implement `validateTagQueryAST(ast)` function in collectionService.js per data-model.md validation rules
- [ ] T008 Implement `createCollection({name, slug, description, tagQuery, visibility})` function with INSERT SQL
- [ ] T009 Implement `getItemsByTagQuery(tagQuery)` function that filters items table using evaluateTagQuery()
- [ ] T010 Implement `getPublicCollections()` function with WHERE visibility = 'public' filter
- [ ] T011 Implement `getAllCollections()` function for dev mode (no visibility filter)
- [ ] T012 [P] Implement `updateCollection(id, updates)` function with UPDATE SQL
- [ ] T013 [P] Add slug uniqueness validation in createCollection()
- [ ] T014 Add AST validation in createCollection() using validateTagQueryAST()

**Checkpoint**: Foundation ready - all service functions work, can be called from components

---

## Phase 3: User Story 1 - Author Creates and Organizes Collections (Priority: P1) 🎯 MVP

**Goal**: Enable author to create collections via saved search workflow, organize items with tags, and control visibility

**Independent Test**: Create collection in dev mode using UI, verify it saves to database, verify tag query matches items

### Implementation for User Story 1

- [ ] T015 [P] [US1] Create `docs/.vitepress/components/collections/SimpleTagQueryBuilder.vue` per quickstart
- [ ] T016 [P] [US1] Add tag input field with placeholder "#music" in SimpleTagQueryBuilder
- [ ] T017 [US1] Emit tag query AST on input change: `{type: 'tag', value: '#music'}`
- [ ] T018 [US1] Add preview counter showing "X items match" by calling getItemsByTagQuery()
- [ ] T019 [US1] Create `docs/.vitepress/components/collections/CollectionManager.vue` admin UI
- [ ] T020 [US1] Add create form with fields: name, slug, tag query builder, public checkbox
- [ ] T021 [US1] Wire up "Save Collection" button to call collectionService.createCollection()
- [ ] T022 [US1] Add collections list display showing existing collections with name and visibility
- [ ] T023 [US1] Load collections on mount using getAllCollections() (dev mode shows all)
- [ ] T024 [US1] Add success/error notifications for save operations
- [ ] T025 [US1] Add slug auto-generation from name (using existing slug utility from spec 010)
- [ ] T026 [US1] Integrate CollectionManager into dev-mode navigation or admin overlay

**Checkpoint**: At this point, User Story 1 should be fully functional - collections can be created via UI and saved to database

---

## Phase 4: User Story 2 - Visitors Explore Public Collections Spatially (Priority: P2)

**Goal**: Enable visitors to view and navigate public collections through spatial explorer interface

**Independent Test**: View published site, navigate to /collections/[slug], verify only public collections accessible

### Implementation for User Story 2

- [ ] T027 [P] [US2] Create VitePress data loader in `docs/.vitepress/loaders/collections.data.js` 
- [ ] T028 [US2] Data loader queries public collections using collectionService.getPublicCollections()
- [ ] T029 [US2] Create collection page template `docs/collections/[slug].md` with dynamic route
- [ ] T030 [US2] Create collection view component `docs/.vitepress/components/collections/CollectionView.vue`
- [ ] T031 [US2] CollectionView loads collection by slug from data loader
- [ ] T032 [US2] CollectionView calls getItemsByTagQuery() with collection's tag_query to get items
- [ ] T033 [US2] Display items in grid/list view (spatial canvas integration in Phase 7)
- [ ] T034 [US2] Add 404 handling for invalid or private collection slugs
- [ ] T035 [US2] Create collections index page `docs/collections/index.md` listing all public collections
- [ ] T036 [US2] Update `docs/.vitepress/config.mts` with buildEnd hook per quickstart
- [ ] T037 [US2] buildEnd hook queries public collections and logs count (page generation in Phase 8)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work - collections created in dev mode appear in production build

---

## Phase 5: User Story 3 - Dual-Mode Presentation Access (Priority: P3)

**Goal**: Provide same presentation tools (spatial + alternatives) in both dev and production modes

**Independent Test**: Switch between dev/prod, verify collection views work identically with appropriate visibility filtering

### Implementation for User Story 3

- [ ] T038 [P] [US3] Update collections.data.js loader to detect mode (import.meta.env.DEV)
- [ ] T039 [US3] In dev mode: load ALL collections, in prod mode: load only public
- [ ] T040 [P] [US3] Create `docs/.vitepress/components/collections/CollectionListView.vue` for list/grid display
- [ ] T041 [P] [US3] Create `docs/.vitepress/components/collections/ViewToggle.vue` with list/grid toggle buttons
- [ ] T042 [US3] Integrate ViewToggle into CollectionView.vue
- [ ] T043 [US3] Add conditional rendering to switch between list and grid layouts
- [ ] T044 [US3] Add "Preview as Visitor" toggle in dev mode to simulate public-only filtering
- [ ] T045 [US3] Update CollectionManager to show visibility status clearly (public/private badges)

**Checkpoint**: All three user stories should now be functional - same views in dev and production with proper filtering

---

## Phase 6: Visual Query Builder Enhancement

**Purpose**: Upgrade from simple tag input to full boolean query builder

- [ ] T046 [P] Create `docs/.vitepress/components/collections/TagQueryBuilder.vue` (full version)
- [ ] T047 [P] Create `docs/.vitepress/components/collections/TagInput.vue` with autocomplete
- [ ] T048 Add operator buttons (AND/OR/NOT) to TagQueryBuilder
- [ ] T049 Implement query AST building with nested expressions
- [ ] T050 Add visual grouping UI with indentation for nested queries
- [ ] T051 Fetch existing tags from items for autocomplete dropdown
- [ ] T052 Add live preview counter showing "X items match" for complex queries
- [ ] T053 Add human-readable query summary (e.g., "#music AND (#jazz OR #blues)")
- [ ] T054 Add validation feedback highlighting invalid query parts
- [ ] T055 Replace SimpleTagQueryBuilder with TagQueryBuilder in CollectionManager
- [ ] T056 Add "Save as Collection" button to item search/browse views

---

## Phase 7: Spatial Integration (Spec 001 Integration)

**Purpose**: Connect collections with spatial positioning for spatial canvas display

**Note**: Requires spec 001 (Idea-Space Explorer) to be implemented first

- [ ] T057 [P] Create `docs/.vitepress/services/spatialService.js` for position management
- [ ] T058 [P] Implement `saveCollectionPosition(collectionId, itemId, x, y)` with INSERT to collection_positions
- [ ] T059 [P] Implement `getCollectionPositions(collectionId)` querying collection_positions table
- [ ] T060 Implement `updateCollectionPosition(collectionId, itemId, x, y)` with UPDATE
- [ ] T061 Implement `bulkSavePositions(collectionId, positions[])` for efficient batch updates
- [ ] T062 Add position save handler in spatial canvas when items dragged
- [ ] T063 Add cascade delete: remove positions when collection deleted
- [ ] T064 Add viewport_state save/load in CollectionView for pan/zoom persistence
- [ ] T065 Import spatial canvas component from spec 001 into CollectionView
- [ ] T066 Load positions using getCollectionPositions() when spatial view active
- [ ] T067 Render items on spatial canvas using positions from collection_positions table

---

## Phase 8: Build Process Integration

**Purpose**: Generate static pages for public collections at build time

- [ ] T068 Implement `generateCollectionPage(collection, items)` function in buildEnd hook
- [ ] T069 Generate HTML files at `docs/.vitepress/dist/collections/[slug].html` for each public collection
- [ ] T070 Include collection metadata (name, description) in generated pages
- [ ] T071 Include items matching tag query in page data
- [ ] T072 Add error handling for invalid ASTs (log warning, skip collection)
- [ ] T073 Create empty state template for collections with 0 matching items
- [ ] T074 Add build-time validation: verify all public collections have valid tag queries
- [ ] T075 Add build report showing # collections generated and any warnings/errors
- [ ] T076 Update sitemap generation to include collection pages
- [ ] T077 Add canonical URLs for collection pages

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, optimization, and final touches

- [ ] T078 [P] Add JSDoc comments to all collectionService.js functions
- [ ] T079 [P] Add JSDoc comments to spatialService.js functions (if implemented)
- [ ] T080 [P] Create user documentation in `docs/user-guide/collections.md`
- [ ] T081 Add performance logging for tag query evaluation (verify <50ms target)
- [ ] T082 Create collection export to workspace JSON format
- [ ] T083 Create collection import from workspace JSON
- [ ] T084 Implement sort_order handling (manual/date/alpha) in getItemsByTagQuery()
- [ ] T085 Add collection deletion function with confirmation dialog
- [ ] T086 Add collection duplication feature (copy with new slug)
- [ ] T087 Add keyboard shortcuts for collection operations in dev mode
- [ ] T088 Optimize tag query evaluation for large datasets (consider memoization)
- [ ] T089 Run quickstart.md validation to verify all steps work

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational completion
  - US1 (Phase 3): Can start after Phase 2
  - US2 (Phase 4): Depends on Phase 2, integrates with US1 output
  - US3 (Phase 5): Depends on Phase 2, builds on US1 and US2
- **Enhancement Phases (6-8)**:
  - Phase 6 (Query Builder): Can start after US1 (Phase 3)
  - Phase 7 (Spatial): Requires spec 001 + US2 (Phase 4)
  - Phase 8 (Build): Extends US2 (Phase 4)
- **Polish (Phase 9)**: After desired user stories complete

### Critical Path (Must Be Sequential)

1. T001-T004 (Database setup)
2. T005-T014 (Core service functions)
3. T015-T026 (Collection creation UI)
4. T027-T037 (Public display)

### Parallel Opportunities

Within each phase, tasks marked [P] can run in parallel:
- Phase 2: T006-T007, T012-T013 can be parallel after T005
- Phase 3: T015-T016, T019-T020 can be parallel
- Phase 4: T027-T028, T040-T041 can be parallel
- Different developers can work on different phases if Phase 2 is complete

---

## Implementation Strategy

### MVP First (Following Quickstart)

1. Complete Phase 1 (T001-T004) - 10 min
2. Complete Phase 2 (T005-T014) - 20 min
3. Complete Phase 3 minimal (T015-T023) - 30 min
4. **STOP and TEST**: Verify collection CRUD works in dev mode
5. Complete Phase 4 minimal (T027-T037) - 30 min
6. **STOP and TEST**: Verify public collections appear in build

**Total MVP Time**: ~90 minutes (matches quickstart goal)

### Incremental Delivery

1. MVP (Phases 1-2 + minimal 3-4) → Basic collection functionality
2. Add full Phase 3 → Complete collection management UI
3. Add full Phase 4 → Complete public display
4. Add Phase 5 → Dual-mode consistency
5. Add Phase 6 → Advanced query builder
6. Add Phase 7 → Spatial integration (after spec 001)
7. Add Phase 8 → Production-ready build process

---

## Key Architectural Notes

**VitePress Structure** (NOT traditional frontend/backend):
- ✅ Services in: `docs/.vitepress/services/`
- ✅ Components in: `docs/.vitepress/components/`
- ✅ Primitives in: `docs/.vitepress/theme/components/`
- ✅ Direct function calls (no REST API)
- ✅ Build-time data processing (not runtime server)

**Path Aliases Available** (from spec 010):
- `@components` → `docs/.vitepress/components`
- `@primitives` → `docs/.vitepress/theme/components`
- `@services` → `docs/.vitepress/services`
- `@utils` → `docs/.vitepress/utils`
- `@composables` → `docs/.vitepress/composables`

**Integration Points**:
- Spec 010: Items table with tags in JSON data column
- Spec 001: Spatial canvas and collection_positions table (Phase 7)
- Admin Overlay pattern: Collection manager uses same pattern as item management

---

## Testing Strategy

### Unit Tests
- evaluateTagQuery() with nested AND/OR/NOT expressions
- validateTagQueryAST() with valid and invalid structures
- Edge cases: empty tags, malformed AST, null values
- Performance: <50ms for 2000 items

### Integration Tests
- Create collection → verify items match tag query
- Update tag query → verify membership recalculates
- Build process → verify only public collections generate pages
- Collection deletion → verify cascade to collection_positions

### E2E Tests
- Visual query builder: construct query, verify AST
- Saved search workflow: search → save → verify collection created
- Public/private toggle: create private, verify not in build, toggle public, verify appears

---

## Success Criteria Verification

Map tasks to spec 007 success criteria:

- **SC-001**: Create collection <5 min → Phase 3 (T015-T026)
- **SC-002**: Distinguish collections without quality assumptions → All phases (terminology)
- **SC-003**: Spatial explorer identical dev/prod → Phase 5 + Phase 7
- **SC-004**: Changes reflected immediately → Phase 3 (T018 live preview)
- **SC-005**: Private content inaccessible → Phase 4 (T034 404 handling, T036-T037 build filtering)

---

**Ready to begin with T001!** This follows the VitePress architecture established in spec 010. 🚀