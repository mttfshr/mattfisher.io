# ADR-002: Static-Only Production Deployment

**Date**: October 20, 2025  
**Status**: Accepted  
**Context**: mattfisher.io is deployed via GitHub Actions to Cloudflare as a static site.

## Decision

Production deployment is **pure static HTML/CSS/JS** with no server-side logic, runtime database, or authentication required.

## Rationale

1. **Performance & Reliability**: Static sites are fast, reliable, and globally distributed via CDN.
2. **Zero Operational Overhead**: No servers to maintain, no databases to manage, no runtime dependencies.
3. **Build-Time Processing**: All dynamic features (data processing, organization, layout generation) happen at build time, not runtime.
4. **Cost Effective**: Cloudflare Pages free tier sufficient for static content.
5. **Security**: No attack surface from server-side code or databases. Content is public and immutable after deployment.

## Consequences

- **All dynamics are dev-time**: Studio features (spatial canvas, theme management, etc.) run locally in development. Gallery is generated at build time.
- **No live data**: Gallery content reflects the state at last build. Changes require rebuild/redeploy.
- **No real-time features**: No live search, live collaboration, or dynamic updates. Not needed for use case.
- **Build as deployment**: Every change requires local editing → rebuild → deploy. No production editing workflows.
- **Data in repo or R2**: Pin data and content stored in repository (as markdown/JSON) or Cloudflare R2 (for large media). No runtime database.

## Related Specs

- 003-external-media-strategy (external image URLs, no local media storage)
- 004-nas-media-workflow (media files stored on Cloudflare R2, not in repo)

## Related ADRs

- ADR-001-single-user-architecture (supports single-user local editing model)
- ADR-006-storage-architecture (SQLite database, JSON exports for version control)
- ADR-007-foundation-architecture (build-time processing aligns with foundation approach)
