# ADR-008: Canonical Schema Location

**Status**: Accepted  
**Date**: 2025-10-26  
**Deciders**: Matt Fisher  
**Blocks**: All spec implementation  
**Depends On**: ADR-007 (Foundation Architecture)  
**Related ADRs**: ADR-006 (Storage Architecture)

---

## Context and Problem Statement

ADR-007 established the need for foundation documents including a canonical DATABASE-SCHEMA.md. Now we must decide:

1. **Where should DATABASE-SCHEMA.md and other foundation documents live?**
2. **How should specs reference these documents?**
3. **What's the best location for day-to-day developer access?**

### Options for Document Location

```
Option A: /specs/000-foundation/
Option B: /.specify/foundation/
Option C: /docs/architecture/
Option D: /arch/
Option E: Project root
```

Each has trade-offs around visibility, convention, and conceptual clarity.

---

## Decision

**Foundation documents live at project root** (Option E).

### Document Structure

```
mattfisher.io/                          # PROJECT ROOT
├── DATABASE-SCHEMA.md                  # Canonical database schema
├── SYSTEM-ARCHITECTURE.md              # System-level architecture
├── IMPLEMENTATION-ROADMAP.md           # 16-week execution plan
├── VISUAL-ARCHITECTURE.md              # Diagrams and visualizations
├── GETTING-STARTED.md                  # Onboarding checklist
├── FOUNDATION-INDEX.md                 # Directory of foundation docs
│
├── specs/                              # Feature specifications
│   ├── 001-idea-space-explorer/
│   │   └── spec.md                     # References ../DATABASE-SCHEMA.md
│   ├── 010-multi-type-creative-work/
│   └── ...
│
└── .specify/                           # Spec-kit infrastructure
    ├── adrs/                           # Architecture Decision Records
    │   ├── ADR-007-foundation-architecture.md
    │   ├── ADR-008-canonical-schema-location.md
    │   └── ...
    ├── WORKFLOW.md
    └── templates/
```

### How Specs Reference Foundation Documents

All specs include a "System Context" section at the top:

```markdown
## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../SYSTEM-ARCHITECTURE.md)
- Visual Reference: [/VISUAL-ARCHITECTURE.md](../VISUAL-ARCHITECTURE.md)

**Tables Used**: `items`, `collections`, `collection_positions`

**Depends On**: 
- Spec 010 (Multi-Type Creative Work) - provides `items` table
- Spec 007 (Collection Visibility Model) - provides `collections` table

**Architectural Pattern**: Type-driven polymorphism + Tag-based collections

**Query Examples**: See DATABASE-SCHEMA.md sections on:
- "Get Collection Items with Positions"
- "Full-Text Search"
```

---

## Rationale

### Why Project Root?

#### 1. **Maximum Visibility**

✅ **Immediately visible** when opening project in any editor  
✅ **GitHub shows them first** in repository view  
✅ **No navigation required** - developers see them instantly

Compare:
- Root: Open project → see DATABASE-SCHEMA.md
- Hidden: Open project → navigate to /.specify/foundation/ → find schema

#### 2. **Convention Alignment**

✅ **Follows established patterns**:
- README.md at root (project overview)
- CONTRIBUTING.md at root (how to contribute)
- LICENSE at root (legal)
- ARCHITECTURE.md at root (system design) ← common pattern

❌ **Unconventional to bury architecture docs**:
- Most projects put architecture at root
- Database schemas typically at root or /db/
- Developers expect to find these at top level

#### 3. **Conceptual Clarity**

✅ **Foundation docs are not specs** - they're **reference material**
- Specs describe features (001 = Idea Space Explorer)
- Foundation describes system (DATABASE-SCHEMA = all tables)

✅ **Foundation docs are not ADRs** - they're **living references**
- ADRs document decisions (ADR-007 = why we need foundation)
- Foundation docs are outputs (DATABASE-SCHEMA = the actual schema)

#### 4. **Day-to-Day Usage**

✅ **Developers reference these constantly**:
- Writing query? Check DATABASE-SCHEMA.md
- Planning feature? Check SYSTEM-ARCHITECTURE.md
- Need diagram? Check VISUAL-ARCHITECTURE.md

✅ **Easy relative paths from specs**:
- `../DATABASE-SCHEMA.md` (one level up)
- vs `../../.specify/foundation/DATABASE-SCHEMA.md` (two levels, hidden)

#### 5. **Tooling Integration**

✅ **IDEs show root files prominently**:
- VS Code sidebar shows root files first
- Most editors have "go to file" that prioritizes root

✅ **Documentation generators expect root-level docs**:
- Docusaurus, MkDocs, etc. look at root
- README.md at root is universal convention

---

## Alternatives Considered

### Alternative A: /specs/000-foundation/

```
/specs/
  000-foundation/
    spec.md              # Foundation "spec"
    DATABASE-SCHEMA.md
    SYSTEM-ARCHITECTURE.md
```

**Pros**:
- ✅ Everything in /specs/ folder
- ✅ Can use spec-kit tooling
- ✅ Specs can depend on spec 000

**Cons**:
- ❌ **Foundation isn't a "feature spec"** - conceptually confusing
- ❌ **Harder to find** - buried in specs folder
- ❌ **Wrong abstraction** - schema is not a feature
- ❌ **Artificial numbering** - "000" feels like a hack

**Why Rejected**: Foundation documents are **system reference material**, not feature specifications. Creating a fake "spec 000" muddles the concept of what a spec is.

---

### Alternative B: /.specify/foundation/

```
/.specify/
  foundation/
    DATABASE-SCHEMA.md
    SYSTEM-ARCHITECTURE.md
  adrs/
  scripts/
```

**Pros**:
- ✅ Keeps all spec-kit infrastructure together
- ✅ Hidden from main project view
- ✅ Clear separation from code

**Cons**:
- ❌ **Hard to discover** - hidden dot-folder
- ❌ **Extra navigation** - developers must know to look there
- ❌ **Inconsistent with convention** - most projects put architecture at root
- ❌ **Harder relative paths** from specs: `../../.specify/foundation/`

**Why Rejected**: Foundation documents are **frequently referenced** by developers. Hiding them in a dot-folder makes them harder to find and use.

---

### Alternative C: /docs/architecture/

```
/docs/
  architecture/
    DATABASE-SCHEMA.md
    SYSTEM-ARCHITECTURE.md
  specs/              # Move specs here?
```

**Pros**:
- ✅ Clear "documentation" folder
- ✅ Could include other docs

**Cons**:
- ❌ **Adds folder depth** - /docs/architecture/ is 2 levels deep
- ❌ **Conflicts with VitePress /docs/** - already used for site content
- ❌ **Inconsistent with convention** - schema usually not in /docs/
- ❌ **Would require moving specs** to /docs/specs/ for consistency

**Why Rejected**: Adds unnecessary folder depth and conflicts with existing /docs/ usage for VitePress site content.

---

### Alternative D: /arch/ or /architecture/

```
/arch/
  DATABASE-SCHEMA.md
  SYSTEM-ARCHITECTURE.md
  PATTERNS.md
```

**Pros**:
- ✅ Clear purpose (architecture folder)
- ✅ Keeps foundation docs together
- ✅ Root-level visibility

**Cons**:
- ❌ **Still adds navigation step** - must open /arch/
- ❌ **Less conventional** - /arch/ not as common as README.md at root
- ❌ **Splits reference material** - some at root (README), some in /arch/

**Why Rejected**: While cleaner than hidden folders, it still adds an unnecessary navigation step. Root-level is simpler and follows convention.

---

## Comparison Matrix

| Criterion | Root | /specs/000/ | /.specify/foundation/ | /docs/architecture/ | /arch/ |
|-----------|------|-------------|----------------------|-------------------|--------|
| **Visibility** | 🟢 Immediate | 🟡 Buried | 🔴 Hidden | 🟡 Moderate | 🟢 Good |
| **Convention** | 🟢 Standard | 🔴 Unusual | 🔴 Unusual | 🟡 Less common | 🟡 Moderate |
| **Conceptual Fit** | 🟢 Perfect | 🔴 Wrong | 🟡 Okay | 🟢 Good | 🟢 Good |
| **Relative Paths** | 🟢 Short | 🟢 Short | 🔴 Long | 🟡 Medium | 🟢 Short |
| **Discoverability** | 🟢 Excellent | 🟡 Moderate | 🔴 Poor | 🟡 Moderate | 🟢 Good |
| **Tooling Support** | 🟢 Excellent | 🟡 Custom | 🟡 Custom | 🟢 Good | 🟢 Good |

**Winner**: Project Root (highest scores on visibility, convention, discoverability)

---

## Implementation

### Phase 1: Current State (Already Complete)

Foundation documents already at project root:
- ✅ DATABASE-SCHEMA.md (936 lines)
- ✅ SYSTEM-ARCHITECTURE.md
- ✅ IMPLEMENTATION-ROADMAP.md
- ✅ VISUAL-ARCHITECTURE.md
- ✅ GETTING-STARTED.md
- ✅ FOUNDATION-INDEX.md

### Phase 2: Update All Specs (Next Action)

Add "System Context" section to each spec:

**Template**:
```markdown
# Spec XXX: Feature Name

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../SYSTEM-ARCHITECTURE.md)

**Tables Used**: List tables this spec uses

**Depends On**: List spec dependencies

**Architectural Pattern**: Name relevant pattern from SYSTEM-ARCHITECTURE.md

**Related ADRs**: List relevant ADRs
```

**Specs to Update**: All 13 specs (001-013)

### Phase 3: Documentation

Update FOUNDATION-INDEX.md with this ADR reference:

```markdown
## Document Location

Foundation documents live at **project root** for maximum visibility 
and developer convenience (see ADR-008 for rationale).

All specs reference foundation docs via relative paths:
- From /specs/XXX/spec.md: `../DATABASE-SCHEMA.md`
```

---

## Consequences

### Positive

✅ **Immediate Visibility**: Developers see foundation docs when opening project  
✅ **Follows Convention**: Aligns with README.md, CONTRIBUTING.md pattern  
✅ **Easy to Reference**: Short relative paths from specs  
✅ **Tooling Support**: IDEs and docs generators work naturally  
✅ **Clear Separation**: Foundation (root) vs Features (specs/) vs Decisions (adrs/)

### Negative

⚠️ **Root Clutter**: 6 foundation docs at root (but this is typical for projects)  
⚠️ **Not Grouped**: Foundation docs scattered vs in single folder

### Mitigation

- Foundation docs use clear prefixes: DATABASE-, SYSTEM-, IMPLEMENTATION-, etc.
- FOUNDATION-INDEX.md provides directory/navigation
- README.md can link to foundation docs for discoverability

---

## Guidelines for Future Documents

### What Goes at Root?

✅ **System-wide reference material**:
- DATABASE-SCHEMA.md (canonical schema)
- SYSTEM-ARCHITECTURE.md (how system works)
- IMPLEMENTATION-ROADMAP.md (execution plan)

### What Goes in /.specify/adrs/?

✅ **Architecture Decision Records**:
- Why we made certain decisions
- Alternatives considered
- Trade-offs and consequences

### What Goes in /specs/?

✅ **Feature specifications**:
- Individual feature descriptions
- Feature-specific requirements
- Feature implementation plans

### Rule of Thumb

- **If developers reference it daily** → Root
- **If it documents a decision** → /.specify/adrs/
- **If it describes a feature** → /specs/

---

## Related Decisions

- **ADR-007**: Foundation Architecture (establishes foundation documents)
- **ADR-006**: Storage Architecture (database choice)

---

## Next Steps

1. ✅ Foundation documents already at root (no move needed)
2. ⏭️ Update all 13 specs with "System Context" section
3. ⏭️ Update FOUNDATION-INDEX.md with location rationale
4. ⏭️ Update README.md to link to foundation docs
5. ⏭️ Create spec update checklist for remaining specs

---

## References

- Foundation documents: /DATABASE-SCHEMA.md, /SYSTEM-ARCHITECTURE.md, etc.
- ADR-007: /.specify/adrs/ADR-007-foundation-architecture.md
- Spec directory: /specs/
- FOUNDATION-INDEX.md: /FOUNDATION-INDEX.md

---

**Summary**: Foundation documents live at project root for maximum visibility, following convention of README.md and CONTRIBUTING.md. Specs reference them via short relative paths (`../DATABASE-SCHEMA.md`). This balances discoverability with conceptual clarity.
