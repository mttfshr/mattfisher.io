# Spec 007: Incomplete Phases

**Date:** 2025-10-28
**Phases Complete:** 1-6 ✅
**Phases Remaining:** 7-9

---

## Summary

Spec 007 (Collection Visibility Model) has Phases 1-6 complete, which covers:
- ✅ Database setup
- ✅ Core service layer (tag query engine)
- ✅ Collection creation/management UI
- ✅ Public collection display
- ✅ Dev/prod parity
- ✅ Visual query builder

**Remaining phases are nice-to-have enhancements:**

---

## Phase 7: Spatial Integration ⚠️ **ALREADY DONE**

**Status**: ✅ **Complete via Spec 001**

These tasks were **already implemented** in Spec 001 (Idea-Space Explorer):

- ✅ T057-T061: `spatialService.js` exists in `docs/.vitepress/services/spatialService.js`
- ✅ T062-T067: Spatial canvas integrated with collections in `IdeaSpaceCanvas.vue`

**Action Needed**: Update `tasks.md` to mark Phase 7 as complete

**Files Already Created:**
- `docs/.vitepress/services/spatialService.js`
- `docs/.vitepress/components/spatial/IdeaSpaceCanvas.vue`
- `docs/.vitepress/components/spatial/IdeaThumbnail.vue`
- Migration: `scripts/migrations/001-collection-positions.sql`

---

## Phase 8: Build Process Integration 🚧 **NOT STARTED**

**Purpose**: Generate static pages for public collections at build time

**Why needed**: Currently collections are only viewable in dev mode. Build process should generate static HTML for each public collection.

**Tasks (T068-T077):**

### What's Missing:

**Static Page Generation:**
- [ ] T068: Generate collection pages at build time
- [ ] T069: Create HTML files at `docs/.vitepress/dist/collections/[slug].html`
- [ ] T070-T071: Include metadata and items in page data
- [ ] T073: Empty state for collections with no items
- [ ] T076-T077: Sitemap and canonical URLs

**Build-Time Validation:**
- [ ] T072: Error handling for invalid tag query ASTs
- [ ] T074: Validate all public collections before build
- [ ] T075: Build report with warnings/errors

**Priority**: **P2** (Medium) - Needed for public production site

**Implementation Approach:**
1. Add `buildEnd` hook in `.vitepress/config.mts`
2. Query `collections` table for public collections
3. For each collection:
   - Evaluate tag query to get items
   - Generate static page
   - Add to sitemap
4. Handle errors gracefully (skip bad collections, log warnings)

**Files to Create/Modify:**
- `docs/.vitepress/config.mts` - Add buildEnd hook
- `docs/.vitepress/theme/buildCollections.js` - Page generation logic
- `docs/collections/[slug].md` - Dynamic route template (if using VitePress routing)

**Estimated Effort**: 4-6 hours

---

## Phase 9: Polish & Cross-Cutting Concerns 🚧 **NOT STARTED**

**Purpose**: Documentation, optimization, final touches

**Tasks (T078-T089):**

### Documentation (P3 - Low Priority):
- [ ] T078: JSDoc comments for collectionService.js
- [ ] T079: JSDoc comments for spatialService.js
- [ ] T080: User documentation in `docs/user-guide/collections.md`

### Features (P3 - Nice to Have):
- [ ] T082-T083: Export/import collections (**Moved to Spec 014**)
- [ ] T084: Sort order handling in getItemsByTagQuery()
- [ ] T085: Collection deletion with confirmation
- [ ] T086: Collection duplication
- [ ] T087: Keyboard shortcuts for collection operations

### Performance (P2 - Medium):
- [ ] T081: Performance logging for tag query evaluation
- [ ] T088: Optimize tag query evaluation for large datasets
- [ ] T089: Validate quickstart.md steps

**Priority**: **P3** (Low) - Can wait for full MVP

**Estimated Effort**: 8-10 hours for all tasks

---

## Recommendation

**Option 1: Complete Phase 8 (Build Process)**
- **Why**: Needed for public production site
- **Effort**: 4-6 hours
- **Value**: Collections visible on built site

**Option 2: Skip to Other Specs**
- **Why**: Phase 8 not needed until public launch
- **Value**: Make progress on other features
- **Come back**: When ready to deploy public site

**Option 3: Cherry-pick Phase 9 Tasks**
- Documentation (T078-T080) if needed
- Collection deletion (T085) if managing many collections
- Skip the rest for now

---

## Current Status

**Spec 007 Functionality**:
- ✅ Collections work in dev mode
- ✅ Tag queries evaluate correctly
- ✅ Visual query builder works
- ✅ Spatial canvas integrated
- ❌ No static pages for public collections (Phase 8)
- ❌ No user documentation (Phase 9)

**Production Ready?**
- **Dev mode**: YES ✅ (fully functional)
- **Public site**: NO ❌ (needs Phase 8)

---

## Next Steps

**Immediate Actions:**
1. Update `tasks.md` - Mark Phase 7 as complete (done via Spec 001)
2. Decide: Implement Phase 8 now or defer?
3. If deferring: Move to another spec

**If Implementing Phase 8:**
1. Start with T068: Add buildEnd hook
2. Implement T069-T071: Page generation
3. Test with public collections
4. Add validation (T072-T075)
5. Update sitemap (T076-T077)

---

**Decision Point**: What should we work on next?

A. **Spec 007 Phase 8** (Build Process) - 4-6 hours
B. **Spec 014** (Export/Import) - Create tasks.md and start
C. **Other Spec** (Which one?)
D. **Test Everything** - Thorough testing of what we've built
