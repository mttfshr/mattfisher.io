# Implementation Plan: Item Detail Pages

**Branch**: `016-item-detail-pages` | **Date**: 2025-11-01 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/016-item-detail-pages/spec.md`

## Summary

Create canonical URLs for all items at `/items/[slug]` with full-screen immersive layouts, metadata toggle panels, and SEO support. Pages use VitePress static generation with data loaders, applying existing full-screen layout patterns from Spec 006 and metadata panel patterns from Spec 012. Supports all 8 item types with context-aware navigation and sequential browsing.

## Technical Context

**Language/Version**: JavaScript/TypeScript, Vue 3 (VitePress 1.x)
**Primary Dependencies**: VitePress, Vue 3, better-sqlite3 (data loading), markdown-it (content rendering)
**Storage**: SQLite database (data/mattfisher.db) via VitePress data loaders
**Testing**: Manual testing in dev mode, visual regression testing for all item types
**Target Platform**: Static site (VitePress build), modern browsers (ES2020+)
**Project Type**: Web (VitePress static site with Vue components)
**Performance Goals**: <2 second page load, <200ms metadata toggle response, <3 second social share preview generation
**Constraints**: Full-screen layout (no nav/sidebar), SEO metadata required, keyboard accessible, public/private visibility via ADR-011
**Scale/Scope**: 241 items (68 public, 173 private), 8 item types (video, image, sound, interactive, post, note, pin, log)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Portability First ✅ PASS

- **Assessment**: Items are stored in SQLite with all metadata (slug, type, title, description, tags, dates, source URL)
- **Export capability**: Existing items table is fully exportable via database export
- **Human-readable**: Item data stored as JSON in data field
- **Reconstructable**: Item detail pages are stateless views; URLs are deterministic from slug field
- **Compliance**: Feature does not introduce new data storage; uses existing items table

### Principle II: Exploration Over Automation ✅ PASS

- **Assessment**: Item detail pages are static URL destinations; no automated discovery or organization
- **Manual control**: Users navigate directly via URLs or click from collections/items list
- **No algorithms**: No auto-suggestion, clustering, or relationship detection
- **Compliance**: Feature is pure presentation layer; respects user's manual organization

### Principle III: Public/Private Boundary is Explicit ✅ PASS

- **Assessment**: Uses ADR-011 data loader visibility pattern (all items in dev, public only in prod)
- **Create mode**: Displays all items including drafts with clear indicators
- **Show mode**: Private items return 404 status
- **No leakage**: VitePress paths.js generates pages only for public items in production builds
- **Compliance**: Enforces public/private at build time (data loader) and runtime (404 for private)

### Principle IV: Simple Data Model, Extensible Structure ✅ PASS

- **Assessment**: Uses existing items table; no new entities or relationships
- **Essentials only**: Displays what already exists (pins, videos, media, notes)
- **No anticipation**: Does not add speculative fields or structures
- **Concrete use case**: Solves demonstrated need for shareable item URLs and SEO
- **Compliance**: Zero new data model complexity; pure presentation feature

### Principle V: Spatial Metaphor Over Technical Model ✅ PASS

- **Assessment**: Item detail pages use "full-screen viewing" metaphor similar to examining a single item on a desk
- **User language**: Breadcrumbs use "back to collection" not "parent node" or "graph traversal"
- **Visual arrangement**: Metadata panel uses sidebar/overlay pattern, not database field list
- **Compliance**: Technical implementation (VitePress routes, data loaders) hidden from user interface

### Principle VI: Minimal Viable Complexity ✅ PASS

- **Assessment**: Reuses existing patterns (Spec 006 layout, Spec 012 metadata FAB, ADR-011 visibility)
- **Dependencies**: No new dependencies; uses VitePress, Vue 3, better-sqlite3 already in use
- **Complexity impact**: LOW - static page generation is core VitePress feature
- **Simplicity**: Leverages VitePress paths.js for URL generation, data loaders for content
- **Compliance**: Minimal complexity; maximizes pattern reuse

### Principle VII: Test Coverage ✅ PASS

- **Core coverage**: Manual testing for all 8 item types ensures rendering correctness
- **Integration points**: Test data loader visibility, SEO metadata generation, keyboard navigation
- **Main scenarios**: Verify canonical URLs work, metadata toggle functions, context navigation correct
- **Compliance**: Reasonable manual test coverage for core user scenarios (P1-P2 priorities)

### Constitution Gates Summary

**Before Planning**: ✅ ALL GATES PASSED
- Aligns with all 7 core principles
- Not in "What We Are NOT Building" section
- User scenarios are concrete (share URLs, view content, navigate context)
- Success criteria are measurable without algorithmic complexity

**Ready for Phase 0 Research**: YES

## Project Structure

### Documentation (this feature)

```
specs/016-item-detail-pages/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
├── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
└── checklists/
    └── requirements.md  # Spec validation checklist (already created)
```

### Source Code (repository root)

```
docs/
├── .vitepress/
│   ├── loaders/
│   │   └── items.data.js                    # Already exists - provides item data
│   ├── components/
│   │   ├── items/
│   │   │   ├── ItemDetailView.vue           # NEW - full-screen item viewer
│   │   │   └── ItemMetadataPanel.vue        # NEW - metadata overlay/sidebar
│   │   ├── gallery/
│   │   │   └── ItemCard.vue                 # Already exists - reuse for rendering
│   │   └── navigation/
│   │       └── MetadataFAB.vue              # Already exists - reuse pattern
│   ├── theme/
│   │   └── Layout.vue                       # Already exists - apply full-screen layout
│   └── config.mts                           # Update head config for meta tags
└── items/
    ├── index.md                             # Already exists - items list
    ├── [slug].md                            # NEW - item detail page template
    └── [slug].paths.js                      # NEW - static route generation
```

**Structure Decision**: Single VitePress project structure. Item detail pages integrated into existing `docs/items/` directory using VitePress dynamic routes (`[slug].md` + `[slug].paths.js`). Components placed in logical groups under `docs/.vitepress/components/` following established patterns (items/, gallery/, navigation/).

## Complexity Tracking

*No constitution violations requiring justification. This section intentionally left empty.*

