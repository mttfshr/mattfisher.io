<!--
Sync Impact Report - Constitution Update
Version: None → 1.0.0 (Initial Creation)
Date: 2025-10-20

Changes Made:
- Created initial constitution from template
- All placeholders filled with project-specific values
- Defined 5 core principles for mattfisher.io spatial idea exploration tool
- Established guardrails, scope boundaries, and governance rules

Principles Defined:
1. Portability First - Complete data ownership, open formats, no vendor lock-in
2. Exploration Over Automation - Manual organization, no algorithmic predictions
3. Public/Private Boundary is Explicit - Clear separation between Studio and Gallery
4. Simple Data Model, Extensible Structure - Start essential, add complexity when needed
5. Spatial Metaphor Over Technical Model - Interface matches mental model (corkboard/desktop)

Scope Boundaries Established:
- What we're NOT building: knowledge graphs, automation, social features, tool replacements
- Guardrails: data ownership, simplicity first, public/private separation, lean MVP

Templates Status:
- ✅ plan-template.md - Constitution Check section ready for principle validation
- ✅ spec-template.md - Requirements structure supports spatial UI and data model features
- ✅ tasks-template.md - Task categorization compatible with VitePress/Vue development

Follow-up Actions: None - initial version complete
-->

# mattfisher.io Constitution

## Core Principles

### I. Portability First

Everything MUST be exportable in open formats. Users own their data completely. Export functionality is mandatory. Export format MUST be human-readable (JSON, Markdown, or similar). Data structure MUST be reconstructable from exports with no lossy conversions. Proprietary file formats that create vendor lock-in are prohibited.

**Rationale**: Data ownership is non-negotiable. Users must be able to leave the platform at any time with their complete dataset intact. Human-readable formats enable inspection, debugging, and migration to other tools. True portability means the export can recreate the entire workspace state, not just data fragments.

### II. Exploration Over Automation

Manual organization MUST take precedence over algorithmic discovery. Users arrange ideas; the system does NOT predict, auto-organize, auto-cluster, or suggest relationships. Graph visualization, automatic clustering, and relationship detection engines are explicitly out of scope. Features that reduce user agency in organizing their ideas require constitutional amendment.

**Rationale**: The value is in the thinking process, not the output. Automated organization undermines the core purpose—understanding connections through deliberate spatial arrangement. Users know their ideas better than algorithms. Manual curation forces engagement with the material, which is where insight emerges.

### III. Public/Private Boundary is Explicit

Not everything is public. The same data source MUST power both Studio (private: all ideas, all relationships) and Gallery (public: curated subset with explicit visibility rules). The boundary is a first-class feature. Private data MUST never leak to public views by accident. Users have full control over what becomes visible.

**Rationale**: Personal idea exploration requires safety to be messy, incomplete, and experimental. The Studio is a private thinking space. The Gallery is intentional presentation. Conflating these spaces destroys the safety needed for genuine exploration. Explicit boundaries prevent accidental exposure and enable authentic creative process.

### IV. Simple Data Model, Extensible Structure

Start with essentials: pins (ideas), relationships (connections), themes (curated collections), videos (public work). Do NOT anticipate future needs. Add complexity only when real use cases emerge and prove necessity. Each feature MUST solve a concrete, demonstrated problem. YAGNI principle is mandatory.

**Rationale**: Premature abstraction creates maintenance burden and cognitive overhead. Simple models are easier to understand, debug, export, and migrate. Future requirements are often wrong guesses. Building for imagined use cases wastes time and complicates the system. Start lean; grow deliberately based on actual usage.

### V. Spatial Metaphor Over Technical Model

Users think in terms of corkboards and desktops, NOT directed graphs or database schemas. Interface language, interaction patterns, and visual design MUST match the spatial mental model. Proximity and visual arrangement matter more than formal relationship types or graph structures. Technical implementation must serve the metaphor, not expose itself.

**Rationale**: Mental model alignment reduces cognitive load and makes the tool feel intuitive. Users already understand physical spatial organization (desks, walls, corkboards). Forcing them to learn graph theory or technical taxonomy creates friction. The metaphor is the interface; technical details are implementation concerns.

## Scope Boundaries

### What We Are NOT Building

This constitution explicitly excludes the following to maintain focus and prevent scope creep:

- **Full knowledge graph systems**: No graph visualization engines, network analysis tools, or force-directed layouts
- **Automated organization**: No clustering algorithms, auto-tagging, suggestion engines, or AI-driven categorization
- **Social platform features**: No collaboration, public comments, real-time sharing, or multi-user workflows
- **Specialized tool replacements**: No video editing, image curation, music production, or domain-specific creation tools
- **Universal export APIs**: Portable data yes, but not platform-agnostic APIs to integrate with every external service

**Rationale for Exclusions**: Each excluded category represents potential mission drift. Knowledge graphs prioritize formal relationships over spatial intuition. Automation undermines manual exploration. Social features shift focus from personal thinking to public performance. Tool replacement dilutes focus. Universal APIs create maintenance nightmares. These exclusions protect the core value proposition.

## Guardrails & Non-Negotiables

### Data Ownership & Portability (NON-NEGOTIABLE)

- Export functionality MUST be implemented before public launch
- Export format MUST be human-readable (prefer JSON with clear schema documentation)
- Export MUST include all user data: pins, relationships, themes, visibility settings, spatial positions
- Data structure MUST be reconstructable: import exported data and recreate exact workspace state
- No proprietary formats that create lock-in (no binary blobs, encrypted containers, or undocumented schemas)

### Simplicity First

- Prefer manual user actions over automatic system behaviors
- Defer complexity until concrete use case emerges from real usage
- Each feature MUST solve a specific, documented problem (not "might be useful someday")
- YAGNI principle: You Aren't Gonna Need It—build for today's needs, not imagined futures
- Complexity violations require justification in `plan.md` Complexity Tracking table

### Public/Private Separation

- Studio content ≠ Gallery content (separate views, separate data access patterns)
- Visibility rules MUST be explicit: pins/themes/videos marked public or private, never ambiguous
- Private data MUST never leak to public views (enforce at data layer, not just UI)
- Users have full control: no auto-publishing, no default-public, no implied sharing
- Gallery content is curated subset, not filtered view of all data

### Lean MVP Scope

**Phase 1 Includes (Approved)**:
- Spatial canvas for arranging pins (Studio)
- Theme-based organization (curated collections)
- Video gallery with contextual idea links (Gallery)
- Basic pin relationships (connections between ideas)
- Export functionality (data portability)

**Phase 1 Excludes (Deferred)**:
- Graph visualization or network diagrams
- Relationship metadata (types, weights, categories)
- Hierarchical structures (nested themes, folders)
- Public search or discovery features
- Auto-clustering or algorithmic suggestions

## Quality Gates

### Before Planning (`/speckit.plan`)

- Feature specification MUST align with Core Principles (no automation, respect spatial metaphor, maintain public/private boundary)
- Feature MUST NOT appear in "What We Are NOT Building" section
- User scenarios MUST be concrete, not speculative ("I need X" not "users might want Y")
- Success criteria MUST be measurable without algorithmic complexity

### Before Implementation (`/speckit.implement`)

- Constitution Check in `plan.md` MUST explicitly confirm no principle violations
- If feature adds complexity: justification MUST cite real use case, not theoretical benefit
- Public/private implications MUST be documented: does this feature respect visibility boundaries?
- Data export impact MUST be assessed: can this feature's data be exported/imported?

### Before Deployment

- Feature MUST work in Studio (private mode) and Gallery (public mode) with correct visibility enforcement
- Export functionality MUST include new data types introduced by feature
- No automated behaviors that override user's spatial arrangements
- User maintains full control over what is public vs private

## Governance

### Amendment Process

Constitution changes require:

1. **Version bump** following semantic versioning:
   - **MAJOR** (X.0.0): Principle removal, redefinition breaking existing features, or scope boundary changes
   - **MINOR** (0.X.0): New principle addition, new section, material guidance expansion
   - **PATCH** (0.0.X): Clarifications, wording improvements, typo fixes, non-semantic refinements

2. **Sync Impact Report** documenting:
   - Version change (old → new)
   - Modified/added/removed principles
   - Affected templates (`.specify/templates/*.md`)
   - Follow-up actions required

3. **Template updates**: Ensure dependent templates align with changes:
   - `.specify/templates/plan-template.md` (Constitution Check section)
   - `.specify/templates/spec-template.md` (requirements alignment)
   - `.specify/templates/tasks-template.md` (task categorization)

4. **Commit format**: `docs: amend constitution to vX.Y.Z (summary of changes)`

### Compliance Review

- All feature specifications MUST pass Constitution Check before planning
- Complexity violations (Principle IV) MUST be documented in `plan.md` Complexity Tracking table with justification
- Features that introduce automation (violating Principle II) require explicit constitutional exception or rejection
- Public/private boundary violations (Principle III) are automatic rejections—no exceptions

### Conflict Resolution

When architecture choices conflict with these principles, **the constitution wins**. Technical preferences, implementation convenience, or "best practices" from other domains do NOT override constitutional principles. If a principle blocks necessary functionality, amend the constitution explicitly rather than working around it implicitly.

### Version Control & Documentation

- Constitution stored at `.specify/memory/constitution.md`
- Ratification date marks initial adoption (date of first complete version)
- Last Amended date updates on any content change (even PATCH-level)
- All feature planning documents MUST reference constitution version used
- Breaking changes (MAJOR version bumps) require impact assessment on in-flight features

**Version**: 1.0.0 | **Ratified**: 2025-10-20 | **Last Amended**: 2025-10-20
