# Feature Specification: Workbook View

**Feature Branch**: `012-workbook-view`
**Created**: 2025-10-26
**Status**: Draft - Needs Clarification
**Input**: User description: "We should describe the workbook view. It is a complement to the idea-space explorer and is a folio style view for collections. Whereas for a given collection the idea-space explorer shows associated pins, log entries and notes, the workbook view only shows my digital media files in that collection. It does not show pins, log entries or notes. Users should be able to switch back and forth between idea-space explorer and workbook views for a given collection.  The view is a full screen viewer with minimal distraction onscreen and visitors can access item metadata and view switcher by way of a minimal icon set placed out of the way at top or bottom of screen. The viewer acts as an embedded player so videos autoplay, sound files play, etc. It is similar to a full page slider with <-- and --> navigation that pages through my media content in reverse chronological order.The workbook view is the supports all the media described in spec 010-multi-type-creative-work and is the primary way to view collections when veiwing just my work."

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)
- Implementation Roadmap: [/IMPLEMENTATION-ROADMAP.md](../../IMPLEMENTATION-ROADMAP.md)

**Tables Used**: 
- `items` (uses) - Filters by creative work types (video, image, sound, interactive)
- `collections` (uses) - Provides collection context for filtering

**Depends On**: 
- Spec 010 (Multi-Type Creative Work) - provides items table
- Spec 007 (Collection Visibility Model) - provides collections table
- Spec 001 (Idea-Space Explorer) - companion view for same collections

**Depended On By**: None (presentation layer)

**Architectural Pattern**: 
- Type-driven polymorphism (filters for creative work types only)
- Build-time privacy (only public items/collections)
- Full-screen presentation slider

**Related ADRs**: 
- ADR-006 (Storage Architecture)
- ADR-007 (Foundation Architecture)
- ADR-008 (Canonical URLs + context)

---

**NEEDS CLARIFICATION**: What happens in the item path when an item belongs to multiple collections? Especially for sharing links, is there a canonical item URL? Are we able to show collections without relying on URL structure alone? ie is there a way to pass collection context in the UI without it being in the URL so individual items can be displayed in collections withough needing to rewrite their urls or duplicate urls? When switching between idea-space explorer and workbook views, how is the current item maintained if the URL structure is different? What opens with a direct link to an item URL? Is that a separate item detail page or the workbook view? If the latter, how is collection context handled in the URL if an item belongs to multiple collections?