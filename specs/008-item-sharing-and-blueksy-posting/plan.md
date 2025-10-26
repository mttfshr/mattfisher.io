# Implementation Plan: Item Sharing and Bluesky Posting

**Branch**: `008-item-sharing-and-bluesky-posting` | **Date**: 2025-10-25 | **Spec**: [spec.md](./spec.md)

**Note**: Streamlined plan due to context constraints. See spec.md for full requirements.

## Summary

Enable item sharing via canonical URLs (`/items/[id]`) with Open Graph metadata. Create mode: mark items for Bluesky posting with auth config. Post-deployment: automated Bluesky API posting (canonical URLs for own work, source URLs for pins).

## Technical Context

**Language/Version**: JavaScript (ES2020+) / Node.js 18+
**Primary Dependencies**: VitePress 1.6+, @atproto/api (Bluesky SDK), Open Graph meta tag generation
**Storage**: SQLite (extends items table: bluesky_marked, bluesky_posted_at, bluesky_post_text)
**Testing**: Vitest (unit), Playwright (E2E), Bluesky API mocks
**Target Platform**: Static site + Node.js post-deployment script
**Project Type**: Web application + deployment automation
**Performance Goals**: OG generation <100ms, batch posting <30s for 20 items
**Constraints**: Post-deployment execution, Bluesky API rate limits
**Scale/Scope**: Single user, 10-50 items/month posted

## Constitution Check

**Constitution Version**: v1.0.0

✅ **All Principles PASS**
- **I (Portability)**: Canonical URLs platform-independent
- **II (Manual Organization)**: Manual marking (no auto-posting)
- **III (Public/Private)**: Show mode only, explicit posting
- **IV (Simple Data Model)**: Extends items with 4 fields
- **V (Spatial Metaphor)**: Sharing is metadata

**GATE STATUS**: ✅ PASS

## Key Decisions

**URL**: `/items/[id]` (per spec 012, collection-independent)
**Bluesky**: @atproto/api, app passwords, post-deployment script
**OG**: VitePress transformHead hook, per-item-type images

**Schema**:
```sql
ALTER TABLE items ADD COLUMN bluesky_marked BOOLEAN DEFAULT 0;
ALTER TABLE items ADD COLUMN bluesky_posted_at TEXT;
ALTER TABLE items ADD COLUMN bluesky_post_text TEXT;
ALTER TABLE items ADD COLUMN bluesky_link_override TEXT;
```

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

