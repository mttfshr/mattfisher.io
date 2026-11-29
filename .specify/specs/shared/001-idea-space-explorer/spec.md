# Feature Specification: Idea-Space Explorer

**Feature Branch**: `001-idea-space-explorer`
**Created**: 2025-10-23
**Updated**: 2025-10-31 (Phases 3-8 Complete)
**Status**: Core Canvas Implementation Complete
**Implementation Status**:
- ✅ Phase 3: Basic spatial positioning with drag & drop
- ✅ Phase 4: Item resizing and detail overlays
- ✅ Phase 5: Search functionality
- ✅ Phase 6: Enhanced item details with metadata
- ✅ Phase 8: Keyboard shortcuts and undo/redo
- 📋 Remaining: Export/import system (Phase 9)
**Input**: User description: "A spatial canvas tool for exploration with dual interfaces for tagged content, which we'll call 'ideas': 1. Create mode (private) for infinite canvas spatial organization where I can arrange thumbnails representing any/all ideas from the site. 2. Show mode (public) for showcasing select collections and their spatial relationships. Ideas includes: pins (bookmarks), workbook items (my digital creations), log items (microblog entires), and notes (longer form writing). Given the high number of ideas and their ability to be organized spatially in different ways relative to membership in multiple collections, it's impractical to apply the idea-space explorer to the entire global set of ideas in the same view. The idea-space explorer is intended as a way to organize ideas spatially WITHIN a tag set or collection only. In the idea-space creator ideas are represented by thumbnails and/or icons. No playable video or media embeds in this view. Thumbnails act as links that open a lightbox-style viewer/player or item preview. The idea-space explorer is not where items are created. From within the explorer there is an admin overlay button in Create mode that allows for redirect to item creation. In the idea-space explorer view, the visual distinction between my work and the work of others (eg pins) should be subtle but clear. Private collections do not appear in Show mode. They are excluded at build time and are not built into the static site at all."

---

## System Context

**Foundation Documents** (Authoritative):
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)
- Implementation Roadmap: [/IMPLEMENTATION-ROADMAP.md](../../IMPLEMENTATION-ROADMAP.md)

**Tables This Spec Creates/Owns**: 
- `collection_positions` - Spatial X/Y coordinates per item per collection
- `items_fts` - Full-text search index for items

**Tables This Spec Uses** (Already Exist):
- `items` - Created/owned by Spec 010 (all content types)
- `collections` - Created/owned by Spec 007 (tag-based groupings)

**Dependencies** (✅ = Complete): 
- ✅ Spec 010 (Multi-Type Creative Work) - Provides items table, all item types, admin overlay pattern
- ✅ Spec 007 (Collection Visibility Model) - Provides collections table, collectionService.js, tag query engine, collection management UI, public/private filtering

**What's Already Built**:
- ✅ Items table with 8 content types (video, image, sound, interactive, post, note, pin, log)
- ✅ Collections table with tag queries (JSON AST format)
- ✅ collectionService.js with evaluateTagQuery(), validateTagQueryAST(), getItemsByTagQuery()
- ✅ CollectionManager.vue component (create/edit collections UI)
- ✅ TagQueryBuilder.vue component (visual boolean query builder)
- ✅ Collection data loaders and dynamic routes (/collections/[slug])
- ✅ Public/private visibility filtering at build time

**What This Spec Adds**:
- 🆕 Spatial positioning (collection_positions table)
- 🆕 Full-text search (items_fts table)
- 🆕 Infinite canvas UI (IdeaSpaceCanvas.vue)
- 🆕 Spatial service layer (spatialService.js)
- 🆕 Search service layer (searchService.js)
- 🆕 Read-only spatial viewer for Show mode (IdeaSpaceViewer.vue)
- 🆕 Export/import system (exportService.js)

**Depended On By**:
- None - This adds spatial capabilities to existing collection system

**Architectural Pattern**: 
- VitePress structure: `docs/.vitepress/services/` and `docs/.vitepress/components/`
- Spatial metaphor (X/Y positioning on infinite canvas)
- Admin overlay (conditional UI in Create mode from Spec 010)
- Integration with existing collectionService (from Spec 007)

**Related ADRs**: 
- ADR-006 (Storage Architecture - SQLite for positions)
- ADR-007 (Foundation Architecture - Tier 1 spatial layer)

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Spatial Idea Arrangement (Priority: P1)

As site owner, I need to arrange ideas spatially on an infinite canvas, so that I can understand connections through proximity and visual clustering rather than hierarchical folders or tags alone.

**Why this priority**: This is the core value proposition—spatial thinking for idea exploration. Without this, the tool is just another bookmark manager. This story alone delivers the primary differentiator and provides immediate value for personal research workflows.

**Independent Test**: Can be fully tested by creating a collection with 20+ ideas, dragging them to different positions on a canvas, panning/zooming to navigate, and verifying positions persist after page refresh. 

**Acceptance Scenarios**:

1. **Given** I have ideas I want to organize and a contextual idea-space (tag or collection) that displays the ideas, **When** I tag a new idea to belong to the set, **Then** the idea appears on the canvas and I can drag it to any position
2. **Given** I have ideas scattered across the canvas, **When** I drag ideas near related ideas, **Then** I can visually cluster related concepts by proximity
3. **Given** I have arranged ideas spatially, **When** I pan and zoom the canvas, **Then** I can navigate smoothly through my idea space without lag (60fps with 2000+ ideas)
4. **Given** I have positioned ideas deliberately, **When** I close and reopen the workspace in Create mode, **Then** all idea positions are preserved exactly as I left them

---

### User Story 2 - Collection-Based Organization (Priority: P2)

As site owner, I need to create collections that group related ideas using tag-based rules, so that I can organize my idea space into coherent explorations without manual duplication.

**Why this priority**: Enables working with subsets of ideas without losing the full idea space. Provides the scaffolding for public/private separation (collections can be public or private).
**Independent Test**: Can be fully tested by creating a collection with tag rules (e.g., "must have #music AND #synthesis"), auto-populating it with matching ideas, and verifying the spatial canvas shows only theme ideas. Theme visibility (public/private) can be toggled and tested independently.

**Acceptance Scenarios**:

1. **Given** I have content tagged with various topics, **When** I create a collection with tag rules (e.g., must have #music, any of #jazz or #synthesis), **Then** the system auto-populates the collection with matching ideas
2. **Given** I have multiple collections representing different research areas, **When** I switch between collections, **Then** the canvas shows only ideas belonging to the selected collection with their saved positions
3. **Given** I want to curate a public-facing collection, **When** I mark a collection as "public", **Then** it becomes available for Show mode while private collections remain hidden
4. **Given** I add or remove tags from ideas, **When** I refresh a collection with tag rules, **Then** the collection auto-updates to include/exclude ideas based on current tags

---

### User Story 3 - Creative Work Showcase (Priority: P3)

As a creative professional sharing my work publicly, I need to display media and digital content with contextual links to related idea pins, so that viewers understand the research and inspiration behind each creative piece.

**Why this priority**: Enables the Show mode interface—showcasing creative output with contextual connections to the idea space. This is the public-facing value: not just sharing work, but sharing the thinking behind it. Lower priority than core Create mode functionality.

**Independent Test**: Can be fully tested by adding a video with Vimeo ID, linking it to 3-5 related ideas from public collections, marking the video as public, and verifying it appears in the Show mode build with clickable links to related ideas. No Create mode canvas interaction required for this test.

**Acceptance Scenarios**:

1. **Given** I have created a video and want to share it publicly, **When** I add a video entry with a Vimeo ID and mark it public, **Then** the video appears in the Show mode as a thumbnail with link to embedded player
2. **Given** I want to provide context for my creative work, **When** I link a video to related ideas from my research, **Then** the Show mode video page shows those ideas as related ideas with thumbnails and titles
3. **Given** I have videos linked to ideas, **When** viewers click a related idea, **Then** they navigate to a page showing that idea's details (only if it's in a public collection)
4. **Given** I want to control visibility, **When** I mark a collection as private by removing its 'public' tag, **Then** it does not appear in the Show mode build but remains accessible in the Create mode

---

### User Story 4 - Search and Discovery (Priority: P4)

As a user managing thousands of ideas, I need to search across titles, tags, and notes, so that I can quickly find specific ideas without manually scanning the entire canvas.

**Why this priority**: Essential for scale—once you have 4000+ ideas, visual browsing alone becomes insufficient. However, search is a supporting feature; the core value is spatial arrangement and thematic organization. Can be added after core workflows are functional.

**Independent Test**: Can be fully tested by creating 50+ ideas with varied titles, tags, and notes, then searching for specific keywords and verifying results appear instantly (<500ms) with highlighted matches. Search works in Create mode only.

**Acceptance Scenarios**:

1. **Given** I have a large collection of ideas, **When** I search for a keyword in the search bar, **Then** the system returns matching ideas (title, tags, or notes) within 500ms
2. **Given** I want to narrow search results, **When** I filter by tag or theme, **Then** the search only returns ideas matching both the keyword and filter criteria
3. **Given** I find an idea via search, **When** I click the result, **Then** the canvas pans to that idea's location in Create mode

---

### User Story 5 - Data Ownership and Portability (Priority: P5)

As a user concerned about data ownership, I need to export my entire idea space as human-readable JSON and re-import it later, so that I own my data completely and can migrate to other tools if needed.

**Why this priority**: Critical for trust and constitutional compliance (Principle I: Portability First), but users rarely export until they have substantial data invested. Can be implemented after core workflows are mature and there's data worth exporting.

**Independent Test**: Can be fully tested by creating 100+ ideas across multiple themes, exporting to JSON file, clearing the database, then re-importing and verifying all ideas, themes, positions, tags, and videos are restored exactly. No other functionality required for this test.

**Acceptance Scenarios**:

1. **Given** I have built a substantial idea space with ideas, and collections, **When** I trigger an export, **Then** the system generates a JSON file containing all my data in under 10 seconds (for 2000 ideas)
2. **Given** I have exported my data, **When** I open the export file in a text editor, **Then** I can read and understand the structure (human-readable JSON with clear schema)
3. **Given** I want to restore my data or migrate to a new installation, **When** I import the JSON file, **Then** the system reconstructs my complete workspace including all spatial positions, theme configurations, and relationships
4. **Given** I export data including private and public items, **When** I inspect the export, **Then** it includes visibility flags so I can selectively publish or maintain privacy boundaries

---

### Edge Cases

- What happens when an idea is dragged outside the visible canvas boundary? (Canvas should auto-extend; no arbitrary limits on workspace size)
- What happens when multiple ideas overlap at the exact same position? (Ideas have z-index ordering; user can drag to reorder; visual indicator shows stacking)
- What happens when a theme has no matching ideas (tag rules match zero items)? (Theme displays as empty with message prompting user to adjust tag rules or add matching ideas)
- What happens when an idea's source URL returns 404 or is broken? (Idea remains functional with broken link indicator; thumbnail fails gracefully to placeholder; user can update URL manually)
- What happens when exporting a very large dataset (5000+ ideas)? (Export streams to file progressively; user sees progress indicator; completes within 15 seconds per success criteria)
- What happens when a user tries to access a private theme or video in Show mode? (404 or not listed; privacy enforced at build time, not just UI hiding)
- What happens when search returns 500+ results? (Results paginated or limited to top 100 most relevant; user can refine search with filters)

## Requirements *(mandatory)*

### Functional Requirements

#### Spatial Canvas (User Story 1)

- **FR-001**: System MUST provide an infinite canvas interface where users can freely position ideas anywhere in 2D space
- **FR-002**: System MUST allow users to drag ideas to reposition them with smooth visual feedback
- **FR-003**: System MUST persist idea positions so spatial arrangements survive page refresh and app restart
- **FR-004**: System MUST support pan and zoom navigation on the canvas with mouse/trackpad gestures (click-and-drag background)
- **FR-005**: System MUST maintain 60fps rendering performance with 2000+ ideas visible simultaneously
- **FR-006**: System MUST allow users to resize individual idea thumbnails by dragging corner handles
- **FR-007**: System MUST persist thumbnail size per item per collection (same item can have different sizes in different collections)
- **FR-008**: System MUST provide a re-center button that centers viewport on all items in the current collection
- **FR-009**: When user clicks on a thumbnail, system MUST expand it to show:
  - List of all collections the item belongs to (with click-to-navigate)
  - For pins: External link icon to visit source URL
  - For own work/writing: Expand icon to open item detail page
- **FR-010**: Thumbnail detail overlay MUST be dismissible (click outside, ESC key, or close button)
- **FR-011**: Clicking a collection name in the detail overlay MUST navigate to that collection's canvas view
#### Theme/Collection Management (User Story 2)

- **FR-012**: Users MUST be able to create collections with tag-based rules
- **FR-013**: System MUST default new collections to "private" visibility
- **FR-014**: Users MUST be able to define tag-based rules for collections using "must have", "any of", "not" logic
- **FR-015**: System MUST auto-populate collections with ideas matching tag rules when rules are applied
- **FR-016**: Users MUST be able to manually add ideas to collections regardless of tag rules
- **FR-017**: Users MUST be able to remove ideas from collections without deleting the idea itself
- **FR-019**: System MUST allow a single idea to exist in multiple collections with different spatial positions
- **FR-020**: System MUST save viewport state (pan/zoom position) per collection
#### Public/Private Separation (User Story 3)

- **FR-021**: System MUST maintain separate interfaces: Create mode (private, development mode) and Show mode (public, static build)
- **FR-022**: System MUST show all ideas and collections in Create mode regardless of visibility
- **FR-023**: System MUST show only public collections and their ideas in Show mode
- **FR-024**: System MUST enforce privacy at data query level (WHERE visibility = 'public'), not just UI filtering
- **FR-025**: System MUST never expose private idea notes, private collections, or private videos in Show mode build

#### Search Functionality (User Story 4)

- **FR-026**: Users MUST be able to search ideas by title, tags, or notes content
- **FR-027**: Search MUST return results in under 500ms for datasets up to 2000 ideas

#### Export/Import (User Story 5)

- **FR-036**: Users MUST be able to export complete dataset (ideas, collections, positions, tags, videos) to JSON file
- **FR-037**: Export format MUST be human-readable JSON with clear schema documentation
- **FR-038**: Export MUST include all data needed to reconstruct exact workspace state (positions, visibility, relationships)
- **FR-039**: Users MUST be able to import previously exported JSON to restore workspace
- **FR-040**: Import MUST validate JSON structure and report errors for corrupted data

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create and spatially arrange 100+ ideas within 15 minutes of first using Create mode

- **SC-002**: Canvas maintains smooth interaction (60fps) with 2000+ ideas visible simultaneously during pan, zoom, and drag operations

- **SC-003**: Users can export their complete workspace (2000 ideas, 20 collections, 10 videos) in under 10 seconds, and import completes in under 15 seconds
- **SC-004**: Search returns results in under 500ms for queries across 2000 ideas

- **SC-005**: Show mode static build completes in under 60 seconds for a workspace with 2000 ideas, 20 public collections, and 10 public videos

- **SC-006**: Users can create a collection, define tag rules, and auto-populate it with matching ideas in under 2 minutes

- **SC-007**: Exported JSON can be opened in a text editor and read by a human to understand structure and content without technical tools

- **SC-008**: Show mode page load time is under 3 seconds on 3G connection (static HTML with embedded data)

- **SC-009**: Users successfully distinguish between private (Create mode-only) and public (Show mode-visible) content through explicit visibility controls

- **SC-010**: Zero private ideas or videos appear in Show mode build verification (privacy enforcement at build time prevents accidental exposure)
## Assumptions

- **Single-User Architecture**: System designed for single user (site owner) only. No multi-user collaboration, sharing, or access control needed beyond public/private visibility.

- **Local Development Environment**: Create mode runs locally on user's development machine. SQLite database stored locally. No cloud sync or remote access required.

- **Static Site Deployment**: Show mode is static HTML/CSS/JS deployed to hosting (Cloudflare Pages, Netlify, etc.). No runtime database or server-side logic in production.

- **Vimeo Hosting**: Videos assumed to be hosted on Vimeo. System stores only Vimeo ID for embedding. No local video uploads or alternative platforms for MVP.

- **Manual Spatial Arrangement**: User manually positions ideas. No auto-layout algorithms, force-directed graphs, or automatic clustering. Manual arrangement is a feature, not a limitation (per Constitution Principle II).

- **Build-Time Privacy Enforcement**: Public/private separation enforced during Show mode build process. Static build queries only public data. No runtime authorization checks needed.

- **Tag Syntax**: Tags use `#hashtag` format (case-insensitive). Tags are freeform user input, not predefined taxonomy.

- **Performance Baseline**: Target environment is modern desktop browser (Chrome, Firefox, Safari). Mobile optimization deferred to post-MVP.

## Dependencies

**Foundation (Already Complete)**:
- ✅ Spec 010: Items table, all content types, item components, admin overlay pattern
- ✅ Spec 007: Collections table, collectionService.js, collection management UI, tag query engine
- ✅ VitePress static site generator (configured with proper directory structure)
- ✅ SQLite database with JSON column support (better-sqlite3)
- ✅ Node.js development environment

**External Services**:
- Vimeo account for video hosting (videos stored as items with type='video')

**New Dependencies for This Spec**:
- Canvas rendering library (Konva.js, Fabric.js, or Canvas API - TBD)
- No additional external dependencies required

## Scope Boundaries

### In Scope for MVP

- Spatial canvas with infinite pan/zoom and drag-to-position ideas
- Theme creation with tag-based auto-population rules and manual pin management
- Public/private visibility controls at theme and video level
- Video gallery with related pin links (Vimeo embeds only)
- Full-text search across pins (title, tags, notes)
- Export/import to human-readable JSON
- Dual interface: Create mode (private dev mode) and Show mode (public static build)

### Explicitly Out of Scope

- **Graph visualization or network diagrams** (spatial canvas yes, force-directed graphs no - per Constitution Principle V)
- **Auto-clustering or algorithmic suggestions** (manual organization only - per Constitution Principle II)
- **Relationship metadata** (type, strength, directionality) - deferred to post-MVP
- **Hierarchical structures** (nested themes, folders, parent-child relationships) - keep flat for MVP
- **Multi-user collaboration** (no shared workspaces, real-time sync, or permissions)
- **Social features** (no comments, likes, follows, or public discovery)
- **Alternative video platforms** (YouTube, self-hosted) - Vimeo only for MVP
- **Mobile-optimized UI** (desktop-first, mobile deferred)
- **Advanced search** (fuzzy matching, boolean operators, saved searches) - basic keyword search only
- **Automated backup or version control** (user responsible for export/backup)
- **Public search or discovery** (Show mode is for sharing direct links, not public browsing)

### Constitutional Validation

This feature aligns with mattfisher.io Constitution v1.0.0:

- **Principle I (Portability First)**: FR-036 through FR-040 mandate export/import with human-readable JSON. SC-007 ensures data ownership.
- **Principle II (Exploration Over Automation)**: FR-015 through FR-020 specify manual theme rules and spatial arrangement. No auto-clustering or algorithmic organization.
- **Principle III (Public/Private Explicit)**: FR-021 through FR-025 enforce Create/Show mode separation. SC-009 and SC-010 validate privacy controls.
- **Principle IV (Simple Data Model)**: Key Entities limited to essentials (pins, themes, videos, tags). JSON columns enable extension without schema bloat.
- **Principle V (Spatial Metaphor)**: FR-001 through FR-005 provide canvas interface. User stories use spatial language (canvas, proximity, arrangement) not technical abstractions (nodes, edges, graphs).

**No automation of organization**: Manual pin positioning and tag-based rules (user-defined, not algorithmic) respect user agency in idea exploration.
