# Spec 001 Alignment Checklist

**Purpose**: Track progress on aligning spec 001 with foundation documents  
**Started**: 2025-10-26  
**Target Completion**: Before spec 001 implementation begins

---

## Phase 1: Documentation Updates

### Update spec.md
- [ ] **Lines 14-16**: Update foundation document references to note specs 007 & 010 are complete
- [ ] **Lines 18-20**: Correct "Tables Created" to list ONLY collection_positions and items_fts
- [ ] **Lines 22-24**: Update "Depends On" to show specs 007 & 010 as COMPLETE (not just dependencies)
- [ ] **User Scenarios section**: Add notes that collection management already exists
- [ ] **Success Criteria**: Clarify focus on spatial canvas, not collection management
- [ ] Add "Integration Notes" section listing what's already built in specs 007 & 010

### Update tasks.md

**Phase 1 (Setup)**:
- [ ] Remove or update T002 based on canvas library decision
- [ ] Verify T003-T004 are still relevant

**Phase 2 (Foundational) - MAJOR CHANGES**:
- [ ] DELETE T005 entirely (wrong tables)
- [ ] DELETE T006 entirely (dbService.js doesn't exist)
- [ ] DELETE T007 entirely (wrong composable pattern)
- [ ] ADD NEW T005: Create migration for collection_positions table ONLY
- [ ] ADD NEW T006: Create migration for items_fts table ONLY  
- [ ] UPDATE T008: Run only the NEW migrations
- [ ] REVIEW T009: Update seed data to work with existing tables

**Phase 3 (User Story 1) - PATH UPDATES**:
- [ ] T012: Change from ideaSpaceService.js to spatialService.js
- [ ] T012: Remove getCollectionItems() (use existing collectionService)
- [ ] T012: Change path from dev-tools/ to services/
- [ ] Review T010-T021 for other path corrections

**Phase 4 (User Story 2) - REMOVE DUPLICATES**:
- [ ] DELETE T022 (CollectionManager exists)
- [ ] DELETE T023 (TagQueryBuilder exists)
- [ ] DELETE T024 (collectionService exists)
- [ ] DELETE T025 (validateTagQueryAST exists)
- [ ] DELETE T026 (getItemsByTagQuery exists)
- [ ] DELETE T027 (recalculateMembership exists)
- [ ] DELETE T031 (visibility toggle exists)
- [ ] DELETE T032 (cascade delete handled)
- [ ] KEEP T029-T030 (canvas integration - NEW work)
- [ ] UPDATE T029-T030 to reference existing CollectionManager

**Phase 5 (User Story 3) - REMOVE DUPLICATES**:
- [ ] KEEP T033 (IdeaSpaceViewer - NEW read-only canvas)
- [ ] DELETE T034-T035 (VideoManager - check if exists in spec 010)
- [ ] DELETE T036-T037 (data loaders exist)
- [ ] DELETE T038-T039 (page generation exists)
- [ ] KEEP T040 (related ideas display - NEW feature)
- [ ] CHECK T041 (Vimeo embed - may exist in spec 010)
- [ ] DELETE T042 (privacy enforcement exists)

**Phase 6 (User Story 4) - NO CHANGES**:
- [ ] Review T043-T050 - should be fine as-is

**Phase 7 (User Story 5) - ADD NOTES**:
- [ ] Add note to T052-T061 about coordinating with existing services
- [ ] Update JSON schema references to match DATABASE-SCHEMA.md

**Phase 8 (Polish) - NO CHANGES**:
- [ ] Review T062-T075 - should be fine as-is

### Update plan.md (if exists)
- [ ] Check if plan.md exists
- [ ] If yes, update to reflect alignment changes
- [ ] If no, skip this task

### Update quickstart.md (if exists)
- [ ] Check if quickstart.md exists
- [ ] If yes, update examples to use existing services
- [ ] If no, skip this task

---

## Phase 2: Migration Scripts

### Create New Migrations
- [ ] Create `scripts/migrations/001-collection-positions.sql`
  ```sql
  -- Only collection_positions table
  -- Copy from DATABASE-SCHEMA.md lines 270-287
  ```
- [ ] Create `scripts/migrations/001-items-fts.sql`
  ```sql
  -- Only items_fts virtual table
  -- Copy from DATABASE-SCHEMA.md lines 289-310
  ```
- [ ] Verify no conflicts with existing migrations from specs 007 & 010

### Remove Old Migration References
- [ ] Delete any references to old `scripts/db-setup.sql`
- [ ] Remove any references to creating items or collections tables

---

## Phase 3: Service Layer Review

### Check What Exists
- [ ] Verify `docs/.vitepress/services/collectionService.js` exists (spec 007)
- [ ] Verify `docs/.vitepress/services/items.js` exists (spec 010)
- [ ] List all functions available in collectionService
- [ ] List all functions available in items service

### Plan New spatialService.js
- [ ] Design API for position CRUD (savePosition, getPositions, etc.)
- [ ] Plan integration with existing collectionService
- [ ] Document how it will use collection_positions table

---

## Phase 4: Component Review

### Check What Exists
- [ ] Verify `docs/.vitepress/components/collections/CollectionManager.vue` exists
- [ ] Verify `docs/.vitepress/components/collections/TagQueryBuilder.vue` exists
- [ ] Verify `docs/.vitepress/components/collections/CollectionView.vue` exists
- [ ] Check if VideoDetail.vue has Vimeo embed capability
- [ ] List all available item preview/detail components

### Plan New Components
- [ ] IdeaSpaceCanvas.vue - Main infinite canvas
- [ ] IdeaThumbnail.vue - Draggable thumbnails
- [ ] CanvasControls.vue - Pan/zoom UI
- [ ] IdeaSpaceViewer.vue - Read-only Show mode canvas
- [ ] SearchBar.vue - Search interface
- [ ] SearchResults.vue - Results display
- [ ] ExportImport.vue - Data portability UI

---

## Phase 5: Testing Strategy

### Unit Tests
- [ ] Plan tests for spatialService.js
- [ ] Plan tests for searchService.js
- [ ] Plan tests for exportService.js

### Integration Tests
- [ ] Plan tests for canvas + existing collectionService
- [ ] Plan tests for search + items_fts
- [ ] Plan tests for export with specs 007 & 010 data

### E2E Tests
- [ ] Plan Playwright tests for canvas interactions
- [ ] Plan tests for Create mode vs Show mode
- [ ] Plan tests for privacy filtering

---

## Phase 6: Documentation

### Update Existing Docs
- [ ] Update README if it references spec 001
- [ ] Update any integration docs
- [ ] Update architecture diagrams

### Create New Docs
- [ ] Write integration guide for spatial canvas
- [ ] Document spatialService.js API
- [ ] Create user guide for Create mode canvas
- [ ] Document Show mode spatial viewer

---

## Phase 7: Verification

### Foundation Document Compliance
- [ ] **DATABASE-SCHEMA.md**: Verify only creating owned tables
- [ ] **SYSTEM-ARCHITECTURE.md**: Verify correct directory structure
- [ ] **IMPLEMENTATION-ROADMAP.md**: Verify dependency order

### Spec Alignment
- [ ] No duplicate work with spec 007 (collections)
- [ ] No duplicate work with spec 010 (items)
- [ ] All references to existing work are accurate
- [ ] All new work is clearly identified

### Estimate Validation
- [ ] Original estimate: 3 weeks
- [ ] Revised estimate: 1-2 weeks
- [ ] Justification documented

---

## Success Criteria

### ✅ Alignment Complete When:
- [ ] All spec.md updates complete
- [ ] All tasks.md updates complete
- [ ] Migration scripts created for correct tables only
- [ ] No references to non-existent services/components
- [ ] Clear distinction between existing and new work
- [ ] Foundation document compliance verified
- [ ] Realistic implementation timeline

### 📊 Metrics:
- Tasks removed (duplicates): ~30-40 tasks
- Tasks kept (new work): ~45-50 tasks
- Time to align: ~4-5 hours
- Time to implement after: 8-12 days

---

## Notes

### Key Principles
1. **Don't recreate what exists** - Specs 007 & 010 provide foundation
2. **Use VitePress patterns** - No dev-tools/, use services/ and components/
3. **Follow DATABASE-SCHEMA.md** - Single source of truth for tables
4. **Integration over duplication** - Connect to existing work, don't rebuild

### Questions to Answer
- [ ] Which canvas library to use? (Konva.js, Fabric.js, custom Canvas API)
- [ ] Does VideoDetail.vue already have Vimeo embed?
- [ ] Are there any other components from spec 010 we can reuse?
- [ ] Should search be its own spec or part of 001?

### Risks
- **Over-scoping**: Trying to rebuild what exists
- **Under-integrating**: Not leveraging existing services enough
- **Architecture drift**: Using old patterns instead of VitePress patterns

---

## Status

**Current Phase**: Phase 1 - Documentation Updates  
**Progress**: 0% (just started)  
**Blockers**: None  
**Next Action**: Update spec.md foundation document references

**Target**: Complete alignment before beginning any implementation work on spec 001
