# ADR-007: Foundation Architecture and Holistic System Analysis

**Status**: Accepted  
**Date**: 2025-10-26  
**Deciders**: Matt Fisher  
**Related Specs**: All (001-013)  
**Supersedes**: None  
**Related ADRs**: ADR-006 (Storage Architecture), ADR-008 (Canonical Schema Location)

---

## Context and Problem Statement

The spec-kit methodology emphasizes **Specification Driven Development** where specifications are the source of truth. However, when treating 13 feature specifications as independent units, critical system-level issues emerged:

### Problems Discovered

1. **Schema Conflicts**: Spec 001 and Spec 010 both defined `items` table with different structures
2. **Unclear Dependencies**: Spec 001 assumed it was foundational, but actually depends on Specs 010 and 007
3. **No Implementation Order**: Which spec should be implemented first?
4. **Missing Holistic View**: How do all 13 features work together as a system?
5. **Repeated Solutions**: Each spec solving the same problems (public/private, tagging, search) independently
6. **No Canonical Schema**: No single source of truth for database structure

### The Core Realization

> **You don't build 13 independent features.**  
> **You build 1 system with 13 aspects.**

Individual specs cannot exist in isolation. They need:
- A canonical database schema they all reference
- Clear dependency relationships
- Shared architectural patterns
- System-level analysis of how features interact

## Decision

Before implementing any specification, perform **holistic system analysis** that produces comprehensive **foundation documents**:

### Foundation Documents Created

1. **DATABASE-SCHEMA.md** (936 lines)
   - Single source of truth for database schema
   - 4 tables: items, collections, collection_positions, items_fts
   - JSON data structures for 8 content types
   - Common query patterns with examples
   - Export/import format
   - Performance and security guidelines

2. **SYSTEM-ARCHITECTURE.md**
   - Complete dependency graph (4 tiers)
   - Conflict resolution (which spec owns which table)
   - 5 architectural patterns (reusable across specs)
   - Cross-cutting concerns analysis
   - Testing strategy

3. **IMPLEMENTATION-ROADMAP.md**
   - 16-week concrete timeline
   - Phase 0: System setup (week 1)
   - Phase 1: Foundation (weeks 2-5) - Specs 010, 007, 001
   - Phase 2: Content (weeks 6-11) - Specs 002, 005, 011, 008
   - Phase 3: Presentation (weeks 12-13) - Specs 012, 013
   - Phase 4: Polish (weeks 14-16)
   - Task breakdown with T-numbers
   - MVP milestone at week 5

4. **VISUAL-ARCHITECTURE.md**
   - System overview diagrams
   - Database ERD
   - Spec dependency graph visualization
   - Data flow diagrams
   - Quick reference boxes

5. **GETTING-STARTED.md**
   - Day-by-day Phase 0 checklist (week 1)
   - Environment setup
   - Migration system
   - Test framework setup
   - Success criteria for each phase

6. **FOUNDATION-INDEX.md**
   - Directory of all foundation documents
   - Reading order for different roles
   - Document relationships
   - When to update each document

### Foundation Documents Location

Foundation documents live at **project root** for maximum visibility (see ADR-008 for rationale).

All specs reference foundation docs via relative paths in new "System Context" section.

---

## Rationale

### Why Foundation Analysis is Necessary

1. **Prevents Conflicts**
   - One canonical schema prevents conflicting table definitions
   - Clear ownership: Spec 010 owns `items`, Spec 007 owns `collections`, Spec 001 owns `collection_positions`

2. **Establishes Dependencies**
   - Dependency graph shows correct implementation order
   - Tier 0 (Foundation): Specs 010, 007
   - Tier 1 (Spatial): Spec 001
   - Tier 2 (Content): Specs 002, 005, 011, 008
   - Tier 3 (Presentation): Specs 012, 013

3. **Documents Patterns Once**
   - Type-Driven Polymorphism (single `items` table, 8 types)
   - Tag-Based Collections (saved searches)
   - Build-Time Privacy (filter WHERE public = 1)
   - Canonical URLs + Context (/items/[id] + query params)
   - Admin Overlay (conditional rendering)

4. **Provides Concrete Roadmap**
   - Week-by-week implementation plan
   - Clear milestones and checkpoints
   - Risk management
   - Success metrics

5. **Single Source of Truth**
   - All specs reference DATABASE-SCHEMA.md
   - No duplication or drift
   - Schema changes update one place

### Why This Fits Spec-Kit Methodology

Spec-kit is about **specifications as source of truth**. Foundation documents extend this by providing:
- **System-level specifications** (how features work together)
- **Canonical references** (what all feature specs depend on)
- **Architectural decisions** (documented via ADRs)

Foundation documents are **not replacing specs** - they're **supporting specs** by providing shared context and preventing conflicts.

---

## Consequences

### Positive

✅ **Prevents Months of Rework**
- Schema conflicts caught before implementation
- Dependencies clear before coding begins
- Patterns documented once, reused across specs

✅ **Clear Implementation Path**
- 16-week roadmap with concrete milestones
- MVP at week 5 (Foundation specs)
- Parallel work opportunities identified

✅ **Better Code Quality**
- Architectural patterns guide implementation
- Testing strategy defined upfront
- Security and performance considered system-wide

✅ **Easier Onboarding**
- New developers read foundation docs first
- 2.5 hours of reading = full system understanding
- GETTING-STARTED provides day-by-day checklist

✅ **Maintainability**
- Schema changes have clear impact analysis
- Foundation documents show what needs updating
- Cross-spec concerns addressed centrally

### Negative

⚠️ **Additional Upfront Time**
- 6 hours to create foundation documents
- Must read/understand before implementing any spec
- More documentation to maintain

⚠️ **Maintenance Burden**
- Foundation docs must stay synchronized
- Schema changes require doc updates
- Need to update when architecture evolves

⚠️ **Methodology Extension**
- Adds "Phase 0" (foundation analysis) to spec-kit workflow
- More complex than "spec → tasks → implement"
- Requires system-thinking skills

### Mitigations

- Foundation analysis is **one-time upfront cost**
- Prevents exponentially more rework later
- Foundation docs serve as reference (read once, reference often)
- Version control tracks doc changes
- Clear guidelines for when to update each doc

---

## Implementation

### Foundation Package Completed

**Date**: 2025-10-26  
**Total Content**: ~3,800 lines of documentation  
**Time Investment**: ~6 hours  
**Status**: Complete ✅

### Documents Created

| Document | Lines | Purpose | Audience |
|----------|-------|---------|----------|
| DATABASE-SCHEMA.md | 936 | Canonical schema | All developers |
| SYSTEM-ARCHITECTURE.md | ~800 | Big picture | Tech leads |
| IMPLEMENTATION-ROADMAP.md | ~600 | Execution plan | All developers |
| VISUAL-ARCHITECTURE.md | ~400 | Diagrams | Everyone |
| GETTING-STARTED.md | ~300 | Action checklist | New developers |
| FOUNDATION-INDEX.md | ~500 | Directory/guide | Everyone |

### Spec Updates Needed

All specs will be updated to include "System Context" section:

```markdown
## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../SYSTEM-ARCHITECTURE.md)

**Tables Used**: `items`, `collections`

**Depends On**: 
- Spec 010 (Multi-Type Creative Work) - provides `items` table
- Spec 007 (Collection Visibility Model) - provides `collections` table

**Architectural Pattern**: Type-driven polymorphism (see SYSTEM-ARCHITECTURE.md)
```

---

## Alternatives Considered

### Alternative 1: Individual Spec Discovery (Original Approach)

**What**: Implement specs independently, discover conflicts during coding

**Rejected Because**:
- Schema conflicts require rework
- Dependencies unclear until too late
- Patterns solved multiple times
- No system-level optimization

### Alternative 2: Spec 000 Foundation

**What**: Create Spec 000 as "foundation feature"

**Rejected Because**:
- Foundation isn't a "feature" - it's system architecture
- Would confuse the concept of what a spec is
- Better documented as ADRs + reference documents

### Alternative 3: Inline in Each Spec

**What**: Each spec includes full schema definition

**Rejected Because**:
- Massive duplication (936 lines × 13 specs)
- Schema changes require updating 13 files
- No single source of truth
- Conflicts inevitable as specs drift

### Alternative 4: ADRs Only

**What**: Document everything as ADRs, no reference docs

**Rejected Because**:
- ADRs are for decisions, not schemas
- Would need 20+ ADRs for all architectural info
- Hard to find specific technical details
- ADRs don't work as day-to-day reference

---

## Key Architectural Decisions Documented

### 1. Correct Implementation Order

```
Tier 0 (Foundation):    010 Multi-Type Creative Work
                        007 Collection Visibility Model

Tier 1 (Spatial):       001 Idea-Space Explorer

Tier 2 (Content):       002 Bookmark Sync
                        005 Microblog View
                        011 Notes
                        008 Item Sharing

Tier 3 (Presentation):  012 Workbook View
                        013 Collection Navigation
```

### 2. Table Ownership

| Table | Owner Spec | Purpose |
|-------|-----------|---------|
| items | Spec 010 | All content (8 types) |
| collections | Spec 007 | Tag-based groupings |
| collection_positions | Spec 001 | Spatial canvas positions |
| items_fts | Spec 001 | Full-text search index |

### 3. Five Architectural Patterns

1. **Type-Driven Polymorphism**: Single table + type enum + JSON data
2. **Tag-Based Collections**: Saved searches with boolean queries
3. **Build-Time Privacy**: Filter WHERE public = 1 at build time
4. **Canonical URLs + Context**: /items/[id] + query params
5. **Admin Overlay**: Conditional rendering based on isCreateMode()

### 4. Technology Stack Confirmed

- **Database**: SQLite with JSON columns (ADR-006)
- **Framework**: VitePress + Vue 3
- **Canvas Library**: Konva.js (recommended after research)
- **Search**: SQLite FTS5
- **Testing**: Vitest (unit) + Playwright (E2E)

---

## Open Questions Identified

Documented in SYSTEM-ARCHITECTURE.md, must be resolved before implementation:

**Q1**: Can pins be marked public? (Recommendation: Yes)  
**Q2**: Does collection visibility affect item visibility? (Recommendation: No, independent)  
**Q3**: Should export include binary media? (Recommendation: No, URLs only)

---

## Success Metrics

### Foundation Complete When:

- [x] All 5 foundation documents created
- [x] Documents cross-reference correctly
- [x] Dependency graph clear and accurate
- [x] Database schema canonical
- [x] Implementation order established
- [x] Roadmap has concrete tasks
- [x] Getting started guide actionable

### Implementation Ready When:

- [ ] All foundation documents reviewed by team
- [ ] Open questions resolved
- [ ] Spec 001 tasks updated to reflect dependencies
- [ ] Phase 0 setup complete (week 1)
- [ ] First migration ready (items table)

---

## Maintenance Guidelines

### When to Update Foundation Documents

**DATABASE-SCHEMA.md**: Schema changes, new content types, query patterns change  
**SYSTEM-ARCHITECTURE.md**: New specs, dependency changes, pattern evolution  
**IMPLEMENTATION-ROADMAP.md**: Timeline adjustments, milestone completion  
**VISUAL-ARCHITECTURE.md**: Major architectural changes, new diagrams needed  
**GETTING-STARTED.md**: Setup process changes, new tools added  

### Version Control

Foundation documents use semantic versioning:
- **Patch** (1.0.x): Typos, clarifications, formatting
- **Minor** (1.x.0): New sections, non-breaking changes
- **Major** (x.0.0): Breaking changes, schema changes

### Synchronization

When updating one foundation document, check if others need updates:
- Schema change → Update SYSTEM-ARCHITECTURE.md, VISUAL-ARCHITECTURE.md
- New spec → Update all documents referencing spec list
- Pattern change → Update SYSTEM-ARCHITECTURE.md, specs using pattern

---

## Related Decisions

- **ADR-006**: Storage Architecture (SQLite + JSON)
- **ADR-008**: Canonical Schema Location (project root)

---

## Next Steps

1. ✅ Foundation documents created (2025-10-26)
2. ⏭️ Create ADR-008 (Canonical Schema Location)
3. ⏭️ Update all specs with "System Context" section
4. ⏭️ Resolve open questions (Q1-Q3)
5. ⏭️ Begin Phase 0 setup (GETTING-STARTED.md)

---

## References

- Foundation documents: PROJECT_ROOT/
- Spec directory: /specs/
- Implementation tracking: IMPLEMENTATION-ROADMAP.md
- Onboarding guide: GETTING-STARTED.md

---

**Summary**: Foundation architecture establishes system-level analysis as prerequisite to spec implementation, providing canonical schema, dependency graph, architectural patterns, and concrete roadmap. Foundation documents at project root serve as single source of truth referenced by all specs.
