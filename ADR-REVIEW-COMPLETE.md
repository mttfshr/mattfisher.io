# ADR Review and Updates Complete

**Date**: October 26, 2025  
**Status**: ✅ Complete

---

## Summary

Reviewed ADRs 001-006 against foundation architecture (ADR-007, ADR-008) and updated for consistency.

---

## Changes Made

### 1. Created ADR-009: Content Organization in Database Architecture ✅

**File**: `.specify/adrs/ADR-009-content-organization-database.md` (454 lines)

**Purpose**: Supersedes ADR-004 (folder-based organization)

**Key Changes**:
- Content organization moved from folders to database tables
- 8 content types in single `items` table (video, image, sound, interactive, post, note, pin, log)
- Type-driven polymorphism pattern
- Build-time views replace folder structure
- JSON metadata per type

**Why Needed**: ADR-004 described folder-based organization (`log/`, `notes/`, `pins/`, `workbook/`) which conflicts with SQLite database approach from ADR-006.

---

### 2. Updated ADR-004: Marked as Superseded ✅

**Changes**:
- Status changed to "Superseded by ADR-009"
- Added warning banner at top
- Original content preserved for historical reference

---

### 3. Updated ADR-005: Modernized Terminology ✅

**Changes**:
- Updated terminology: "Studio" → "Create mode", "Gallery" → "Show mode"
- Replaced folder references with database concepts
- Updated "Production dist/ contains" section to reference items and types
- Added reference to ADR-007 (foundation architecture)
- Added "Updated: October 26, 2025" date

**Key Changes**:
```diff
- Gallery (video showcase with related ideas)
- Workbook (portfolio of digital work)
+ Public items (filtered WHERE public = 1)
+ Collection views (tag-based groupings)
+ Portfolio views (video, image, sound, interactive types)

- Studio interface
+ Create mode features (spatial canvas, CRUD operations)
```

---

### 4. Added Cross-References to ADR-001, 002, 003 ✅

**ADR-001** (Single-User Architecture):
- Added: "Related ADRs: ADR-007 (Foundation Architecture)"

**ADR-002** (Static-Only Deployment):
- Added: "Related ADRs: ADR-006 (Storage), ADR-007 (Foundation)"

**ADR-003** (Local Dev Only):
- Added: "Related ADRs: ADR-007 (Foundation - Create/Show mode)"

---

## ADR Status Summary

| ADR | Title | Status | Notes |
|-----|-------|--------|-------|
| ADR-001 | Single-User Architecture | ✅ Accepted | Added cross-ref to ADR-007 |
| ADR-002 | Static-Only Deployment | ✅ Accepted | Added cross-refs to ADR-006, 007 |
| ADR-003 | Local Dev Only Private Features | ✅ Accepted | Added cross-ref to ADR-007 |
| ADR-004 | Content Folder Structure | ⚠️ Superseded | Superseded by ADR-009 |
| ADR-005 | Read-Only Production Dist | ✅ Accepted | Updated terminology |
| ADR-006 | Storage Architecture | ✅ Accepted | No changes needed |
| ADR-007 | Foundation Architecture | ✅ Accepted | Created previously |
| ADR-008 | Canonical Schema Location | ✅ Accepted | Created previously |
| ADR-009 | Content Organization Database | ✅ Accepted | **NEW** - Supersedes ADR-004 |

---

## Key Decisions Documented

### Content Organization Evolution

**ADR-004 (Superseded)**:
- Folder-based: `log/`, `notes/`, `pins/`, `workbook/`
- Markdown files with YAML frontmatter
- VitePress reads folders

**ADR-009 (Current)**:
- Database-based: `items` table with `type` field
- 8 types: video, image, sound, interactive, post, note, pin, log
- JSON metadata per type
- Build-time queries generate views

### Terminology Standardization

**Old Terms** (Pre-ADR-007):
- "Studio" for private features
- "Gallery" for public view
- "Workbook" for portfolio
- Inconsistent across docs

**New Terms** (Post-ADR-007):
- **Create mode**: Local development, full CRUD
- **Show mode**: Production, read-only static site
- Consistent across all ADRs and foundation docs

---

## What This Means for Implementation

### Database is Source of Truth

All content stored in SQLite `items` table:
```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY,
  type TEXT CHECK(type IN ('video', 'image', 'sound', 'interactive', 
                           'post', 'note', 'pin', 'log')),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  data TEXT NOT NULL,  -- JSON: type-specific metadata
  public BOOLEAN DEFAULT 0,
  created_at TEXT,
  updated_at TEXT
);
```

### No More Folders

Content doesn't live in:
- ❌ `docs/log/`
- ❌ `docs/notes/`
- ❌ `docs/pins/`
- ❌ `docs/workbook/`

Content lives in:
- ✅ `data/mattfisher.db`

### Build-Time Views

VitePress queries database to generate static pages:
```javascript
// Portfolio view
const videos = db.prepare(`
  SELECT * FROM items 
  WHERE type = 'video' AND public = 1
`).all();

// Microblog feed
const logs = db.prepare(`
  SELECT * FROM items 
  WHERE type = 'log' AND public = 1 
  ORDER BY created_at DESC
`).all();
```

---

## Migration Path (Future Work)

When ready to migrate existing content:

1. **Parse existing markdown files** (if any exist)
2. **Extract frontmatter and content**
3. **Insert into database** with appropriate type
4. **Verify all content migrated**
5. **Archive old markdown folders** (keep for backup)
6. **Update VitePress loaders** to query database

See ADR-009 for detailed migration examples.

---

## Files Modified

### Created
- `.specify/adrs/ADR-009-content-organization-database.md` (454 lines)
- `ADR-REVIEW-COMPLETE.md` (this file)

### Modified
- `.specify/adrs/ADR-004-content-folder-structure.md` (marked superseded)
- `.specify/adrs/ADR-005-read-only-production-dist.md` (terminology updated)
- `.specify/adrs/ADR-001-single-user-architecture.md` (cross-ref added)
- `.specify/adrs/ADR-002-static-only-deployment.md` (cross-refs added)
- `.specify/adrs/ADR-003-local-dev-only-private-features.md` (cross-ref added)

### Total New Content
~500 lines of documentation

---

## Consistency Check ✅

All ADRs now:
- ✅ Use consistent terminology (Create mode/Show mode)
- ✅ Reference foundation architecture (ADR-007)
- ✅ Align with database approach (ADR-006)
- ✅ Cross-reference related ADRs
- ✅ Support type-driven content organization

---

## Next Steps

### Immediate
1. ✅ ADRs reviewed and updated
2. ✅ Terminology standardized
3. ✅ Cross-references added

### Short Term
1. ⏭️ Review updated ADRs with team
2. ⏭️ Update specs with "System Context" sections (per SPEC-UPDATE-CHECKLIST.md)
3. ⏭️ Begin migration if existing markdown content exists

### Before Implementation
1. ⏭️ Confirm all ADRs accepted
2. ⏭️ Resolve any open questions
3. ⏭️ Begin Phase 0 setup (GETTING-STARTED.md)

---

## Key Insights

### ADR Evolution is Normal

ADRs document **decisions at a point in time**. As understanding evolves:
- Supersede old ADRs (like ADR-004 → ADR-009)
- Update terminology for consistency (ADR-005)
- Add cross-references as relationships become clear

This is healthy architectural documentation practice.

### Foundation Architecture Drives Consistency

ADR-007 established system-level patterns that cascade through all ADRs:
- Create mode vs Show mode terminology
- Database-first approach (ADR-006)
- Type-driven polymorphism
- Build-time processing

Having foundation docs as single source of truth makes all ADRs more consistent.

---

## Success Metrics

✅ **ADR-009 Created**: Database-first content organization (454 lines)  
✅ **ADR-004 Superseded**: Marked obsolete with clear notice  
✅ **ADR-005 Updated**: Modern terminology (Create/Show mode)  
✅ **Cross-References Added**: ADRs 001, 002, 003 link to foundation  
✅ **Consistency Achieved**: All ADRs align with foundation architecture  
✅ **Documentation Complete**: ~500 new lines of architectural docs

---

**Status**: ✅ Complete - All ADRs reviewed and updated for foundation architecture
