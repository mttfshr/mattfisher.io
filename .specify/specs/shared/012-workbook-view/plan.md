# Implementation Plan: Workbook View

**Branch**: `012-workbook-view` | **Date**: 2025-10-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/012-workbook-view/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Full-screen media viewer for collections that displays only creative work items (videos, images, sound clips, interactives, posts, notes) from spec 010, excluding pins and log entries. Implements slider-style navigation with autoplay for videos/audio, minimal UI chrome, and view switching between Workbook and Idea-Space Explorer. Uses canonical item URLs (`/items/[id]`) with collection context passed via URL query parameters for proper back/forward navigation.

## Technical Context

**Language/Version**: Node.js 18+, Vue.js 3, VitePress 1.x
**Primary Dependencies**: VitePress (static site generator), Vue 3 (UI components), Vue Router (client-side routing for view switching), existing media components from spec 010 (photoswipe, howler.js)
**Storage**: SQLite database (existing workspace.db, no schema changes)
**Testing**: Vitest (Vue component testing), Playwright (E2E for full-screen viewer and keyboard navigation)
**Target Platform**: Web (static HTML/CSS/JS deployed to Cloudflare Pages)
**Project Type**: Web application (VitePress-based with client-side SPA navigation)
**Performance Goals**: <1s initial load, <100ms navigation between items, 60fps animations, autoplay starts <200ms after page load
**Constraints**: Canonical URLs for SEO/sharing (`/items/[id]` + `?collection=[slug]` query params), no item URL duplication per collection, static site (no server-side routing), keyboard navigation (custom Vue composable, no library needed)
**Scale/Scope**: 50-100 items per collection, 10-20 collections, full-screen viewer with minimal chrome

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Constitution Version**: 1.1.0

### Principle I: Portability First
✅ **PASS** - No new data storage (uses existing items from spec 010). View mode preference could be stored in URL params or localStorage (client-side only, optional). Exported data unchanged.

### Principle II: Exploration Over Automation
✅ **PASS** - No automation. User manually navigates between items, manually switches between Workbook and Idea-Space Explorer views. Reverse chronological order is deterministic sorting, not algorithmic curation.

### Principle III: Public/Private Boundary is Explicit
✅ **PASS** - Workbook view only displays public items (same enforcement as Show mode from spec 010). No private data exposure. View switching maintains public/private boundary.

### Principle IV: Simple Data Model, Extensible Structure
✅ **PASS** - No database changes. Reuses existing items table from spec 010. Solves concrete need: focused media viewing for collections without distraction from pins/notes.

### Principle V: Spatial Metaphor Over Technical Model
✅ **PASS** - "Workbook" metaphor matches physical folio/portfolio concept. Full-screen viewer with slider navigation mimics flipping through physical pages. No technical terminology exposed.

### Principle VI: Minimal Viable Complexity
✅ **PASS** - Reuses existing Vue components from spec 010 (ImageViewer, AudioPlayer, etc.). Adds one new component (WorkbookViewer) and URL param handling. Minimal complexity: canonical URLs + query params for collection context.

### Principle VII: Test Coverage
✅ **PASS** - Core scenarios testable: keyboard navigation, autoplay behavior, view switching, URL param handling, collection filtering (media only). E2E tests verify full-screen viewer functionality.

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
│   │   ├── WorkbookViewer.vue        # New: full-screen media viewer
│   │   ├── WorkbookControls.vue      # New: minimal UI chrome (nav, view switcher)
│   │   ├── ImageViewer.vue           # Existing: from spec 010
│   │   ├── AudioPlayer.vue           # Existing: from spec 010
│   │   ├── InteractiveEmbed.vue      # Existing: from spec 010
│   │   └── MarkdownRenderer.vue      # Existing: from spec 010
│   ├── composables/
│   │   ├── useKeyboardNav.js         # New: arrow key navigation
│   │   └── useCollectionContext.js   # New: URL param handling
│   └── pages/
│       └── items/
│           └── [id].md                # Existing: extend to support ?view=workbook param
└── config.js                          # Existing: VitePress config

tests/
├── unit/
│   ├── useKeyboardNav.test.js         # New: keyboard navigation logic
│   └── useCollectionContext.test.js  # New: URL param parsing
└── e2e/
    └── workbookViewer.spec.js         # New: full-screen viewer E2E tests
```

**Structure Decision**: Web application structure extending existing VitePress theme. New WorkbookViewer component orchestrates full-screen display using existing media components from spec 010. Composables handle keyboard navigation and URL params. No backend changes required.

## Complexity Tracking

*No constitution violations requiring justification.*

