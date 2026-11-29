# Implementation Plan: Social Bookmark Sync

**Branch**: `002-social-bookmark-sync` | **Date**: 2025-10-25 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-social-bookmark-sync/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Import social media bookmarks/saved items (YouTube, Vimeo, Spotify, Bandcamp, Pinterest, browser bookmarks) as pins via OAuth 2.0 authentication and manual sync triggers. Create mode functionality only—OAuth tokens stored locally, sync operations happen during development, imported pins appear on canvas with source attribution. Duplicate detection via URL normalization prevents redundant imports.

## Technical Context

**Language/Version**: JavaScript (ES2020+) / Node.js 18+
**Primary Dependencies**: simple-oauth2 (OAuth flows), googleapis (YouTube), @vimeo/vimeo, spotify-web-api-node, cheerio (HTML bookmark parsing), Express (OAuth callback server)
**Storage**: SQLite (extends items table with source fields), Encrypted JSON files (~/.mattfisher/*.json.enc) for OAuth tokens using Node.js crypto (AES-256-GCM)
**Testing**: Vitest (unit), Playwright (E2E OAuth flows), Platform API mocks
**Target Platform**: Local development environment (Node.js dev server), OAuth callback handlers
**Project Type**: Web application (VitePress with dev-mode OAuth server)
**Performance Goals**: <30s for 100 items, <60s for 500 items, OAuth flow <30s
**Constraints**: Local-only execution, no production OAuth, API rate limits (YouTube 10K units/day, Spotify varies), secure token storage
**Scale/Scope**: Single user, 6 platforms, 500-5000 bookmarks per platform

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Constitution Version**: v1.0.0

### Principle I: Portability First ✅
- **Compliance**: Imported pins export like all pins (FR-011-015 extend Pin entity)
- **Evidence**: No proprietary platform lock-in; synced data is just pins with source metadata

### Principle II: Exploration Over Automation ✅
- **Compliance**: Manual sync trigger only (FR-006-008), no automatic polling
- **Evidence**: Spec explicitly excludes scheduled/automated sync (Out of Scope)

### Principle III: Public/Private Explicit ✅
- **Compliance**: Imported pins default private (FR-013), Studio-only feature (FR not in Gallery)
- **Evidence**: SC-009 validates zero imported pins in Gallery unless explicitly marked public

### Principle IV: Simple Data Model ✅
- **Compliance**: Extends Pin with source platform + timestamp fields only
- **Evidence**: No complex sync state beyond last sync timestamp; reuses existing Pin entity

### Principle V: Spatial Metaphor ✅
- **Compliance**: Imported pins appear on canvas like manual pins; source is metadata not UI paradigm
- **Evidence**: User arranges imported pins spatially; no auto-organization (constitutional requirement)

**GATE STATUS**: ✅ PASS (pending Phase 0 research for OAuth + storage decisions)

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

