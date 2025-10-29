# Spec 001 Alignment Review

**Date**: 2025-10-26  
**Purpose**: Assess spec 001 and tasks against foundation documents and completed work  
**Reviewers**: System analysis based on DATABASE-SCHEMA.md, SYSTEM-ARCHITECTURE.md, IMPLEMENTATION-ROADMAP.md  
**Status**: ⚠️ MAJOR UPDATES REQUIRED

---

## Executive Summary

Spec 001 (Idea-Space Explorer) was created before the foundation documents were established. A comprehensive review reveals **significant misalignment** with the authoritative schema and completed work from specs 007 and 010.

### 🚨 Critical Findings

1. **Schema Conflicts**: Spec 001 defines its own tables that conflict with DATABASE-SCHEMA.md
2. **Duplicate Work**: Many tasks duplicate functionality already implemented in specs 007 & 010
3. **Outdated Dependencies**: Claims dependencies on non-existent structures
4. **Wrong Architecture**: Uses old patterns (dev-tools/, dbService.js) instead of VitePress architecture

### ✅ What's Already Done (Specs 007 & 010)

The following are **already implemented** and should NOT be reimplemented:

- ✅ Items table with all content types (spec 010)
- ✅ Collections table with tag queries (spec 007)
- ✅ Collection service with tag evaluation (spec 007)
- ✅ Collection management UI (spec 007)
- ✅ Tag query builder (spec 007)
- ✅ Public/private visibility filtering (spec 007)
- ✅ Data loaders for collections (spec 007)
- ✅ Collection pages with dynamic routes (spec 007)

### 🎯 What's Actually Needed for Spec 001

**True Scope**: Spatial canvas UI for positioning items within collections

**Core Components**:
1. `collection_positions` table (spatial X/Y coordinates) - **ALREADY EXISTS**
2. Infinite canvas component using Konva.js or similar
3. Drag-and-drop positioning with DB persistence
4. Pan/zoom controls
5. Integration with existing CollectionView component

**Estimated Effort**: 1-2 weeks (not 3 weeks as originally estimated)

---

## Detailed Alignment Issues

### Issue 1: Schema Conflicts with DATABASE-SCHEMA.md

**Problem**: Spec 001 tasks define database setup that conflicts with authoritative schema

**Spec 001 Task T005**:
```
Create database schema migration script in `scripts/db-setup.sql` 
with tables: collections, items, collection_positions, items_fts, videos
```

**DATABASE-SCHEMA.md** (Authoritative):
```sql
-- collections table: Already defined in spec 007
-- items table: Already defined in spec 010
-- collection_positions: Defined correctly (spec 001 owns this)
-- items_fts: Defined correctly (spec 001 owns this)
-- videos table: DOES NOT EXIST - videos are items with type='video'
```

**Resolution Required**:
- ❌ Remove `collections` table creation (owned by spec 007, already exists)
- ❌ Remove `items` table creation (owned by spec 010, already exists)
- ✅ Keep `collection_positions` table (spec 001 owns this)
- ✅ Keep `items_fts` table (spec 001 owns this)
- ❌ Remove `videos` table (doesn't exist in schema - use items.type='video')

### Issue 2: Wrong Architecture - Dev Tools Pattern

**Problem**: Spec 001 uses outdated `dev-tools/` directory pattern

**Spec 001 Tasks**:
- T006: "Implement database connection service in `docs/.vitepress/dev-tools/dbService.js`"
- T012: "Implement `ideaSpaceService.js` in `docs/.vitepress/dev-tools/`"
- T024: "Implement `collectionService.js` in `docs/.vitepress/dev-tools/`"

**Actual VitePress Architecture** (from specs 007 & 010):
```
docs/.vitepress/
├── services/           ← Correct location (NOT dev-tools/)
│   ├── collectionService.js  ← Already exists (spec 007)
│   └── items.js             ← Already exists (spec 010)
├── components/
│   ├── collections/         ← Already exists (spec 007)
│   ├── items/              ← Already exists (spec 010)
│   └── admin/              ← For spatial canvas (spec 001)
└── loaders/               ← Data loaders (already have items & collections)
```

**Resolution Required**:
- ❌ Remove all references to `dev-tools/` directory
- ✅ Use `services/` for service layer
- ✅ collectionService.js ALREADY EXISTS - don't recreate
- ✅ Create new `spatialService.js` for positioning logic only

### Issue 3: Duplicate Collection Management (T022-T032)

**Problem**: Phase 4 tasks duplicate work already completed in spec 007

**Spec 001 Phase 4**: User Story 2 - Collection-Based Organization
- T022: Create CollectionManager.vue ← **ALREADY EXISTS** (spec 007, T019)
- T023: Create TagQueryBuilder.vue ← **ALREADY EXISTS** (spec 007, T046)
- T024: Implement collectionService.js ← **ALREADY EXISTS** (spec 007, T005)
- T025: Implement validateTagQueryAST() ← **ALREADY EXISTS** (spec 007, T007)
- T026: Implement getItemsByTagQuery() ← **ALREADY EXISTS** (spec 007, T009)
- T027: Implement recalculateMembership() ← **ALREADY EXISTS** (spec 007, T014)
- T031: Implement visibility toggle UI ← **ALREADY EXISTS** (spec 007, T045)

**What Actually Remains**:
- T029: Integrate collection selector into IdeaSpaceCanvas.vue ✅ (NEW)
- T030: Update IdeaSpaceCanvas to load collection-specific items ✅ (NEW)

**Resolution Required**:
- ❌ Remove T022-T027, T031-T032 (duplicate work)
- ✅ Keep T029-T030 (spatial canvas integration)
- ✅ Update spec to acknowledge spec 007 provides collection management

### Issue 4: Show Mode Already Implemented (T033-T042)

**Problem**: Phase 5 (User Story 3) duplicates spec 007's public display

**Spec 001 Phase 5**: Creative Work Showcase
- T036-T037: Create VitePress data loaders ← **ALREADY EXISTS** (spec 007 has collections.data.js)
- T038: Generate static collection pages ← **ALREADY EXISTS** (spec 007, docs/collections/[slug].md)
- T042: Ensure privacy enforcement ← **ALREADY EXISTS** (spec 007, T034, T036-T037)

**What Actually Remains**:
- T033: Create IdeaSpaceViewer.vue ← Read-only spatial canvas for Show mode ✅
- T040: Display related ideas in Show mode ← Link items within collections ✅
- T041: Vimeo embed component ← May already exist in spec 010 VideoDetail.vue

**Resolution Required**:
- ❌ Remove T036-T038, T042 (duplicate of spec 007)
- ✅ Keep T033 (read-only spatial canvas for public collections)
- ✅ Keep T040 (related ideas display - new feature)
- ⚠️ Check if T041 already exists in spec 010

### Issue 5: Search Functionality (T043-T050)

**Problem**: FTS implementation partially defined, unclear ownership

**Spec 001 Phase 6**: Search and Discovery
- Creates `items_fts` table ✅ (correct - spec 001 owns this)
- Implements searchService.js ✅ (correct - new functionality)
- Integrates into canvas ✅ (correct - spatial context)

**Status**: ✅ Phase 6 is correctly scoped (no conflicts)

**Resolution Required**: None - this phase is good as-is

### Issue 6: Export/Import (T051-T061)

**Problem**: Export functionality needs coordination with spec 007

**Spec 001 Phase 7**: Data Ownership and Portability

**Considerations**:
- Export must include collection definitions (spec 007)
- Export must include collection positions (spec 001)
- Export must include items (spec 010)
- Import must handle all three

**Status**: ⚠️ Needs coordination but not duplicate work

**Resolution Required**:
- ✅ Keep Phase 7 tasks
- ✅ Update to reference existing collectionService and items service
- ✅ Add note about coordinating with specs 007 & 010 data structures

---

## Foundation Document Alignment

### DATABASE-SCHEMA.md Compliance

**Tables Spec 001 Can Create** (Owns):
- ✅ `collection_positions` - Spatial coordinates per item per collection
- ✅ `items_fts` - Full-text search index

**Tables Spec 001 Must NOT Create** (Already Exist):
- ❌ `items` - Owned by spec 010, already exists
- ❌ `collections` - Owned by spec 007, already exists

**Tables That Don't Exist**:
- ❌ `videos` - Not in schema, videos are `items` with `type='video'`

### SYSTEM-ARCHITECTURE.md Compliance

**Correct Architecture Patterns**:
- ✅ VitePress structure: `docs/.vitepress/services/`
- ✅ Data loaders: `docs/.vitepress/loaders/`
- ✅ Components: `docs/.vitepress/components/`
- ❌ NO `dev-tools/` directory
- ❌ NO `dbService.js` (use existing services)

**Dual Mode Compliance**:
- ✅ Create mode: Dev server with full access
- ✅ Show mode: Static build with public-only filtering
- ✅ Privacy: Enforced at build time via data loaders

### IMPLEMENTATION-ROADMAP.md Compliance

**Dependency Order** (from roadmap):
```
✅ 010 Multi-Type Creative Work (COMPLETE)
✅ 007 Collection Visibility (COMPLETE)
🚧 001 Idea-Space Explorer (BLOCKED - needs alignment)
```

**Estimated Timeline**:
- Roadmap estimate: 3 weeks for spec 001
- Revised estimate: 1-2 weeks (much work already done)

---

## Required Updates

### 1. Spec 001 spec.md

**Updates Needed**:
- [ ] Update "Depends On" section to acknowledge specs 007 & 010 are COMPLETE
- [ ] Remove duplicate table definitions from "Tables Created"
- [ ] Update "System Context" to reference completed work
- [ ] Add note that collection management UI already exists
- [ ] Clarify spec 001's TRUE scope: spatial canvas only

### 2. Spec 001 tasks.md

**Major Restructure Required**:

**Phase 1 (Setup)**:
- [ ] Remove T002 (Konva.js) until confirmed needed
- [ ] Keep T003-T004 (testing setup)

**Phase 2 (Foundational)**:
- [ ] REMOVE T005 (database setup) - tables already exist or incorrect
- [ ] REMOVE T006 (dbService.js) - use existing services
- [ ] REMOVE T007 (useDatabase composable) - use existing services
- [ ] ADD: Create migration for collection_positions table ONLY
- [ ] ADD: Create migration for items_fts table ONLY
- [ ] KEEP T008 (run migration) - updated for correct tables
- [ ] KEEP T009 (seed data) - may need updating

**Phase 3 (User Story 1)**:
- [ ] Keep all tasks (T010-T021) - this is the CORE NEW WORK
- [ ] Update T012 to create spatialService.js (not ideaSpaceService.js)
- [ ] Update T012 to use existing collectionService (not create new one)
- [ ] Update paths from dev-tools/ to services/

**Phase 4 (User Story 2)**:
- [ ] REMOVE T022-T028, T031-T032 (already done in spec 007)
- [ ] KEEP T029-T030 (canvas integration)
- [ ] Update remaining tasks to reference existing CollectionManager

**Phase 5 (User Story 3)**:
- [ ] KEEP T033 (IdeaSpaceViewer - read-only canvas)
- [ ] REMOVE T034-T035 (duplicate management UI)
- [ ] REMOVE T036-T038 (data loaders & page generation already exist)
- [ ] REMOVE T042 (privacy already enforced)
- [ ] KEEP T040-T041 (related ideas display)

**Phase 6 (User Story 4)**:
- [ ] Keep all tasks (T043-T050) - correctly scoped

**Phase 7 (User Story 5)**:
- [ ] Keep all tasks (T051-T061)
- [ ] Add notes about coordinating with existing services

**Phase 8 (Polish)**:
- [ ] Keep all tasks (T062-T075)

---

## Revised Scope for Spec 001

### What Spec 001 Actually Needs to Build

**Database** (1-2 hours):
1. Migration script for `collection_positions` table
2. Migration script for `items_fts` FTS5 virtual table
3. Run migrations

**Spatial Service** (2-3 hours):
1. `spatialService.js` with position CRUD operations
2. Integration with existing `collectionService.js`
3. Viewport state management

**Spatial Canvas Components** (1 week):
1. `IdeaSpaceCanvas.vue` - Infinite canvas with Konva.js
2. `IdeaThumbnail.vue` - Draggable item thumbnails
3. `CanvasControls.vue` - Pan/zoom UI
4. Drag-and-drop with optimistic updates
5. Viewport culling for performance
6. Integration with existing CollectionView

**Search Integration** (2-3 days):
1. `SearchBar.vue` component
2. `SearchResults.vue` component
3. `searchService.js` with FTS5 queries
4. Integration with spatial canvas

**Show Mode Integration** (2-3 days):
1. `IdeaSpaceViewer.vue` - Read-only canvas
2. Related ideas display
3. Privacy filtering (coordinate with spec 007)

**Export/Import** (3-4 days):
1. `ExportImport.vue` component
2. `exportService.js` with workspace serialization
3. Import validation and dry-run
4. Coordinate with specs 007 & 010 data structures

**Testing & Polish** (3-4 days):
1. Unit tests for spatialService
2. E2E tests for canvas interactions
3. Performance testing (60fps, <500ms search)
4. Documentation

**Total Revised Estimate**: 8-12 days (not 3 weeks)

---

## Action Items

### Immediate (Before Implementation)

1. [ ] Update spec 001 spec.md with corrected dependencies and scope
2. [ ] Rewrite spec 001 tasks.md to remove duplicate work
3. [ ] Create migration scripts for ONLY collection_positions and items_fts
4. [ ] Document integration points with specs 007 & 010
5. [ ] Update quickstart.md to reflect existing services

### Before Each Phase

1. [ ] Verify referenced services/components exist
2. [ ] Check DATABASE-SCHEMA.md for table ownership
3. [ ] Confirm no duplicate work with specs 007 & 010
4. [ ] Use correct VitePress architecture patterns

### During Implementation

1. [ ] Import from existing services (don't recreate)
2. [ ] Reference existing components where possible
3. [ ] Follow established patterns from specs 007 & 010
4. [ ] Test integration with existing collection features

---

## Success Criteria for Alignment

### Spec Updated ✅
- [ ] Dependencies section reflects completed specs 007 & 010
- [ ] Tables Created section lists only collection_positions & items_fts
- [ ] Scope clearly focused on spatial canvas
- [ ] Acknowledges existing collection management

### Tasks Updated ✅
- [ ] No duplicate database setup
- [ ] No duplicate collection management
- [ ] No duplicate service creation
- [ ] Correct VitePress architecture patterns
- [ ] Integration tasks reference existing work
- [ ] Realistic estimates (1-2 weeks total)

### Foundation Compliance ✅
- [ ] DATABASE-SCHEMA.md: Only creates owned tables
- [ ] SYSTEM-ARCHITECTURE.md: Correct directory structure
- [ ] IMPLEMENTATION-ROADMAP.md: Correct dependency order

---

## Appendix: Dependency Map

### What Spec 001 Depends On (Already Complete)

**From Spec 010** ✅:
- Items table with all content types
- Item preview/detail components
- Type registry system
- Admin overlay pattern

**From Spec 007** ✅:
- Collections table with tag queries
- collectionService.js with tag evaluation
- CollectionManager.vue component
- TagQueryBuilder.vue component
- Public/private visibility filtering
- Collection data loaders
- Dynamic collection routes

### What Spec 001 Provides (New Work)

**For Itself**:
- collection_positions table (spatial coordinates)
- items_fts table (full-text search)
- spatialService.js (position management)
- IdeaSpaceCanvas.vue (infinite canvas)
- IdeaSpaceViewer.vue (read-only Show mode)
- searchService.js (FTS5 queries)
- exportService.js (workspace portability)

**For Other Specs**:
- Full-text search capability (via items_fts)
- Export/import system (other specs can extend)
- Spatial positioning (if other specs want canvas views)

---

## Review Status

**Reviewed By**: System Analysis (DATABASE-SCHEMA.md, SYSTEM-ARCHITECTURE.md, IMPLEMENTATION-ROADMAP.md)  
**Date**: 2025-10-26  
**Status**: ⚠️ **MAJOR UPDATES REQUIRED BEFORE IMPLEMENTATION**

**Next Steps**:
1. Update spec 001 spec.md (1 hour)
2. Rewrite spec 001 tasks.md (2-3 hours)
3. Create aligned migration scripts (1 hour)
4. Review with foundation documents (30 min)
5. Begin implementation of TRUE scope (1-2 weeks)

**Estimated Alignment Work**: 4-5 hours  
**Estimated Implementation After Alignment**: 8-12 days
