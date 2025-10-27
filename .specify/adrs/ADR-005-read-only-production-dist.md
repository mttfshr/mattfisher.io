# ADR-005: Read-Only Production Dist

**Date**: October 20, 2025  
**Updated**: October 26, 2025  
**Status**: Accepted  
**Context**: mattfisher.io production deployment is static and doesn't require login.

## Decision

Production `dist/` build is completely **read-only and requires no authentication**. All interactive features that modify state (editing, organizing, collection management) are development-time only and do not exist in production.

**Terminology** (standardized per ADR-007):
- **Create mode**: Local development with full CRUD capabilities
- **Show mode**: Production static site (read-only)

## Rationale

1. **Matches Static Deployment**: Static sites are inherently read-only. No runtime logic to support state changes.
2. **Clear Boundary**: Production is presentation layer only. No data modification, no personal workspaces, no editing.
3. **Public by Default**: Everything in dist/ is public. No login means no access control is needed or wanted.
4. **Aligns with Use Case**: Site owner doesn't need to edit from production. Local development + build/deploy workflow is sufficient.

## What This Means

**Production dist/ contains (Show mode)**:
- Public items (filtered `WHERE public = 1` at build time)
- Collection views (tag-based groupings)
- Chronological feeds (log and note types)
- Portfolio views (video, image, sound, interactive types)
- Individual item pages (accessed via `/items/[slug]`)
- Static pages (about, etc.)

**Production dist/ does NOT contain (Create mode features)**:
- Spatial canvas (collection positioning with drag-and-drop)
- Content editing tools (CRUD operations on items/collections)
- Database management interface
- Authentication/login flows
- Data export/import functions
- Private items (filtered out at build time)

**All interactive features** (adding items, editing collections, organizing spatially, managing visibility) run locally in Create mode only.

## Consequences

- **No "save" from production**: Visitors see immutable content snapshot. Changes require rebuild and redeploy.
- **No visitor collaboration**: Show mode is view-only. Visitors cannot add notes, bookmark, or organize content.
- **Zero authentication overhead**: No passwords, tokens, or sessions to manage in production.
- **Clean separation**: Visitors interact with published work, not with creator's workspace.
- **Build-time privacy**: Private content never exposed (database query filters `WHERE public = 1`).

## Related Specs

- 001-idea-space-explorer (Create mode features, Show mode presentation)
- 005-microblog-chronological-view (static chronological feed)
- 010-multi-type-creative-work (public flag determines visibility)

## Related ADRs

- ADR-002-static-only-deployment (production is pure static HTML/CSS/JS)
- ADR-003-local-dev-only-private-features (Create mode features run only in local dev)
- ADR-007-foundation-architecture (establishes Create/Show mode terminology)
