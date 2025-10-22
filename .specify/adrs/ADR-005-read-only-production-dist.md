# ADR-005: Read-Only Production Dist

**Date**: October 20, 2025  
**Status**: Accepted  
**Context**: mattfisher.io production deployment is static and doesn't require login. Question: What does "read-only" mean for the dist build?

## Decision

Production `dist/` build is completely **read-only and requires no authentication**. All interactive features that modify state (editing, organizing, theme creation) are development-time only and do not exist in production.

## Rationale

1. **Matches Static Deployment**: Static sites are inherently read-only. No runtime logic to support state changes.
2. **Clear Boundary**: Production is presentation layer only. No data modification, no personal workspaces, no editing.
3. **Public by Default**: Everything in dist/ is public. No login means no access control is needed or wanted.
4. **Aligns with Use Case**: Site owner doesn't need to edit from production. Local development + build/deploy workflow is fine.

## What This Means

**Production dist/ contains:**
- Gallery (video showcase with related ideas)
- Workbook (portfolio of digital work)
- Notes (long-form writings)
- Log (microblog entries, chronological)
- Pins (curated bookmarks by theme, chronological)
- Static pages (about, etc.)

**Production dist/ does NOT contain:**
- Studio interface (spatial canvas, editing, theme management)
- Content editing tools
- Authentication/login flows
- Data export/import functions
- Search with canvas navigation (Studio-only)

**All interactive features** (adding pins, editing themes, organizing spatially, exporting data) run locally in development environment only.

## Consequences

- **No "save" from production**: Visitors see immutable content snapshot. Changes require rebuild and redeploy.
- **No visitor collaboration**: Gallery is view-only. Visitors cannot add notes, bookmark, or organize content.
- **Zero authentication overhead**: No passwords, tokens, or sessions to manage in production.
- **Clean separation**: Visitors interact with published work, not with creator's workspace.

## Related Specs

- 001-idea-space-explorer (Studio is dev-only, Gallery is static)
- 005-microblog-chronological-view (static chronological feed, no editing)

## Related ADRs

- ADR-002-static-only-deployment (production is pure static HTML/CSS/JS)
- ADR-003-local-dev-only-private-features (private features run only in local dev)
