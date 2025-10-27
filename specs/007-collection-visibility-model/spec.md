# Feature Specification: Collection Visibility Model

**Feature Branch**: `007-collection-visibility-model`
**Created**: 2025-10-21
**Updated**: 2025-10-26
**Status**: Draft
**Input**: User description: "I want to clarify context for 001. the idea space explorer is intended as a visual device for both me and the site visitor. The spatialized presentation of ideas is an important one. The boundary between public and private isn't about presentation style, it's probably more about items that have been tagged/organized into themes or collections that have been made public, like pinterest board visibility. I think let's not call the spaces Studio and Gallery, since that implies Gallery items are more finished and Studio ones are less interesting. I think it's more about presenting collections of items. The idea space explorer and some other type of collection presentation should both be available whether I am working in dev mode to assemble, think, and write or whether it is a read only presentation in the built website"

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)
- Implementation Roadmap: [/IMPLEMENTATION-ROADMAP.md](../../IMPLEMENTATION-ROADMAP.md)

**Tables Created**: 
- `collections` (creates/owns) - Tag-based groupings with visibility control

**Depends On**: 
- Spec 010 (Multi-Type Creative Work) - uses items table for collection membership

**Depended On By**:
- Spec 001 (Idea-Space Explorer) - positions items within collections
- Spec 012 (Workbook View) - displays collections
- Spec 013 (Collection-Based Navigation) - navigates between collections

**Architectural Pattern**: 
- Tag-based collections (saved searches with boolean tag queries)
- Build-time privacy (filter WHERE public = 1 at build time)

**Related ADRs**: 
- ADR-006 (Storage Architecture - SQLite + JSON)
- ADR-007 (Foundation Architecture - establishes Tier 0)
- ADR-009 (Content Organization - database-first approach)

---

## Clarifications

### Session 2025-10-22

- Q: How should collections be stored in the database? → A: Collections are tag-based - they are tag groups (not separate table entities)
- Q: How is public/private visibility controlled for tag-based collections? → A: Collections defined in config/metadata with tag query rules - collection definition controls visibility (no per-item public tag needed)
- Q: How is a collection (tag group) defined? → A: Tag groups defined in config/metadata (e.g., "Jazz collection = items with #music AND #jazz")
- Q: Where is collection configuration/metadata stored (name, tag rules, visibility)? → A: Configuration file (JSON/YAML) in dev environment
- Q: What happens when a visitor tries to access a URL for a private collection? → A: No URLs exist for private collections - pages are generated at build time only for public collections

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Author Creates and Organizes Collections (Priority: P1)

As the site author, I can create collections of idea items, tag and organize them into thematic groupings, and control which collections are visible to the public, similar to how Pinterest boards can be private or public.

**Why this priority**: The collection-based organization model is fundamental to how content is curated and published. Without this, there's no mechanism to organize or control visibility of ideas.

**Independent Test**: Can be fully tested in dev mode by creating collections, adding items, tagging them with themes, and toggling visibility settings. Delivers the core content organization capability.

**Acceptance Scenarios**:

1. **Given** I am working in dev mode, **When** I create a new collection and add idea items to it, **Then** the collection persists and displays its items in the spatial explorer view
2. **Given** I have created a collection, **When** I tag items with themes or organize them into sub-groupings, **Then** the organizational structure is maintained and reflected in both explorer and alternative presentation views
3. **Given** I have multiple collections, **When** I set a collection's visibility to "public" (like making a Pinterest board public), **Then** that collection becomes visible in the production build while private collections remain hidden
4. **Given** I am organizing ideas, **When** I use the spatial explorer in dev mode, **Then** I can see the same spatial presentation interface that visitors will see for public collections

---

### User Story 2 - Visitors Explore Public Collections Spatially (Priority: P2)

Site visitors can navigate and explore public collections using the spatial explorer interface, discovering ideas through their spatial arrangement and thematic organization.

**Why this priority**: The spatialized presentation is the distinctive interaction model that makes idea exploration engaging and valuable for visitors. It's the primary public-facing feature.

**Independent Test**: Can be tested by viewing published collections in the production site, navigating through the spatial interface, and confirming that only public collections are accessible. Delivers visitor value independently of authoring features.

**Acceptance Scenarios**:

1. **Given** a visitor arrives at the site, **When** they access the idea space explorer, **Then** they see only collections marked as public with the same spatial presentation used in dev mode
2. **Given** a visitor is viewing a public collection, **When** they navigate through the spatial interface, **Then** they can explore ideas through their spatial relationships and discover thematic connections
3. **Given** multiple public collections exist, **When** a visitor explores, **Then** they can distinguish between different collections without terminology suggesting quality differences (no "Studio" vs "Gallery" language)
4. **Given** a visitor explores a public collection, **When** viewing items, **Then** the presentation maintains spatial context and doesn't shift to a different presentation style based on public/private status

---

### User Story 3 - Dual-Mode Presentation Access (Priority: P3)

Both the spatial explorer and alternative collection presentation views are available in dev mode (for authoring and thinking) and production mode (for visitor consumption), maintaining consistency across contexts.

**Why this priority**: Having the same presentation tools in both modes ensures the author can preview exactly what visitors will experience and use the same tools for personal thinking and public presentation.

**Independent Test**: Can be tested by switching between dev and production modes and confirming that both spatial explorer and alternative presentation views work identically in each context. Delivers authoring-preview consistency.

**Acceptance Scenarios**:

1. **Given** I am in dev mode, **When** I view my collections, **Then** I have access to both the spatial explorer and other collection presentation styles
2. **Given** a visitor is viewing public collections in production, **When** they explore, **Then** they have access to the same presentation options (spatial explorer and alternative views) that I use in dev mode
3. **Given** I am working with private collections in dev mode, **When** I switch presentation styles, **Then** the same content is viewable through different lenses (spatial, list, grid, etc.) without losing organizational context
4. **Given** a public collection is published, **When** visitors view it, **Then** the presentation fidelity matches what I see in dev mode preview

---

### Edge Cases

- **Public collections with cross-references**: If a public collection's items reference other items (via relationships/links), those referenced items appear if they match the collection's tag query, otherwise references may point to non-existent pages in production
- **Empty tag queries**: Collections with tag rules that match zero items display as empty collections in both dev and production
- **Private collection URLs**: No URLs exist for private collections - build process generates pages only for collections marked public in config file
- How does the spatial explorer adapt when a collection has only 1-2 items versus dozens of items?
- **Removed items**: When items are removed (deleted or tags changed so they no longer match collection query), production rebuild reflects changes - existing visitor bookmarks may 404
- **Partial tag coverage**: Collections defined by tag queries automatically include all items matching the query - no concept of "partially organized" (items either match tags or don't)

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST support defining collections in a configuration file (JSON/YAML) with name, slug, tag query rules, visibility, and description
- **FR-002**: Collections MUST have a `visibility` field (`public` or `private`) that controls whether they appear in production builds
- **FR-003**: Collections MUST be virtual groupings generated by querying items table using tag rules from config (not separate database entities)
- **FR-004**: Items MUST store tags in JSON `data.tags` array to enable tag-based collection membership
- **FR-005**: Tag queries MUST support operators (AND, OR) to define complex collection rules (e.g., items with #music AND #jazz)
- **FR-006**: Build process MUST read collections config, query items by tags, and generate static pages only for `visibility: public` collections
- **FR-007**: Dev mode MUST display all collections (public and private) by querying all config entries
- **FR-008**: Production mode MUST display only public collections - private collections have no URLs or generated pages
- **FR-009**: Spatial explorer presentation MUST be available for viewing collections in both dev mode and production mode
- **FR-010**: Alternative collection presentation styles MUST be available in both dev mode and production mode alongside spatial explorer
- **FR-011**: Spatial presentation MUST NOT use terminology that implies quality or finish levels (avoid "Studio" vs "Gallery" language)
- **FR-012**: The same collection MUST be viewable through multiple presentation lenses (spatial, alternative formats) by querying the same tag rules
- **FR-013**: Author MUST be able to preview public collections in dev mode exactly as visitors will see them in production

### Key Entities

**Storage**: Collections defined in configuration file (JSON/YAML), items stored in SQLite with tags (per ADR-006)

- **Collection Definition**: Stored in config file (e.g., `collections.yaml`) in dev environment. Each definition includes:
  - `name`: Display name for the collection
  - `slug`: URL-safe identifier for routing
  - `tagQuery`: Tag matching rules (e.g., `{ tags: ['#music', '#jazz'], operator: 'AND' }`)
  - `visibility`: `public` or `private`
  - `description`: Optional collection description

  Example config:
  ```yaml
  collections:
    - name: "Jazz Explorations"
      slug: "jazz"
      tagQuery:
        tags: ['#music', '#jazz']
        operator: AND
      visibility: public
      description: "Exploring jazz music and artists"

    - name: "Personal Notes"
      slug: "notes"
      tagQuery:
        tags: ['#notes']
        operator: AND
      visibility: private
  ```

- **Collection (Runtime)**: Virtual grouping dynamically generated by querying items table with tag rules from config. Not stored as a separate database entity - exists only as the result of tag queries.

- **Item**: Individual content piece stored in SQLite with tags in JSON `data` column. Can appear in multiple collections if tags match multiple collection queries.

- **Tag**: Organizational label stored in item's JSON `data.tags` array. Used by collection tag queries to determine collection membership.

- **Build Process**: Reads collections config, queries items by tags, generates static pages only for collections marked `visibility: public`

- **Presentation Mode**:
  - **Dev mode**: All collections visible (queries all config entries)
  - **Production mode**: Only public collections (build generates pages for `visibility: public` only)

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Author can create, organize, and toggle visibility of collections in under 5 minutes per collection
- **SC-002**: Visitors can distinguish between different public collections without confusion about content quality or finish status
- **SC-003**: The spatial explorer presentation is visually and functionally identical between dev mode preview and production visitor experience
- **SC-004**: 90% of collection organizational changes (adding items, tagging, reorganizing) are immediately reflected in both spatial and alternative presentation views
- **SC-005**: Private collections remain inaccessible to visitors even when directly linked (no leakage of private content URLs)

## Assumptions

- **Collections config file**: Stored in dev environment (e.g., `config/collections.yaml`), version-controlled, manually edited by author
- **Tag-based membership**: Collections are virtual - items belong to collections by matching tag queries, not by explicit assignment
- **Items storage**: Items stored in SQLite with tags in JSON `data` column (per ADR-006)
- **Build-time filtering**: Static site generator reads collections config at build time, queries items by tags, generates pages only for `visibility: public` collections
- The spatial explorer visualization is already defined or will be specified in a separate feature (this spec focuses on the collection/visibility model)
- Items can be organized spatially through positioning metadata (coordinates, relationships, or similar structure)
- Dev mode and production mode are distinct build/deployment contexts with different visibility rules
- Collections can contain items regardless of those items' individual completion or polish status
- Alternative presentation views beyond spatial explorer are desirable but the specific types aren't mandated here

## Dependencies

- **SQLite database** with items tables (pins, bookmarks, posts) containing tags in JSON `data` column (per ADR-006)
- **Collections config file** (JSON/YAML format) in dev environment for defining collection metadata and tag queries
- **Build process** that reads config, queries SQLite by tags, generates static pages for public collections only
- **Dev mode vs production mode** build/deployment infrastructure with different visibility filtering
- **Spatial explorer UI component** (visualization and interaction layer)
- **Tag query engine** to evaluate tag matching rules (AND, OR operators)

## Out of Scope

- Specific design or interaction patterns for the spatial explorer visualization (separate feature)
- Collaboration features (multiple authors, shared collections, commenting)
- Versioning or history tracking for collections
- Analytics or visitor tracking within collections
- Search or filtering capabilities within collections
- Social sharing or embedding of individual collections
- Granular item-level visibility control (visibility is collection-based only)
