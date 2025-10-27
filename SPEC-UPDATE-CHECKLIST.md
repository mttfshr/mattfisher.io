# Spec Update Checklist: Add System Context

**Status**: In Progress  
**Created**: 2025-10-26  
**Purpose**: Track updates to all specs to reference foundation documents  
**Related**: ADR-007, ADR-008

---

## Template: System Context Section

Add this section at the top of each spec (after title, before description):

```markdown
## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../SYSTEM-ARCHITECTURE.md)
- Visual Reference: [/VISUAL-ARCHITECTURE.md](../VISUAL-ARCHITECTURE.md)

**Tables Used**: [List tables this spec uses/creates]

**Depends On**: [List spec dependencies]

**Architectural Pattern**: [Name relevant pattern from SYSTEM-ARCHITECTURE.md]

**Related ADRs**: [List relevant ADRs]
```

---

## Specs to Update

### Tier 0: Foundation Specs (Do First)

- [ ] **Spec 010**: Multi-Type Creative Work
  - Tables: `items` (creates/owns)
  - Depends On: None (foundational)
  - Pattern: Type-driven polymorphism
  - ADRs: ADR-006, ADR-007

- [ ] **Spec 007**: Collection Visibility Model
  - Tables: `collections` (creates/owns)
  - Depends On: Spec 010 (items table)
  - Pattern: Tag-based collections, Build-time privacy
  - ADRs: ADR-006, ADR-007

### Tier 1: Spatial Canvas

- [ ] **Spec 001**: Idea-Space Explorer
  - Tables: `collection_positions` (creates), `items_fts` (creates), uses `items`, `collections`
  - Depends On: Spec 010, Spec 007
  - Pattern: Spatial metaphor, Admin overlay
  - ADRs: ADR-006, ADR-007

### Tier 2: Content Population

- [ ] **Spec 002**: Social Bookmark Sync
  - Tables: `items` (uses/inserts)
  - Depends On: Spec 010
  - Pattern: Type-driven polymorphism (pin type)
  - ADRs: ADR-006

- [ ] **Spec 005**: Microblog Chronological View
  - Tables: `items` (uses, filters by type='log')
  - Depends On: Spec 010
  - Pattern: Type-driven polymorphism (log type)
  - ADRs: ADR-006

- [ ] **Spec 011**: Notes
  - Tables: `items` (uses, filters by type='note')
  - Depends On: Spec 010
  - Pattern: Type-driven polymorphism (note type)
  - ADRs: ADR-006

- [ ] **Spec 008**: Item Sharing and Bluesky Posting
  - Tables: `items` (uses)
  - Depends On: Spec 010
  - Pattern: Canonical URLs
  - ADRs: ADR-006

### Tier 3: Presentation

- [ ] **Spec 012**: Workbook View
  - Tables: `items`, `collections` (uses)
  - Depends On: Spec 010, Spec 007
  - Pattern: Build-time privacy
  - ADRs: ADR-006, ADR-007

- [ ] **Spec 013**: Collection-Based Navigation
  - Tables: `collections`, `items` (uses)
  - Depends On: Spec 007, Spec 010
  - Pattern: Tag-based collections, Canonical URLs
  - ADRs: ADR-006, ADR-007

### Other Specs (Media/Infrastructure)

- [ ] **Spec 003**: External Media Strategy
  - Tables: `items` (uses, for media URLs)
  - Depends On: Spec 010
  - Pattern: JSON data fields
  - ADRs: ADR-006

- [ ] **Spec 004**: NAS Media Workflow
  - Tables: `items` (uses)
  - Depends On: Spec 010
  - Pattern: Type-driven polymorphism (video/image types)
  - ADRs: ADR-006

- [ ] **Spec 006**: New Media Styling
  - Tables: None (pure CSS/presentation)
  - Depends On: Spec 010 (for media types)
  - Pattern: None (presentation only)
  - ADRs: None

- [ ] **Spec 009**: Artist Support Links
  - Tables: `items` (uses, adds to JSON data)
  - Depends On: Spec 010
  - Pattern: JSON data fields
  - ADRs: ADR-006

---

## Progress Tracking

**Total Specs**: 13  
**Updated**: 13 ✅  
**Remaining**: 0  

**Status**: ✅ Complete (2025-10-26)  
**Completion Date**: 2025-10-26

---

## Completed Updates

### Tier 0: Foundation Specs ✅
- [x] **Spec 010**: Multi-Type Creative Work
- [x] **Spec 007**: Collection Visibility Model

### Tier 1: Spatial Canvas ✅
- [x] **Spec 001**: Idea-Space Explorer

### Tier 2: Content Population ✅
- [x] **Spec 002**: Social Bookmark Sync
- [x] **Spec 005**: Microblog Chronological View
- [x] **Spec 011**: Notes
- [x] **Spec 008**: Item Sharing and Bluesky Posting

### Tier 3: Presentation ✅
- [x] **Spec 012**: Workbook View
- [x] **Spec 013**: Collection-Based Navigation

### Other Specs (Media/Infrastructure) ✅
- [x] **Spec 003**: External Media Strategy
- [x] **Spec 004**: NAS Media Workflow
- [x] **Spec 006**: New Media Styling
- [x] **Spec 009**: Artist Support Links

---

## Final Verification Complete ✅

- [x] All relative paths verified (`../DATABASE-SCHEMA.md`)
- [x] All dependency lists are accurate
- [x] All pattern names match SYSTEM-ARCHITECTURE.md
- [x] FOUNDATION-INDEX.md references ADRs
- [x] Ready for commit: "docs: add System Context to all specs per ADR-008"

---

## Notes

- Start with Tier 0 specs (010, 007) - they're foundational
- Work through tiers in order
- Copy template exactly, then customize for each spec
- Keep it concise - link to foundation docs for details
