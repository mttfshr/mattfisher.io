---
description: "Task list for Idea-Space Explorer implementation"
---

# Tasks: Idea-Space Explorer

**Input**: Design documents from `/specs/001-idea-space-explorer/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create directory structure for idea-space explorer components in `docs/.vitepress/theme/components/admin/` and `docs/.vitepress/dev-tools/`
- [ ] T002 [P] Install canvas rendering dependencies: `npm install konva vue-konva --save`
- [ ] T003 [P] Configure Vitest for unit testing and Playwright for E2E testing in `package.json`
- [ ] T004 [P] Setup ESLint rules for Vue 3 Composition API in `.eslintrc.js`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T005 Create database schema migration script in `scripts/db-setup.sql` with tables: `collections`, `items`, `collection_positions`, `items_fts`, `videos`
- [ ] T006 [P] Implement database connection service in `docs/.vitepress/dev-tools/dbService.js` using better-sqlite3
- [ ] T007 [P] Create base Vue composable for database operations in `docs/.vitepress/theme/composables/useDatabase.js`
- [ ] T008 Run database setup script to initialize SQLite database with schema
- [ ] T009 [P] Seed database with 20-30 example items for testing in `scripts/db-seed.sql`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Spatial Idea Arrangement (Priority: P1) 🎯 MVP

**Goal**: Enable spatial arrangement of ideas on an infinite canvas with drag-and-drop positioning

**Independent Test**: Create a collection with 20+ ideas, drag them to different positions, pan/zoom, verify positions persist after page refresh

### Implementation for User Story 1

- [ ] T010 [P] [US1] Create `IdeaThumbnail.vue` component in `docs/.vitepress/theme/components/admin/` for rendering individual ideas as draggable thumbnails
- [ ] T011 [P] [US1] Create `CanvasControls.vue` component in `docs/.vitepress/theme/components/admin/` for pan/zoom UI controls
- [ ] T012 [US1] Implement `ideaSpaceService.js` in `docs/.vitepress/dev-tools/` with `positionItem()`, `getCollectionItems()`, `updateViewportState()`, `getViewportState()` functions (depends on T010, T011)
- [ ] T013 [US1] Create `IdeaSpaceCanvas.vue` main canvas component in `docs/.vitepress/theme/components/admin/` using Konva.js for infinite canvas rendering
- [ ] T014 [US1] Implement drag interaction logic in `IdeaSpaceCanvas.vue` with optimistic updates and debounced DB writes (300ms)
- [ ] T015 [US1] Implement pan/zoom interaction logic in `IdeaSpaceCanvas.vue` with mouse/trackpad gesture support
- [ ] T016 [US1] Add viewport culling logic to `ideaSpaceService.js` to only render visible items (viewport bounds + 20% margin)
- [ ] T017 [US1] Implement viewport state persistence with debounced saves (500ms) in `ideaSpaceService.js`
- [ ] T018 [US1] Add `bringToFront()` function to `ideaSpaceService.js` for z-index management when items overlap
- [ ] T019 [US1] Implement `autoLayoutItems()` function in `ideaSpaceService.js` with grid algorithm (200px spacing, 10 items per row)
- [ ] T020 [US1] Add error handling and retry logic (1s delay, one retry) for DB operations in `ideaSpaceService.js`
- [ ] T021 [US1] Enhance existing `docs/admin.md` page to mount `IdeaSpaceCanvas.vue` component in Create mode

**Checkpoint**: At this point, User Story 1 should be fully functional - users can spatially arrange ideas on an infinite canvas

---

## Phase 4: User Story 2 - Collection-Based Organization (Priority: P2)

**Goal**: Enable creation of collections with tag-based auto-population rules and public/private visibility control

**Independent Test**: Create a collection with tag rules (e.g., "must have #music AND #synthesis"), verify auto-population, toggle visibility, verify spatial canvas shows only collection items

### Implementation for User Story 2

- [ ] T022 [P] [US2] Create `CollectionManager.vue` component in `docs/.vitepress/theme/components/admin/` for collection CRUD UI (enhance existing if present)
- [ ] T023 [P] [US2] Create visual tag query builder component `TagQueryBuilder.vue` in `docs/.vitepress/theme/components/admin/` with AND/OR/NOT operators
- [ ] T024 [US2] Implement `collectionService.js` in `docs/.vitepress/dev-tools/` with `createCollection()`, `updateCollection()`, `deleteCollection()`, `getCollectionsByVisibility()` functions
- [ ] T025 [US2] Implement `validateTagQueryAST()` function in `collectionService.js` for tag query structure validation
- [ ] T026 [US2] Implement `getItemsByTagQuery()` function in `collectionService.js` to evaluate tag query AST against items
- [ ] T027 [US2] Implement `recalculateMembership()` function in `collectionService.js` to auto-populate collections based on tag rules
- [ ] T028 [US2] Add real-time preview in `TagQueryBuilder.vue` showing matching item count as query is built
- [ ] T029 [US2] Integrate collection selector into `IdeaSpaceCanvas.vue` to switch between collections
- [ ] T030 [US2] Update `IdeaSpaceCanvas.vue` to load collection-specific items and viewport state when switching collections
- [ ] T031 [US2] Implement visibility toggle UI in `CollectionManager.vue` (public/private radio buttons with confirmation)
- [ ] T032 [US2] Add cascade delete confirmation dialog in `CollectionManager.vue`: "Delete collection will remove positions but NOT items"

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - collections can be created with tag rules and viewed spatially

---

## Phase 5: User Story 3 - Creative Work Showcase (Priority: P3)

**Goal**: Display videos and creative work in Show mode with links to related ideas from public collections

**Independent Test**: Add a video with Vimeo ID, link it to 3-5 related ideas from public collections, mark as public, verify Show mode build includes video with related idea links

### Implementation for User Story 3

- [ ] T033 [P] [US3] Create `IdeaSpaceViewer.vue` read-only canvas component in `docs/.vitepress/theme/components/public/` for Show mode
- [ ] T034 [P] [US3] Create video management UI component `VideoManager.vue` in `docs/.vitepress/theme/components/admin/` for CRUD operations
- [ ] T035 [US3] Extend database schema with videos table operations in `dbService.js`
- [ ] T036 [US3] Create VitePress data loader in `docs/.vitepress/config.js` to query public collections at build time
- [ ] T037 [US3] Create VitePress data loader in `docs/.vitepress/config.js` to query public videos with related ideas at build time
- [ ] T038 [US3] Generate static collection pages in `docs/collections/[slug].md` using VitePress build-time page generation
- [ ] T039 [US3] Generate static idea detail pages in `docs/ideas/[id].md` using VitePress build-time page generation
- [ ] T040 [US3] Implement related ideas display in Show mode video pages with thumbnails and titles
- [ ] T041 [US3] Add Vimeo embed component for video playback in Show mode
- [ ] T042 [US3] Ensure privacy enforcement: verify Show mode data loaders only query `WHERE visibility = 'public'`

**Checkpoint**: All core user stories (1, 2, 3) should now be independently functional - Show mode displays public collections and videos with context

---

## Phase 6: User Story 4 - Search and Discovery (Priority: P4)

**Goal**: Full-text search across ideas by title, tags, and notes with <500ms response time

**Independent Test**: Create 50+ ideas with varied content, search for keywords, verify results appear within 500ms with highlighted matches

### Implementation for User Story 4

- [ ] T043 [P] [US4] Create `SearchBar.vue` component in `docs/.vitepress/theme/components/admin/` with debounced input (300ms)
- [ ] T044 [P] [US4] Create `SearchResults.vue` component in `docs/.vitepress/theme/components/admin/` for displaying search results
- [ ] T045 [US4] Implement `searchService.js` in `docs/.vitepress/dev-tools/` with full-text search using SQLite FTS5
- [ ] T046 [US4] Add search query to FTS5 index with BM25 ranking in `searchService.js`
- [ ] T047 [US4] Implement "pan to result" functionality in `IdeaSpaceCanvas.vue` when user clicks search result
- [ ] T048 [US4] Add search result highlighting in `SearchResults.vue` to show matching keywords
- [ ] T049 [US4] Add filter controls in `SearchBar.vue` to narrow search by collection or tag
- [ ] T050 [US4] Integrate search UI into canvas controls in `CanvasControls.vue`

**Checkpoint**: Search functionality complete - users can quickly find ideas across large collections

---

## Phase 7: User Story 5 - Data Ownership and Portability (Priority: P5)

**Goal**: Export complete workspace to human-readable JSON and re-import to restore exact state

**Independent Test**: Create 100+ ideas across multiple collections, export to JSON, clear database, re-import and verify all data restored exactly

### Implementation for User Story 5

- [ ] T051 [P] [US5] Create `ExportImport.vue` component in `docs/.vitepress/theme/components/admin/` with export and import buttons
- [ ] T052 [P] [US5] Implement `exportService.js` in `docs/.vitepress/dev-tools/` with `exportWorkspace()` and `exportCollection()` functions
- [ ] T053 [US5] Implement JSON serialization in `exportService.js` with schema version "1.0.0" and metadata (exported_at timestamp)
- [ ] T054 [US5] Add browser download trigger in `exportService.js` with filename pattern `mattfisher-export-YYYY-MM-DD.json`
- [ ] T055 [US5] Implement `validateImportFile()` function in `exportService.js` for dry-run validation with preview stats
- [ ] T056 [US5] Implement `importWorkspace()` function in `exportService.js` with transaction-based import (all-or-nothing)
- [ ] T057 [US5] Add import mode selection UI in `ExportImport.vue`: "Merge" vs "Replace" with confirmation dialog
- [ ] T058 [US5] Implement foreign key validation in import process to ensure referential integrity
- [ ] T059 [US5] Add error reporting UI in `ExportImport.vue` to display validation errors with field paths
- [ ] T060 [US5] Add progress indicators in `ExportImport.vue` for export (spinner with count) and import (stage-by-stage progress bar)
- [ ] T061 [US5] Implement FTS index rebuild after import in `importWorkspace()`

**Checkpoint**: All user stories should now be complete - workspace is fully portable with human-readable exports

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T062 [P] Add performance monitoring to measure canvas frame rate during interactions in `IdeaSpaceCanvas.vue`
- [ ] T063 [P] Optimize Konva.js layer caching for static items (non-dragged items cached, only drag layer re-renders)
- [ ] T064 [P] Add loading states and skeleton screens for canvas component while fetching data
- [ ] T065 [P] Implement toast notification system for success/error messages across all components
- [ ] T066 [P] Add keyboard shortcuts for common actions (Ctrl+S save, Ctrl+Z undo positioning, Space+drag pan)
- [ ] T067 Code cleanup: extract common utilities to `docs/.vitepress/dev-tools/utils.js`
- [ ] T068 Add comprehensive JSDoc comments to all service functions
- [ ] T069 [P] Create user documentation in `docs/guide/idea-space-explorer.md` with screenshots
- [ ] T070 [P] Update `docs/admin.md` with navigation to idea-space features
- [ ] T071 Performance test: verify 60fps rendering with 2000+ items (load test in Playwright)
- [ ] T072 Performance test: verify search latency <500ms for 2000 items (benchmark in Vitest)
- [ ] T073 Performance test: verify export completes in <10s for 2000 items (benchmark in Vitest)
- [ ] T074 Verify quickstart.md validates successfully (all sample queries work)
- [ ] T075 Security audit: verify Show mode build never exposes private data (test with grep for 'private' in build output)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-7)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3 → P4 → P5)
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Integrates with US1 canvas but independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Uses US2 collections for Show mode but independently testable
- **User Story 4 (P4)**: Can start after US1 complete (needs canvas integration) - Independently testable search
- **User Story 5 (P5)**: Can start after US1 and US2 complete (needs data to export) - Independently testable

### Within Each User Story

- Setup canvas infrastructure (components, services) before interactions
- Canvas rendering before drag/pan/zoom interactions
- Collection management before tag-based filtering
- Show mode data loaders before static page generation
- Validation before import operations

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, user stories can be worked on in parallel by different team members:
  - Developer A: US1 (Spatial Canvas)
  - Developer B: US2 (Collections)
  - Developer C: US3 (Show Mode)
- Within user stories, tasks marked [P] can run in parallel (different files, no conflicts)
- Polish tasks marked [P] can run in parallel

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (Spatial Canvas)
4. **STOP and VALIDATE**: Test canvas with 50+ items, verify 60fps, test drag/pan/zoom
5. Optionally deploy Create mode for personal use

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Can use spatial canvas privately (MVP!)
3. Add User Story 2 → Test independently → Can organize with collections
4. Add User Story 3 → Test independently → Can share via Show mode
5. Add User Story 4 → Test independently → Can search large collections
6. Add User Story 5 → Test independently → Can export/backup data
7. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (Canvas)
   - Developer B: User Story 2 (Collections)  
   - Developer C: User Story 3 (Show Mode)
3. Developer A then takes User Story 4 (Search)
4. Developer B then takes User Story 5 (Export)
5. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies, can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Constitution Principle II: Manual spatial arrangement throughout (no auto-clustering)
- Constitution Principle III: Public/private enforced at build time in Phase 5
- Constitution Principle I: Export/import in Phase 7 ensures data portability
- Performance targets: 60fps (2000 items), <500ms search, <10s export
- Testing: Canvas interactions (Playwright), service logic (Vitest), privacy enforcement (E2E)
