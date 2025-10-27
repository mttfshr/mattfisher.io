# ADR-003: Local Development Only for Private Features

**Date**: October 20, 2025  
**Status**: Accepted  
**Context**: mattfisher.io has private features (Studio, content management) and public features (Gallery, Workbook, Microblog).

## Decision

Private/dynamic features (Studio, editing, management) run **only in local development environment**. No authentication or access control deployed to production. Production site (Gallery, static views) is read-only and public.

## Rationale

1. **Simplicity**: No need to build auth systems, secure credentials in production, or manage user sessions.
2. **Separation of Concerns**: Private tooling (Studio) is completely separate from public presentation (Gallery).
3. **Architectural Alignment**: Matches static-only production deployment. Dynamic features don't need to be in production.
4. **Security**: Private data (all pins, relationships, Studio) never exposed to production. Zero risk of accidental data leaks.
5. **User Model**: Site owner doesn't need to authenticate to their own local machine. Traditional auth systems don't fit this model.

## Consequences

- **Studio runs locally only**: Users cannot access Studio from deployed site. Only available during local development.
- **No production editing**: All content modifications happen locally, then pushed to production via build/deploy.
- **Clear public/private**: Everything in deployed Gallery is intentionally public. Everything private stays in local dev.
- **OAuth workflows local**: Social bookmark sync (spec 002) uses OAuth locally. Credentials never leave dev machine.
- **R2 uploads local**: Large media uploads (spec 004) triggered from local dev. Production serves pre-uploaded files.

## Related Specs

- 001-idea-space-explorer (Studio is dev-only, Gallery is public)
- 002-social-bookmark-sync (OAuth flows run locally)
- 004-nas-media-workflow (uploads triggered from local dev)

## Related ADRs

- ADR-001-single-user-architecture (supports local-only editing)
- ADR-002-static-only-deployment (public site is static, no runtime features)
- ADR-007-foundation-architecture (establishes Create mode/Show mode terminology)
