# System Foundation Documents - Quick Start

**Purpose**: Entry point for understanding the mattfisher.io system architecture  
**Audience**: Developers implementing features  
**Created**: 2025-10-26

---

## What's Missing Was Discovered

You correctly identified that we were **treating specs as independent features** without understanding how they fit together as a unified system. This caused:

❌ Conflicting schema definitions (specs 001 and 010 both defining items table)  
❌ Unclear implementation order (which spec is foundational?)  
❌ No single source of truth for the database schema  
❌ Missing holistic view of how features interact

## What We Created

Three **foundational documents** that must exist before any spec implementation:

### 1. [SYSTEM-ARCHITECTURE.md](./SYSTEM-ARCHITECTURE.md)
**Purpose**: Holistic analysis of all 13 specs as an integrated system

**Key Insights**:
- **Spec 010 is THE foundation** - defines the items table with all 8 content types
- **Spec 007 is co-foundational** - defines collections and tag-based organization
- **Spec 001 adds spatial layer** - positions items on canvas, depends on 010+007
- All other specs extend or present the core data model

**What It Contains**:
- Dependency graph showing implementation order
- Conflict resolution (which spec owns which table)
- Architectural patterns (type-driven polymorphism, saved searches, build-time privacy)
- Cross-cutting concerns (public/private enforcement, tag system, performance targets)
- Complete implementation roadmap with phases

**Read This First** ← Start here for the big picture

---

### 2. [DATABASE-SCHEMA.md](./DATABASE-SCHEMA.md)
**Purpose**: Single source of truth for database schema

**Key Tables**:
- **items** (8 types: video, image, sound, interactive, post, note, pin, log)
- **collections** (tag-based groupings with public/private visibility)
- **collection_positions** (spatial coordinates for canvas)
- **items_fts** (full-text search index)

**What It Contains**:
- Complete SQL schema with CREATE statements
- JSON data structure for each content type
- Common query patterns with examples
- Migration order (dependencies between tables)
- Export/import format specification
- Performance optimization guidelines
- Security & privacy enforcement patterns

**Reference This** ← When writing database code

---

### 3. [IMPLEMENTATION-ROADMAP.md](./IMPLEMENTATION-ROADMAP.md)
**Purpose**: Concrete week-by-week implementation plan

**Timeline**: 12-16 weeks to working system (MVP at 4-5 weeks)

**Phases**:
- **Phase 0**: System setup (week 1) - database, migrations, dev environment
- **Phase 1**: Foundation (weeks 2-5) - Specs 010, 007, 001
- **Phase 2**: Content population (weeks 6-11) - Specs 002, 005, 011, 008
- **Phase 3**: Presentation views (weeks 12-13) - Specs 012, 013
- **Phase 4**: Polish (weeks 14-16) - Optional enhancements

**What It Contains**:
- Task breakdown with T-numbers
- Checkpoints after each milestone
- Risk management (high-risk areas and mitigations)
- Success metrics (MVP and full system)
- Weekly cadence for team collaboration

**Follow This** ← For day-to-day implementation

---

## Critical Implementation Order

```
MUST IMPLEMENT FIRST:
010 (Multi-Type Creative Work) → Defines items table
  ↓
007 (Collection Visibility) → Defines collections table
  ↓
001 (Idea-Space Explorer) → Adds spatial canvas

THEN IMPLEMENT (parallel):
002 (Bookmark Sync)
005 (Microblog)
011 (Notes)
008 (Item Sharing)

FINALLY:
012 (Workbook View)
013 (Collection Navigation)
```

**Why This Order?**
- 010 creates the foundation (items table with all content types)
- 007 enables organization (collections and tag queries)
- 001 adds spatial UI layer (canvas positioning)
- All other specs extend or present this foundation

---

## Key Architectural Decisions

### 1. Single Items Table (Not Separate Tables)

**Decision**: One `items` table with `type` enum, not separate tables per content type.

**Rationale**:
- Single source of truth for all content
- Collections can contain mixed types
- Easy to query across types
- Type-specific metadata in flexible JSON column

### 2. Tag-Based Collections (Not Manual)

**Decision**: Collections auto-populate based on boolean tag queries (AND/OR/NOT).

**Rationale**:
- Scales to thousands of items
- Items can belong to multiple collections
- Supports complex filtering logic
- Saved search workflow (user-friendly)

### 3. Build-Time Privacy (Not Runtime)

**Decision**: VitePress data loaders filter `WHERE public = 1` at build time.

**Rationale**:
- Zero risk of accidental exposure (private data not in build)
- No runtime authorization logic needed
- Static site remains static
- Explicit visibility control (constitutional requirement)

### 4. JSON for Type-Specific Data (Not Separate Columns)

**Decision**: Store type-specific metadata in JSON `data` column.

**Rationale**:
- Schema remains simple (4 core tables)
- New types can be added without migrations
- Flexible per-type fields
- Export/import is straightforward

### 5. Canvas Library (Konva.js)

**Decision**: Use Konva.js for spatial canvas rendering.

**Rationale**:
- Proven 60fps performance with 2000+ items
- Built-in virtualization and layer caching
- Event handling and transform matrices
- Smaller than alternatives (86KB)

---

## How to Use These Documents

### For New Developers

1. **Read** SYSTEM-ARCHITECTURE.md (big picture)
2. **Reference** DATABASE-SCHEMA.md (when writing queries)
3. **Follow** IMPLEMENTATION-ROADMAP.md (task checklist)

### For Feature Implementation

**Before starting any spec**:
1. Check SYSTEM-ARCHITECTURE.md for dependencies
2. Verify schema in DATABASE-SCHEMA.md
3. Follow task order in IMPLEMENTATION-ROADMAP.md
4. Update documents if architecture changes

### For Code Reviews

**Verify**:
- Does this follow the canonical schema? (DATABASE-SCHEMA.md)
- Does this respect the dependency order? (SYSTEM-ARCHITECTURE.md)
- Is privacy enforcement correct? (All three docs)
- Are type-specific fields in JSON? (DATABASE-SCHEMA.md)

---

## What Changed from Original Spec 001 Tasks?

**Original Assumption**: Spec 001 was foundational and could be implemented first.

**Corrected Understanding**:
- Spec 001 **depends on** Spec 010 (items table) and Spec 007 (collections table)
- Spec 001 **adds** spatial canvas layer on top of foundation
- Spec 001 tasks should be updated to reference existing tables, not create them

**Action Required**:
- Update spec 001 tasks to remove items/collections table creation
- Add dependencies: "Requires Spec 010 and 007 complete"
- Focus 001 tasks on spatial canvas features only

---

## Resolving Conflicts Between Specs

### Example: Items Table

**Conflict**: Both Spec 001 and Spec 010 define the items table.

**Resolution**:
- **Spec 010 is authoritative** (comprehensive type system)
- **Spec 001 references it** (adds spatial positioning layer)
- **DATABASE-SCHEMA.md is source of truth** (all specs defer to it)

### Example: Collections

**Conflict**: Both Spec 001 and Spec 007 discuss collections.

**Resolution**:
- **Spec 007 owns collections table** (tag queries, visibility)
- **Spec 001 owns collection_positions table** (spatial coordinates)
- **Clear separation** (organization vs. presentation)

---

## Next Steps

### Immediate Actions

1. ✅ **Review these three documents** with the team
2. ✅ **Approve architectural decisions** (or raise concerns)
3. ✅ **Update Spec 001 tasks** to reflect 010+007 dependency
4. ⏭️ **Begin Phase 0** (system setup) per IMPLEMENTATION-ROADMAP.md
5. ⏭️ **Implement Spec 010** (foundation) before anything else

### Week 1 Tasks (Phase 0)

- [ ] Create `data/mattfisher.db` directory
- [ ] Setup migration system in `migrations/`
- [ ] Install core dependencies (better-sqlite3, VitePress, Vue 3)
- [ ] Create environment detection utility (`utils/env.js`)
- [ ] Setup test framework (Vitest + Playwright)
- [ ] Create seed data script for development

**Checkpoint**: Can run `npm run migrate:up` and see empty database tables.

---

## Open Questions to Resolve

### Q1: Should pins be public-able?

**Context**: Spec 002 says "Create mode only" but constitutional principle allows explicit public control.

**Options**:
- A) Pins always private (strict interpretation)
- B) Pins can be marked public (flexible curation)

**Recommendation**: Option B (aligns with constitution - explicit control)

### Q2: Should collection visibility affect item visibility?

**Context**: If a collection is private, should all items auto-hide?

**Options**:
- A) Yes (inherited visibility)
- B) No (independent visibility)

**Recommendation**: Option B (allows flexible curation - public items in private collections)

### Q3: Should export include binary media?

**Context**: Media hosted externally. Should export include file downloads?

**Options**:
- A) URLs only (human-readable JSON)
- B) Include binary files (full backup)

**Recommendation**: Option A (keeps exports small and readable)

---

## Document Maintenance

**These documents should be updated when**:
- New specs are added
- Schema changes occur
- Architectural decisions are made
- Conflicts are discovered
- Dependencies change

**Version Control**:
- All three documents versioned in Git
- Changes require team review
- Breaking changes increment version number

**Current Versions**:
- SYSTEM-ARCHITECTURE.md: v1.0.0
- DATABASE-SCHEMA.md: v1.0.0
- IMPLEMENTATION-ROADMAP.md: v1.0.0

---

## Summary

**What we solved**:
✅ Identified Spec 010 as the true foundation  
✅ Created single source of truth for database schema  
✅ Established correct implementation order  
✅ Resolved conflicts between specs  
✅ Defined architectural patterns for the system  
✅ Created concrete 12-16 week implementation plan

**What to do next**:
1. Read SYSTEM-ARCHITECTURE.md (big picture)
2. Review DATABASE-SCHEMA.md (technical details)
3. Follow IMPLEMENTATION-ROADMAP.md (execution plan)
4. Begin Phase 0 setup (Week 1)
5. Implement Spec 010 (Weeks 2-3)

**Bottom line**: These three documents are the missing "Phase 0" that should exist before any spec implementation begins. They answer: "How do all these features fit together?" and "What's the correct order to build them?"

---

**Created**: 2025-10-26  
**Authors**: System Architecture Analysis  
**Status**: Foundation Complete ✅
