# Implementation Plan: Collection Visibility Model

**Branch**: `007-collection-visibility-model` | **Date**: 2025-10-25 | **Spec**: [spec.md](./spec.md)

**Note**: Architectural change (2025-10-25 clarification): Collections stored in SQLite database, not config files.

## Summary

Tag-based collection system with public/private visibility. Collections in SQLite with boolean tag query AST (AND/OR/NOT). Build-time filtering generates static pages only for public collections. Create mode shows all; Show mode shows public only. Saved search workflow: user performs tag search, saves as named collection.

## Technical Context

**Language/Version**: JavaScript (ES2020+) / Vue 3 Composition API
**Primary Dependencies**: VitePress 1.6+, Vue 3, SQLite (better-sqlite3)
**Storage**: SQLite `collections` table + existing `items` table (from spec 001)
**Testing**: Vitest (unit), Playwright (E2E)
**Target Platform**: Modern desktop browsers
**Project Type**: Web application (VitePress with dev-mode Vue SPA)
**Performance Goals**: <50ms tag query evaluation (2000 items), build <60s
**Constraints**: Static build deployment, build-time privacy enforcement
**Scale/Scope**: Single user, 20-50 collections, boolean queries with arbitrary nesting

## Constitution Check

**Constitution Version**: v1.0.0

✅ **All Principles PASS**
- **I (Portability)**: Collections export as workspace JSON
- **II (Manual Organization)**: User-defined tag queries, saved search workflow
- **III (Public/Private)**: Build-time filtering, explicit `visibility` field
- **IV (Simple Data Model)**: One table added, tag_query as JSON
- **V (Spatial Metaphor)**: Collections are metadata, not UI paradigm

**GATE STATUS**: ✅ PASS

## Architectural Decisions (from Clarification Session 2025-10-25)

**Critical Change**: Collections stored in **database** (not config files)

**Rationale**: Collections need to be creatable in Create mode UI via saved search workflow. Config files would require manual editing.

**Schema** (collections table):
```sql
CREATE TABLE collections (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  tag_query TEXT NOT NULL,  -- JSON boolean AST
  visibility TEXT DEFAULT 'private',
  sort_order TEXT DEFAULT 'manual',
  viewport_state TEXT,
  created_at TEXT,
  updated_at TEXT
);
```

**Tag Query AST**: Full boolean expressions (AND/OR/NOT, arbitrary nesting)

**Build Process**: VitePress data loader queries `WHERE visibility = 'public'`, generates static pages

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
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```
# [REMOVE IF UNUSED] Option 1: Single project (DEFAULT)
src/
├── models/
├── services/
├── cli/
└── lib/

tests/
├── contract/
├── integration/
└── unit/

# [REMOVE IF UNUSED] Option 2: Web application (when "frontend" + "backend" detected)
backend/
├── src/
│   ├── models/
│   ├── services/
│   └── api/
└── tests/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/

# [REMOVE IF UNUSED] Option 3: Mobile + API (when "iOS/Android" detected)
api/
└── [same as backend above]

ios/ or android/
└── [platform-specific structure: feature modules, UI flows, platform tests]
```

**Structure Decision**: [Document the selected structure and reference the real
directories captured above]

## Complexity Tracking

*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |

