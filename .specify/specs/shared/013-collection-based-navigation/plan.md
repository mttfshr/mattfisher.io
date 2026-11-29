# Implementation Plan: Collection-Based Navigation

**Branch**: `013-collection-based-navigation` | **Date**: 2025-10-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/013-collection-based-navigation/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Add navigation UI for browsing collections in both Create and Show modes. Includes collections overview page with visual thumbnails, collection detail pages linking to Idea-Space Explorer and Workbook views, breadcrumb navigation showing current context, and cross-collection navigation when viewing items that belong to multiple collections. Collections have user-defined names independent of their tag-based filter rules. Design integrates with spec 006 media styling for visual consistency.

## Technical Context

**Language/Version**: Node.js 18+, Vue.js 3, VitePress 1.x
**Primary Dependencies**: VitePress (static site generator), Vue 3 (UI components), Vue Router (client-side routing), existing collections infrastructure from specs 001/007
**Storage**: SQLite database (existing workspace.db, collections table already has name field from spec 007)
**Testing**: Vitest (Vue component testing), Playwright (E2E for navigation flows)
**Target Platform**: Web (static HTML/CSS/JS deployed to Cloudflare Pages)
**Project Type**: Web application (VitePress-based static site)
**Performance Goals**: <500ms page loads, <100ms navigation transitions, responsive grid layout (3-4 columns on desktop, 1-2 on mobile)
**Constraints**: Static site (no server-side routing), collection thumbnails generated at build time, breadcrumb state in URL for shareable navigation context
**Scale/Scope**: 10-50 collections in overview, collection cards with thumbnail + title + item count, 3-level navigation depth (overview → collection → item)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Constitution Version**: 1.1.0

### Principle I: Portability First
✅ **PASS** - No new data storage (uses existing collections table from spec 007). Navigation state in URL params (shareable). Collection thumbnails generated at build time from existing item data.

### Principle II: Exploration Over Automation
✅ **PASS** - No automation. User manually browses collections, manually navigates between views. Collection organization determined by user-defined tag rules (from spec 007), not algorithmic.

### Principle III: Public/Private Boundary is Explicit
✅ **PASS** - Create mode shows all collections (public + private). Show mode filters to public collections only. Same enforcement pattern as existing items/collections infrastructure.

### Principle IV: Simple Data Model, Extensible Structure
✅ **PASS** - No database changes. Reuses existing collections table (name field already exists from spec 007). Solves concrete need: browsing and navigating collections without manually typing URLs.

### Principle V: Spatial Metaphor Over Technical Model
✅ **PASS** - Navigation uses familiar website patterns (overview page, breadcrumbs). "Collections" terminology matches user mental model (curated groups of work). No technical jargon exposed.

### Principle VI: Minimal Viable Complexity
✅ **PASS** - Reuses existing Vue components and routing. Adds collection overview page, collection detail page, breadcrumb component. Standard web navigation patterns (no custom framework needed).

### Principle VII: Test Coverage
✅ **PASS** - Core scenarios testable: browse collections overview, navigate to collection detail, click breadcrumb, cross-collection navigation. E2E tests verify navigation flows.

**Overall**: ✅ **PASS** (no violations)

## Project Structure

### Documentation (this feature)

```
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```
docs/.vitepress/
├── theme/
│   ├── components/
│   │   ├── CollectionsOverview.vue    # New: grid of collection cards
│   │   ├── CollectionCard.vue         # New: thumbnail + title + count
│   │   ├── CollectionDetail.vue       # New: collection landing page
│   │   ├── Breadcrumbs.vue            # New: navigation breadcrumbs
│   │   └── CrossCollectionNav.vue     # New: "Also in" collection list
│   └── pages/
│       ├── collections/
│       │   ├── index.md               # New: collections overview page
│       │   └── [slug].md              # Existing: extend with nav UI
│       └── items/
│           └── [id].md                # Existing: add cross-collection nav
└── config.js                          # Update: add collections to nav menu

tests/
├── unit/
│   └── CollectionCard.test.js         # New: card component tests
└── e2e/
    └── collectionsNav.spec.js         # New: navigation flow tests
```

**Structure Decision**: Web application structure extending existing VitePress theme. New components for collections overview, detail pages, and navigation elements. No backend changes required.

## Complexity Tracking

*No constitution violations requiring justification.*

