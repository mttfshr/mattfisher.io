# Implementation Plan: Idea-Space Explorer

**Branch**: `001-idea-space-explorer` | **Date**: 2025-10-25 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-idea-space-explorer/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

A spatial canvas tool for organizing ideas (pins, workbook items, log entries, notes) within collections using drag-and-drop positioning on an infinite 2D canvas. Dual interface: Create mode (private, local dev) for authoring and spatial arrangement; Show mode (public, static build) for curated collection presentation. Tag-based collection rules auto-populate ideas; manual spatial positioning preserved per-collection. Search, export/import, and performance targets support 2000+ ideas.

## Technical Context

**Language/Version**: JavaScript (ES2020+) / Vue 3 Composition API
**Primary Dependencies**: VitePress 1.6+, Vue 3, SQLite (better-sqlite3), Konva.js (canvas rendering), vue-konva (Vue integration)
**Storage**: SQLite with JSON columns (per ADR-006), local filesystem for dev database
**Testing**: Vitest (unit), Playwright (E2E for canvas interactions)
**Target Platform**: Modern desktop browsers (Chrome, Firefox, Safari); desktop-first, mobile deferred
**Project Type**: Web application (VitePress static site with dev-mode Vue SPA overlay)
**Performance Goals**: 60fps canvas rendering with 2000+ visible items, <500ms search latency, <10s export time for 2000 ideas
**Constraints**: Static build deployment (no server runtime), local-only dev database, build-time privacy enforcement
**Scale/Scope**: Single-user system, target 2000-5000 ideas, 20-50 collections, 10-20 public videos

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Constitution Version**: v1.1.0

### Principle I: Portability First ✅

- **Requirement**: Export in human-readable open format
- **Compliance**: FR-036-040 mandate JSON export/import with complete workspace reconstruction
- **Evidence**: SC-007 validates human-readable exports; SC-003 measures export/import performance

### Principle II: Exploration Over Automation ✅

- **Requirement**: Manual organization, no auto-clustering or algorithmic suggestions
- **Compliance**: FR-001-005 provide manual spatial positioning; FR-014-015 use user-defined tag rules (not algorithmic)
- **Evidence**: Spec explicitly excludes auto-clustering, force-directed graphs, relationship suggestions

### Principle III: Public/Private Boundary ✅

- **Requirement**: Explicit visibility controls, separate Create/Show modes
- **Compliance**: FR-021-025 enforce Create/Show separation; FR-024 enforces privacy at data layer (build-time filtering)
- **Evidence**: SC-009-010 validate visibility controls and prevent private data leakage

### Principle IV: Simple Data Model ✅

- **Requirement**: Essential entities only, no premature abstraction
- **Compliance**: Ideas (pins/workbook/log/notes), collections, tags, videos—all essential per constitution
- **Evidence**: Scope Boundaries section defers relationship metadata, hierarchical structures, advanced search

### Principle V: Spatial Metaphor ✅

- **Requirement**: Interface uses spatial language (canvas, proximity) not technical abstractions (graph, nodes)
- **Compliance**: FR-001-005 describe "infinite canvas", "drag", "pan/zoom"; user stories use "spatial arrangement", "visual clustering"
- **Evidence**: Explicitly excludes graph visualization and network diagrams (constitution-aligned)

### Principle VI: Minimal Viable Complexity ✅

- **Requirement**: Evaluate complexity impact, prefer simplicity
- **Compliance**: ~~NEEDS CLARIFICATION~~ **RESOLVED**: Konva.js chosen (research.md Q1)—justified complexity for 60fps performance with 2000+ items
- **Justification**: See Complexity Tracking table below; research validates library over custom implementation

### Principle VII: Test Coverage ✅

- **Requirement**: Core features must include reasonable test coverage
- **Compliance**: Testing framework defined (Vitest unit, Playwright E2E); critical paths identified (canvas drag, collection filtering, export/import, privacy enforcement)
- **Evidence**: Contracts specify test strategies for each operation; quickstart includes debugging guidance

**GATE STATUS**: ✅ PASS

---

**POST-DESIGN RE-EVALUATION** (Phase 1 Complete):

All constitutional principles remain satisfied after design phase:

- **Konva.js library** (Principle VI): Research validated necessity; custom Canvas API would require 4-6 weeks for feature parity (virtualization, transform matrices, event delegation). Konva bundle size (86KB) acceptable for Create mode; excluded from Show mode build.

- **Data Model Simplicity** (Principle IV): 5 tables (collections, items, collection_positions, videos, items_fts), all essential. No premature abstractions added during design.

- **Export/Import Fidelity** (Principle I): Contracts specify complete workspace reconstruction from JSON. Human-readable format validated in research.md.

- **Privacy Enforcement** (Principle III): Build-time filtering via VitePress data loaders confirmed in research.md Q5; no runtime authorization needed.

**No constitutional violations introduced during design phase.**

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
│   └── components/
│       ├── admin/
│       │   ├── IdeaSpaceCanvas.vue        # Main spatial canvas component
│       │   ├── CollectionManager.vue       # Collection CRUD (already exists, enhance for tag rules)
│       │   ├── IdeaThumbnail.vue          # Individual idea representation
│       │   ├── CanvasControls.vue         # Pan/zoom/search UI
│       │   └── ExportImport.vue           # Export/import functionality
│       └── public/
│           └── IdeaSpaceViewer.vue        # Read-only Show mode canvas
├── dev-tools/
│   ├── ideaSpaceService.js                # Canvas state management, positioning logic
│   ├── collectionService.js               # Tag query engine, collection filtering
│   ├── searchService.js                   # Full-text search across ideas
│   └── exportService.js                   # JSON export/import handlers
└── config.js                              # VitePress config (build-time collection filtering)

docs/
├── admin.md                               # Create mode entry point (already exists, enhance)
├── collections/
│   └── [slug].md                          # Show mode collection pages (generated at build)
└── ideas/
    └── [id].md                            # Show mode idea detail pages (generated at build)

tests/
├── unit/
│   ├── ideaSpaceService.test.js           # Canvas logic tests
│   ├── collectionService.test.js          # Tag query tests
│   └── exportService.test.js             # Export/import tests
└── e2e/
    ├── canvas-interactions.spec.js        # Drag, pan, zoom E2E tests
    ├── collection-filtering.spec.js       # Tag rule filtering E2E tests
    └── privacy-enforcement.spec.js        # Create/Show mode separation tests
```

**Structure Decision**: VitePress web application structure. VitePress already in use (per dependencies), so we extend existing `.vitepress/theme/` with new admin components for Create mode canvas, and `.vitepress/dev-tools/` for services. Show mode uses VitePress build-time page generation from SQLite queries (similar to existing patterns). Tests use existing Vitest + Playwright setup.

## Complexity Tracking

*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Canvas rendering library (TBD: Konva.js / Fabric.js / Paper.js / custom) | 60fps performance with 2000+ items requires optimized rendering (virtualization, layer caching, event delegation) | Custom Canvas API implementation would require building virtualization, transform matrices, event handling from scratch—reinventing well-tested libraries. Research (Phase 0) will evaluate simplest library that meets performance goals. |

