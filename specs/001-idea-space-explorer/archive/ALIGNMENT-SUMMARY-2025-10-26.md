# Spec 001 Alignment Summary

**Date**: 2025-10-26  
**Status**: ⚠️ ALIGNMENT REQUIRED BEFORE IMPLEMENTATION

---

## TL;DR

Spec 001 was written before foundation documents existed. It needs major updates to:
1. Stop duplicating work from specs 007 & 010
2. Use correct VitePress architecture 
3. Follow DATABASE-SCHEMA.md
4. Reduce scope from 3 weeks to 1-2 weeks

---

## What's Already Done ✅

**From Spec 010** (Multi-Type Creative Work):
- Items table with all content types
- Item preview/detail components  
- Type registry system
- Admin overlay pattern

**From Spec 007** (Collection Visibility):
- Collections table with tag queries
- collectionService.js with tag evaluation
- CollectionManager.vue UI
- TagQueryBuilder.vue component
- Public/private filtering
- Collection data loaders
- Dynamic collection routes

---

## What Spec 001 Actually Needs to Build 🎯

### Core Scope: Spatial Canvas Only

**Database** (ONLY these tables):
- ✅ collection_positions (X/Y coordinates)
- ✅ items_fts (full-text search)

**Services**:
- ✅ spatialService.js (NEW - position management)
- ❌ collectionService.js (EXISTS - don't recreate)
- ❌ dbService.js (WRONG PATTERN - don't create)

**Components**:
- ✅ IdeaSpaceCanvas.vue (NEW - infinite canvas)
- ✅ IdeaThumbnail.vue (NEW - draggable items)
- ✅ CanvasControls.vue (NEW - pan/zoom UI)
- ✅ IdeaSpaceViewer.vue (NEW - read-only Show mode)
- ✅ SearchBar.vue (NEW - search interface)
- ✅ SearchResults.vue (NEW - search results)
- ✅ ExportImport.vue (NEW - data portability)
- ❌ CollectionManager.vue (EXISTS - don't recreate)
- ❌ TagQueryBuilder.vue (EXISTS - don't recreate)

---

## Critical Issues Found 🚨

### Issue 1: Wrong Tables (T005)
**Problem**: Tries to create items, collections, videos tables  
**Fix**: Only create collection_positions and items_fts

### Issue 2: Wrong Directory (T006, T012, T024)
**Problem**: Uses `dev-tools/` directory  
**Fix**: Use `services/` directory (VitePress pattern)

### Issue 3: Duplicate Services (T024-T027)
**Problem**: Recreates collectionService.js  
**Fix**: Import and use existing service from spec 007

### Issue 4: Duplicate UI (T022-T023)
**Problem**: Recreates CollectionManager and TagQueryBuilder  
**Fix**: Use existing components from spec 007

### Issue 5: Duplicate Data Loaders (T036-T038)
**Problem**: Recreates collection data loaders  
**Fix**: Use existing loaders from spec 007

---

## Documents Created 📄

1. **ALIGNMENT-REVIEW-2025-10-26.md** (this file's sibling)
   - Detailed analysis of all issues
   - Line-by-line comparison with foundation docs
   - Recommendations for every task

2. **ALIGNMENT-CHECKLIST-2025-10-26.md** (tracking doc)
   - Checkbox list for alignment work
   - Phase-by-phase updates needed
   - Success criteria

3. **This Summary** (quick reference)
   - Executive summary
   - Key issues
   - Action items

---

## Action Plan 🎯

### Step 1: Update Documentation (4-5 hours)
- [ ] Update spec.md (1 hour)
- [ ] Rewrite tasks.md (2-3 hours)  
- [ ] Create new migration scripts (1 hour)
- [ ] Review alignment checklist (30 min)

### Step 2: Verify Foundation Compliance (30 min)
- [ ] Check DATABASE-SCHEMA.md compliance
- [ ] Check SYSTEM-ARCHITECTURE.md compliance
- [ ] Check IMPLEMENTATION-ROADMAP.md compliance

### Step 3: Begin Implementation (1-2 weeks)
- [ ] Phase 1: Setup (1 day)
- [ ] Phase 2: Foundational (2-3 days)
- [ ] Phase 3: Spatial Canvas (1 week)
- [ ] Phase 4-8: Additional features (3-5 days)

**Total Timeline**: 
- Alignment: 4-5 hours
- Implementation: 8-12 days

---

## Key Takeaways 💡

### DO ✅
- Create collection_positions and items_fts tables
- Build spatial canvas with Konva.js
- Integrate with EXISTING collectionService
- Use services/ directory structure
- Import existing components
- Coordinate export with specs 007 & 010

### DON'T ❌
- Recreate items or collections tables
- Build new collectionService
- Create dev-tools/ directory
- Build new CollectionManager UI
- Recreate TagQueryBuilder
- Build new data loaders

### VALIDATE ✓
- All table names match DATABASE-SCHEMA.md
- All paths use VitePress architecture
- All services imported from existing specs
- No duplicate functionality

---

## Estimated Impact 📊

### Original Spec 001:
- **Scope**: Build entire system from scratch
- **Estimate**: 3 weeks (15 days)
- **Tasks**: ~75 tasks

### Revised Spec 001:
- **Scope**: Spatial canvas only
- **Estimate**: 1-2 weeks (8-12 days)
- **Tasks**: ~45-50 tasks (30 removed)

### Time Saved:
- ~40% reduction in implementation time
- No duplicate work
- Better integration with existing features
- Cleaner architecture

---

## Questions Resolved ❓

**Q: Do we need to build collection management?**  
A: No - spec 007 already provides this ✅

**Q: Do we need to create items table?**  
A: No - spec 010 already provides this ✅

**Q: Where do services go?**  
A: `docs/.vitepress/services/` (not dev-tools/) ✅

**Q: Can we use existing components?**  
A: Yes - import from specs 007 & 010 ✅

**Q: What does spec 001 actually build?**  
A: Spatial canvas for positioning items ✅

---

## Next Steps 🚀

1. **Review these documents**:
   - ALIGNMENT-REVIEW-2025-10-26.md (detailed)
   - ALIGNMENT-CHECKLIST-2025-10-26.md (tracking)
   - This summary (quick reference)

2. **Start alignment work**:
   - Begin with spec.md updates
   - Then rewrite tasks.md
   - Create migration scripts
   - Verify compliance

3. **Before implementing**:
   - Complete all checklist items
   - Verify foundation compliance
   - Confirm no duplicate work

4. **During implementation**:
   - Reference existing services
   - Import existing components  
   - Follow VitePress patterns
   - Test integration continuously

---

## Status Board

| Component | Status | Notes |
|-----------|--------|-------|
| spec.md | ⚠️ Needs Update | Foundation refs outdated |
| tasks.md | ⚠️ Needs Rewrite | ~30 tasks to remove |
| Migrations | ⚠️ Needs Creation | Only 2 tables |
| spatialService | 🆕 To Build | New service layer |
| IdeaSpaceCanvas | 🆕 To Build | Core component |
| Integration | 🔗 To Plan | With specs 007 & 010 |

**Overall**: Ready for alignment work, then implementation

---

## Contact & Questions

If you have questions about this alignment:
1. Read ALIGNMENT-REVIEW-2025-10-26.md for details
2. Check ALIGNMENT-CHECKLIST-2025-10-26.md for specific tasks
3. Reference this summary for quick answers

**Remember**: The goal is integration, not duplication. Spec 001 adds spatial capabilities to existing collection management, not rebuilds it.
