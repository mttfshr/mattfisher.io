# Foundation Documents - Index

**Created**: 2025-10-26  
**Purpose**: Directory of all system architecture documents  
**Status**: Complete Foundation Package  
**Related ADRs**: 
- [ADR-007: Foundation Architecture](/.specify/adrs/ADR-007-foundation-architecture.md) - Why we need foundation docs
- [ADR-008: Canonical Schema Location](/.specify/adrs/ADR-008-canonical-schema-location.md) - Where foundation docs live

---

## What We Created & Why

Specification Driven Development emphasizes specs as source of truth, but individual specs cannot exist in isolation. When treating 13 feature specifications independently, critical issues emerged:

- **Schema Conflicts**: Specs 001 and 010 defined conflicting `items` tables
- **Unclear Dependencies**: Which spec should be implemented first?
- **No Holistic View**: How do 13 features work together?
- **Repeated Solutions**: Each spec solving the same problems independently

**The Solution**: Perform holistic system analysis before implementation, producing foundation documents that all specs reference.

**The Decision**: Documented in [ADR-007 (Foundation Architecture)](/.specify/adrs/ADR-007-foundation-architecture.md)

---

## Document Location

Foundation documents live at **project root** for maximum visibility and developer convenience.

**Why?** See [ADR-008 (Canonical Schema Location)](/.specify/adrs/ADR-008-canonical-schema-location.md) for detailed rationale.

**How specs reference them**: Via relative paths (e.g., `../DATABASE-SCHEMA.md`)

---

## The Documents

### 1. 📖 [FOUNDATION-SUMMARY.md](./FOUNDATION-SUMMARY.md)
**Read This First**

**Purpose**: High-level overview and entry point

**What's Inside**:
- What was missing and why it matters
- Overview of all foundation documents
- Critical implementation order (010 → 007 → 001)
- Key architectural decisions explained
- How to use the foundation documents
- What changed from original assumptions
- Open questions to resolve

**Who Should Read**: Everyone on the team  
**Time Required**: 15 minutes  
**Status**: Complete ✅

---

### 2. 🏗️ [SYSTEM-ARCHITECTURE.md](./SYSTEM-ARCHITECTURE.md)
**The Big Picture**

**Purpose**: Holistic analysis of all 13 specs as a unified system

**What's Inside**:
- Complete dependency graph (4 tiers of features)
- Conflict resolution (which spec owns which table)
- Canonical data model (items, collections, positions, FTS)
- 5 key architectural patterns (type-driven polymorphism, saved searches, build-time privacy, etc.)
- Cross-cutting concerns (public/private, tags, search, performance)
- Implementation roadmap overview (12-16 weeks)
- Security & privacy considerations
- Testing strategy across all features

**Who Should Read**: All developers, especially leads  
**Time Required**: 45 minutes  
**Status**: Complete ✅

---

### 3. 🗄️ [DATABASE-SCHEMA.md](./DATABASE-SCHEMA.md)
**The Single Source of Truth**

**Purpose**: Canonical database schema for the entire system

**What's Inside**:
- Complete SQL schema (4 tables: items, collections, collection_positions, items_fts)
- JSON data structure for all 8 content types
- Migration order and dependencies
- Common query patterns with examples
- Export/import format specification
- Performance optimization guidelines
- Security & privacy enforcement patterns
- Testing the database schema

**Who Should Read**: All developers writing database code  
**Time Required**: 30 minutes  
**When to Reference**: Every time you write a query  
**Status**: Complete ✅

---

### 4. 🗺️ [IMPLEMENTATION-ROADMAP.md](./IMPLEMENTATION-ROADMAP.md)
**The Execution Plan**

**Purpose**: Concrete week-by-week implementation guide

**What's Inside**:
- 16-week timeline (MVP at week 5)
- Phase 0: System setup (week 1)
- Phase 1: Foundation - Specs 010, 007, 001 (weeks 2-5)
- Phase 2: Content population - Specs 002, 005, 011, 008 (weeks 6-11, parallel)
- Phase 3: Presentation - Specs 012, 013 (weeks 12-13)
- Phase 4: Polish (weeks 14-16, optional)
- Task breakdown with T-numbers
- Checkpoints after each milestone
- Risk management (high/medium risk areas)
- Success metrics (MVP and full system)
- Weekly team collaboration cadence

**Who Should Read**: All developers, project managers  
**Time Required**: 30 minutes  
**When to Reference**: Daily during implementation  
**Status**: Complete ✅

---

### 5. 📊 [VISUAL-ARCHITECTURE.md](./VISUAL-ARCHITECTURE.md)
**The Quick Reference**

**Purpose**: Visual diagrams for quick understanding

**What's Inside**:
- System overview diagram (Create mode ↔ Show mode)
- Database architecture (4 tables with relationships)
- Spec dependency graph (4-tier visualization)
- Content type hierarchy (8 types organized by purpose)
- Collection system flow (user action → system behavior)
- Data flow: Create mode → Show mode
- Tag query evaluation algorithm
- Spatial canvas architecture
- Implementation timeline visual
- Key takeaways box

**Who Should Read**: Everyone (especially visual learners)  
**Time Required**: 10 minutes  
**When to Reference**: When explaining system to others  
**Status**: Complete ✅

---

### 6. ✅ [GETTING-STARTED.md](./GETTING-STARTED.md)
**The Action Checklist**

**Purpose**: Step-by-step guide to begin implementation

**What's Inside**:
- Phase 0: Understanding (read foundation docs)
- Phase 1: Review & approve (resolve open questions, update spec 001)
- Phase 2: Environment setup (week 1 tasks)
  - Day 1: Repository structure
  - Day 2: Dependencies
  - Day 3: Migration system
  - Day 4: Environment detection
  - Day 5: Test framework
  - Day 6: Seed data script
  - Day 7: Documentation & review
- Phase 3: Begin implementation (week 2+)
- Success criteria for each phase
- Help & resources

**Who Should Read**: Developers ready to start coding  
**Time Required**: Follow day-by-day (1 week)  
**When to Reference**: Phase 0 setup and daily during week 1  
**Status**: Complete ✅

---

## Document Relationships

```
                FOUNDATION-SUMMARY.md
                (Start here - 15 min)
                        │
        ┌───────────────┼───────────────┐
        ▼               ▼               ▼
SYSTEM-          DATABASE-        VISUAL-
ARCHITECTURE     SCHEMA          ARCHITECTURE
(Big picture)    (Technical)     (Diagrams)
45 min           30 min          10 min
        │               │               │
        └───────────────┴───────────────┘
                        │
        ┌───────────────┴───────────────┐
        ▼                               ▼
IMPLEMENTATION-                  GETTING-STARTED
ROADMAP                          (Action checklist)
(Execution plan)                 (Week 1 tasks)
30 min                           1 week
```

---

## Reading Order

### For New Team Members

1. **FOUNDATION-SUMMARY.md** (15 min) - Get oriented
2. **VISUAL-ARCHITECTURE.md** (10 min) - See the big picture
3. **SYSTEM-ARCHITECTURE.md** (45 min) - Understand the details
4. **DATABASE-SCHEMA.md** (30 min) - Learn the data model
5. **IMPLEMENTATION-ROADMAP.md** (30 min) - See the plan
6. **GETTING-STARTED.md** (ongoing) - Start building

**Total Reading Time**: ~2.5 hours

---

### For Developers Starting Implementation

1. **GETTING-STARTED.md** - Follow the checklist
2. **DATABASE-SCHEMA.md** - Reference when writing queries
3. **IMPLEMENTATION-ROADMAP.md** - Check weekly progress
4. **SYSTEM-ARCHITECTURE.md** - Consult when making decisions

---

### For Quick Reference

1. **VISUAL-ARCHITECTURE.md** - See diagrams
2. **FOUNDATION-SUMMARY.md** - Refresh memory
3. **DATABASE-SCHEMA.md** - Look up query patterns

---

## What These Documents Solve

### Problems Identified

❌ **Spec 001 assumed it was foundational** (but it depends on 010 + 007)  
❌ **No single source of truth for database schema** (001 and 010 conflicted)  
❌ **Unclear implementation order** (which spec comes first?)  
❌ **Missing holistic view** (how do features interact?)  
❌ **No architectural patterns** (each spec solving problems independently)  

### Solutions Provided

✅ **Identified Spec 010 as true foundation** (items table with 8 types)  
✅ **Created canonical database schema** (DATABASE-SCHEMA.md)  
✅ **Established clear dependency graph** (4 tiers, correct order)  
✅ **Provided system-level analysis** (SYSTEM-ARCHITECTURE.md)  
✅ **Defined 5 architectural patterns** (reusable across specs)  
✅ **Created concrete roadmap** (16-week plan with milestones)  
✅ **Built actionable checklist** (GETTING-STARTED.md)  

---

## Key Decisions Documented

### Architectural Patterns

1. **Type-Driven Polymorphism** - Single items table with type enum + JSON
2. **Tag-Based Collections** - Saved searches with boolean queries
3. **Build-Time Privacy** - Filter WHERE public = 1 at build time
4. **Canonical URLs + Context** - /items/[id] + query params
5. **Admin Overlay** - Conditional rendering based on isCreateMode()

### Implementation Order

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

### Technology Choices

- **Database**: SQLite with JSON columns
- **Framework**: VitePress + Vue 3
- **Canvas Library**: Konva.js (recommended after research)
- **Search**: SQLite FTS5
- **Testing**: Vitest (unit) + Playwright (E2E)

---

## Open Questions

### To Be Resolved Before Implementation

**Q1: Can pins be marked public?**
- Recommendation: Yes (flexible curation)
- Decision: _____________
- Document in: SYSTEM-ARCHITECTURE.md

**Q2: Does collection visibility affect item visibility?**
- Recommendation: No (independent control)
- Decision: _____________
- Document in: SYSTEM-ARCHITECTURE.md

**Q3: Should export include binary media?**
- Recommendation: No (URLs only, keep small)
- Decision: _____________
- Document in: SYSTEM-ARCHITECTURE.md

---

## Next Actions

### Immediate (This Week)

1. ✅ Review all foundation documents (2.5 hours)
2. ⏭️ Resolve open questions Q1-Q3 (team decision)
3. ⏭️ Update Spec 001 tasks (remove items/collections table creation)
4. ⏭️ Begin Phase 0 setup (GETTING-STARTED.md Day 1-7)

### Week 2-3

1. ⏭️ Generate Spec 010 tasks (`/speckit.tasks`)
2. ⏭️ Implement items table with 8 types
3. ⏭️ Build type registry and validation
4. ⏭️ Create CRUD services
5. ⏭️ Build type-specific Vue components

### Week 4

1. ⏭️ Implement Spec 007 (collections table)
2. ⏭️ Build tag query parser
3. ⏭️ Create collection CRUD
4. ⏭️ Implement build-time filtering

### Week 5

1. ⏭️ Implement Spec 001 (spatial canvas)
2. ⏭️ Add collection_positions table
3. ⏭️ Integrate Konva.js
4. ⏭️ Build search with FTS5

**First Working System**: End of Week 5 (MVP)

---

## Success Metrics

### Foundation Documents Complete When:

- [x] All 5 documents created
- [x] Documents cross-reference each other correctly
- [x] Dependency graph is clear and accurate
- [x] Database schema is canonical
- [x] Implementation order is established
- [x] Roadmap has concrete tasks
- [x] Getting started guide is actionable

### Implementation Ready When:

- [ ] All foundation documents reviewed by team
- [ ] Open questions resolved and documented
- [ ] Spec 001 tasks updated to reflect dependencies
- [ ] Phase 0 setup complete (week 1)
- [ ] First migration ready (items table)

---

## Document Maintenance

### When to Update These Documents

**SYSTEM-ARCHITECTURE.md**:
- New specs added
- Dependencies change
- Architectural patterns evolve
- Conflicts discovered

**DATABASE-SCHEMA.md**:
- Schema changes (new tables, fields)
- New content types added
- Query patterns change
- Performance optimizations

**IMPLEMENTATION-ROADMAP.md**:
- Timeline adjustments
- Milestone completion
- Risk changes
- Team capacity changes

**VISUAL-ARCHITECTURE.md**:
- Major architectural changes
- New diagrams needed
- System structure evolves

**GETTING-STARTED.md**:
- Setup process changes
- New tools added
- Prerequisites change

**FOUNDATION-SUMMARY.md**:
- Any of the above documents change significantly
- Keep synchronized with all other docs

---

## Versioning

### Current Versions

- FOUNDATION-SUMMARY.md: v1.0.0
- SYSTEM-ARCHITECTURE.md: v1.0.0
- DATABASE-SCHEMA.md: v1.0.0
- IMPLEMENTATION-ROADMAP.md: v1.0.0
- VISUAL-ARCHITECTURE.md: v1.0.0
- GETTING-STARTED.md: v1.0.0

### Version Control Guidelines

- **Patch** (1.0.x): Typo fixes, clarifications, formatting
- **Minor** (1.x.0): New sections, additional details, non-breaking changes
- **Major** (x.0.0): Breaking changes, major architectural shifts, schema changes

---

## Summary

### What We Built

**5 Foundation Documents** that provide:
- System-wide architecture analysis
- Canonical database schema
- Concrete implementation roadmap
- Visual reference diagrams
- Actionable getting-started guide

**Total Content**: ~3,800 lines of documentation

**Time Investment**: ~6 hours of analysis and writing

**Value**: Prevents months of rework, conflicts, and confusion

### The Missing Methodology Step

**Before**: Spec → Tasks → Implement (each spec independently)

**Now**: 
1. **Phase 0**: System analysis (all specs together)
2. **Foundation**: Create system architecture documents
3. **Implementation**: Spec → Tasks → Implement (in correct order)

### Key Insight

> **You don't build 13 independent features.**  
> **You build 1 system with 13 aspects.**

These documents ensure everyone understands the system as a whole before building any individual part.

---

## Contact & Questions

**If you have questions about**:
- System architecture → See SYSTEM-ARCHITECTURE.md
- Database schema → See DATABASE-SCHEMA.md
- Implementation plan → See IMPLEMENTATION-ROADMAP.md
- Visual diagrams → See VISUAL-ARCHITECTURE.md
- Getting started → See GETTING-STARTED.md

**If documents are unclear**:
- Raise issue in team meeting
- Update relevant document
- Keep documents synchronized

---

**Created**: 2025-10-26  
**Status**: Foundation Complete ✅  
**Next Step**: Review and approve architectural decisions
