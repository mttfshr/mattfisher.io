# Implementation Plan: Multi-Type Creative Work

**Branch**: `010-multi-type-creative-work` | **Date**: 2025-10-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/010-multi-type-creative-work/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Extend the existing items/videos system to support six types of creative work: videos, images, sound clips, interactives, posts, and notes. All types share common metadata (title, tags, public/private, created_at) but have type-specific fields stored in JSON data column. Collections support mixed work types. Create mode provides type-specific forms. Show mode displays all types with type-appropriate presentation (video embeds, image lightbox, audio players, iframe interactives, markdown rendering). Related work links traverse across types.

## Technical Context

**Language/Version**: Node.js 18+, Vue.js 3, VitePress 1.x
**Primary Dependencies**: VitePress (static site generator), Vue 3 (UI components), better-sqlite3 (database), marked (markdown renderer), photoswipe (image lightbox), howler.js (audio player), dompurify (markdown sanitization)
**Storage**: SQLite database (existing workspace.db) with extended items table
**Testing**: Vitest (Vue/JS testing), Playwright (E2E tests for multi-type rendering with visual regression)
**Target Platform**: Web (static HTML/CSS/JS deployed to Cloudflare Pages)
**Project Type**: Web application (VitePress-based static site with Create mode local dev server)
**Performance Goals**: <3s page load for 100+ mixed-type items, <500ms search across 500+ items, 60fps canvas interactions (existing from spec 001)
**Constraints**: Static output only (no server-side rendering), external media hosting (no file uploads), build-time type rendering (no client-side type switching)
**Scale/Scope**: 500-1000 creative work items across all types, 50-100 collections, 6 distinct type templates

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Constitution Version**: 1.1.0

### Principle I: Portability First
✅ **PASS** - All creative work types exportable in JSON format with type-specific metadata preserved. Import reconstructs exact state for all types.

### Principle II: Exploration Over Automation
✅ **PASS** - No automated organization, clustering, or type suggestions. Users manually create and tag all creative work items. Collections use manual tag rules (same as existing system).

### Principle III: Public/Private Boundary is Explicit
✅ **PASS** - All creative work types respect public/private flag. Create mode shows all items, Show mode filters to public only. Boundary enforced at build time for all types uniformly.

### Principle IV: Simple Data Model, Extensible Structure
✅ **PASS** - Extends existing items table with type field and JSON data column. No new tables required. Type-specific metadata stored in data JSON (same pattern as videos). Solves concrete need: showcasing diverse creative output beyond videos.

### Principle V: Spatial Metaphor Over Technical Model
✅ **PASS** - Type terminology matches creative work language (images, sound clips, posts, notes—not "media assets" or "content objects"). Spatial canvas from spec 001 works with all types. No technical abstractions exposed to users.

### Principle VI: Minimal Viable Complexity
✅ **PASS** - Leverages existing infrastructure (items table, collections, tags, VitePress build). Adds type field and 5 new type-specific templates. Complexity justified: supporting diverse creative work is core value proposition. Alternative (separate table per type) rejected as more complex.

### Principle VII: Test Coverage
✅ **PASS** - Core scenarios testable: create/edit all 6 types, render all types in Show mode, mixed-type collections, related work across types, export/import all types. Integration tests verify type-specific presentation.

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
│   │   ├── ItemEditor.vue           # Type-specific forms (existing, extend with new types)
│   │   ├── ItemGrid.vue             # Mixed-type grid display (existing, extend)
│   │   ├── ImageViewer.vue          # New: image lightbox
│   │   ├── AudioPlayer.vue          # New: audio player with controls
│   │   ├── InteractiveEmbed.vue     # New: iframe embed for interactives
│   │   └── MarkdownRenderer.vue     # New: markdown to HTML for posts/notes
│   ├── pages/
│   │   ├── items/
│   │   │   ├── [id].md              # Existing: type-specific page template
│   │   │   └── [id].paths.js        # Existing: generates paths for all types
│   │   └── collections/
│   │       └── [slug].md            # Existing: mixed-type collection view
│   └── services/
│       ├── itemService.js           # Existing: extend CRUD for new types
│       ├── typeRegistry.js          # New: type metadata and validation
│       └── renderService.js         # New: type-specific rendering logic
└── config.js                        # Existing: VitePress config

src/
├── db/
│   ├── schema.sql                   # Existing: items table (add type field)
│   └── migrations/                  # New: migration for type field + data
└── lib/
    ├── exportService.js             # Existing: extend for all types
    └── importService.js             # Existing: extend for all types

tests/
├── unit/
│   ├── typeRegistry.test.js         # New: type validation logic
│   └── renderService.test.js       # New: type-specific rendering
└── integration/
    ├── multiTypeCollection.test.js  # New: mixed-type collections
    └── crossTypeRelated.test.js     # New: related work across types
```

**Structure Decision**: Web application structure with VitePress frontend. Existing items infrastructure extended with type field and new Vue components for type-specific presentation. Database schema extended (not replaced). New services handle type registry and rendering logic.

## Complexity Tracking

*No constitution violations requiring justification.*

