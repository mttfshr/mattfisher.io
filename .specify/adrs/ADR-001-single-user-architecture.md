# ADR-001: Single-User Architecture

**Date**: October 20, 2025  
**Status**: Accepted  
**Context**: mattfisher.io is a personal website for site owner's creative work and idea exploration.

## Decision

The system is designed exclusively for **single-user operation**. The site owner is the only user with access to private features (Studio). No multi-user support, user management, or collaborative features are needed.

## Rationale

1. **Scope Control**: Single-user architecture keeps system simple and focused. No user authentication, permissions, or access control layers required.
2. **Personal Use Case**: This is a personal website and idea-space explorer. The creator doesn't need to share private thinking or collaboration features.
3. **Deployment Simplicity**: No backend user database or auth system needed. Reduces complexity and deployment requirements.
4. **Public/Private Clear**: Studio (private) runs locally in development. Gallery (public) is static and read-only. Clear separation of concerns.

## Consequences

- **No multi-user support**: Cannot share Studio access or add collaborators
- **No user management**: No signup, login, or password reset workflows (except local dev if authentication is added)
- **Simpler architecture**: Reduces backend complexity, API surface, and security considerations
- **Local-only feature set**: All dynamic features (Studio, editing, management) are development-time only

## Related Specs

- 001-idea-space-explorer (explicit single-user assumption)
- 002-social-bookmark-sync (single developer manages syncs)
- 004-nas-media-workflow (single developer uploads media)

## Related ADRs

- ADR-007-foundation-architecture (single-user aligns with Create/Show mode separation)
