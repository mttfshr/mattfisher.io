# ADR-004: Content Folder Structure & Mapping

**Date**: October 20, 2025  
**Status**: Superseded by ADR-009  
**Superseded Date**: October 26, 2025  
**Context**: mattfisher.io organizes content in VitePress folders by type (log/, notes/, pins/, workbook/).

> ⚠️ **SUPERSEDED**: This ADR described folder-based content organization. With the adoption of SQLite database architecture (ADR-006, ADR-007), content is now organized in database tables with type-driven polymorphism. See **ADR-009** for current content organization approach.

## Decision

Content folder structure maps to different interfaces and purposes:

| Folder | Purpose | Public View | Private Features |
|--------|---------|-------------|------------------|
| **log/** | Short microblog-style updates | Microblog feed (chronological) | Studio can reference |
| **notes/** | Long-form writings, updated after posting | Microblog feed (chronological) + individual note pages | Studio can reference |
| **pins/** | Bookmarked/saved content links | Gallery (curated via themes) + Microblog (chronological) | Studio spatial canvas + themes |
| **workbook/** | Digital creative work (projects, videos) | Gallery (primary portfolio view) + Microblog (chronological) | Studio can reference |

## Rationale

1. **Clear Organization**: Each folder has a specific content type and purpose. No ambiguity.
2. **Multiple Views**: Same content can appear in multiple contexts (e.g., pins in Gallery by theme, but also chronologically in Microblog).
3. **Progressive Disclosure**: Visitor can explore via preferred interface (Gallery for curated work, Microblog for timeline, Workbook for projects).
4. **Mixed Chronological**: Microblog combines log/ + notes/ entries chronologically, providing a timeline view that Gallery doesn't.
5. **Studio Awareness**: Private Studio can see all content and organize spatially, independent of public folder structure.

## Consequences

- **Content in Multiple Places**: Pins appear both in Gallery (organized by theme) and Microblog (chronological).
- **No Hierarchical Organization**: Folders are simple content sources, not hierarchical navigation. Organization happens via themes/tags/layout, not folder depth.
- **Build-Time Organization**: VitePress build process organizes content into different views based on type and frontmatter metadata. Source folder structure is simple.
- **Microblog is Aggregate**: Microblog view is not a separate content folder—it's an organizational view combining log/ and notes/ chronologically.

## Content Type Definitions

**log/** (Microblog Posts)
- Short updates (140-500 characters typically)
- Dated entries, optional title
- Can include thoughts, links, observations
- No extensive editing expected after posting (but possible)
- Appears in: Microblog feed

**notes/** (Long-Form Content)
- Longer writings (1000+ words typical)
- Title required, can be updated/modified after posting
- Comprehensive thoughts, guides, essays
- Subject to revision and refinement
- Appears in: Microblog feed + individual note pages

**pins/** (Bookmarked Ideas)
- Links to external content + personal notes
- Part of idea-space exploration (Studio spatial canvas)
- Organized by tags and relationships
- Curated into themes for Gallery
- Appears in: Gallery (by theme) + Microblog (chronological) + Studio (spatial)

**workbook/** (Creative Work)
- Original projects, videos, finished work
- Typically associated with media (video links, galleries)
- Portfolio pieces
- Can reference pins/ideas that influenced them
- Appears in: Gallery (primary view) + Microblog (chronological)

## Related Specs

- 001-idea-space-explorer (pins folder structure, themes, Gallery display)
- 005-microblog-chronological-view (log/ + notes/ combined chronologically)

## Related ADRs

- ADR-002-static-only-deployment (content organized at build time)
- ADR-003-local-dev-only-private-features (Studio sees all content, independent of public organization)
