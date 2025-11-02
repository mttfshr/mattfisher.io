# Feature Specification: Multi-Type Creative Work

**Feature Branch**: `010-multi-type-creative-work`
**Created**: 2025-10-22
**Updated**: 2025-10-26
**Status**: ✅ Foundation Complete (Tier 0)
**Implementation Status**:
- ✅ Items table with 8 content types (video, image, sound, interactive, post, note, pin, log)
- ✅ Type-driven polymorphism pattern
- ✅ Public/private visibility model
- ✅ Admin overlay pattern
- ✅ Full-text search via items_fts
- ✅ Being used by Specs 001, 002, 005, 007, 011, 015
**Input**: User description: "we've been talking like I am only posting videos, but I also plan to post other types of digital work I made, including posts, notes, images, sound clips and interactives, and those should all be taggable and presentable in collections"

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)
- Implementation Roadmap: [/IMPLEMENTATION-ROADMAP.md](../../IMPLEMENTATION-ROADMAP.md)

**Tables Created**: 
- `items` (creates/owns) - Core table with 8 content types

**Depends On**: 
- None - This is a Tier 0 foundational spec

**Depended On By**:
- Spec 007 (Collection Visibility Model) - uses items table
- Spec 001 (Idea-Space Explorer) - positions items spatially
- Spec 002 (Bookmark Sync) - creates pin-type items
- Spec 005 (Microblog View) - displays log-type items
- Spec 011 (Notes) - creates note-type items
- Spec 008 (Item Sharing) - shares items
- Spec 012 (Workbook View) - displays items
- Spec 013 (Collection Navigation) - navigates items

**Architectural Pattern**: Type-driven polymorphism (single table, type enum, JSON metadata)

**Related ADRs**: 
- ADR-006 (Storage Architecture - SQLite + JSON)
- ADR-007 (Foundation Architecture - establishes Tier 0)
- ADR-009 (Content Organization - database-first approach)

**Content Types Owned**:
- This spec defines 6 "creative work" types: video, image, sound, interactive, post, note
- The `items` table supports 8 total types (includes `pin` from Spec 002, `log` from Spec 005)
- All types share the same table structure with type-specific JSON metadata

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Show mode Creative Work Showcase (Priority: P1)

As a creator, I need to showcase different types of creative work (videos, images, sound clips, interactives, posts, notes) in Show mode, so that visitors can explore the full range of my creative output, not just videos.

**Why this priority**: This is the core value proposition—expanding Show mode beyond video-only to support all creative work types. Without this, the feature has no purpose. This story alone creates a minimal viable product for showcasing diverse creative work.

**Independent Test**: Can be fully tested by creating 1 item of each work type (video, image, sound clip, interactive, post, note), marking them as public, building Show mode, and verifying all work types are visible with appropriate previews and metadata.

**Acceptance Scenarios**:

1. **Given** I have created various types of creative work, **When** I mark them as public and build the Show mode, **Then** visitors see all work types displayed with appropriate previews (video embeds, image thumbnails, audio players, interactive embeds, text previews)
2. **Given** I am viewing the Show mode as a visitor, **When** I browse creative work, **Then** I can distinguish between work types (clear visual indicators: video icon, image icon, audio icon, etc.)
3. **Given** I have 50+ creative works of mixed types, **When** I view the Show mode, **Then** all work types are presented consistently with the same level of polish (no work type feels like a second-class citizen)
4. **Given** I click on any creative work item, **When** the detail page loads, **Then** I see type-appropriate presentation (videos play inline, images display full-size, audio has playback controls, interactives are embedded, posts/notes render as formatted text)

---

### User Story 2 - Collections with Mixed Work Types (Priority: P2)

As a creator, I need to add different types of creative work to the same collection, so that I can curate thematic showcases that combine videos, images, sound, text, and interactives without artificial type restrictions.

**Why this priority**: Collections are the organizational layer for Show mode. Allowing mixed work types enables richer storytelling and thematic curation. Still valuable independently—you can organize collections with mixed types without needing the spatial canvas.

**Independent Test**: Can be fully tested by creating a collection, adding 5 items of different types (1 video, 1 image, 1 sound clip, 1 post, 1 interactive), marking the collection as public, and verifying all items appear together in the Show mode collection view.

**Acceptance Scenarios**:

1. **Given** I am creating a collection in Studio, **When** I select items to include, **Then** I can add any combination of work types (videos, images, sound clips, interactives, posts, notes) without type restrictions
2. **Given** I have a collection with mixed work types, **When** I view it in Studio or Show mode, **Then** all items are displayed with type-appropriate previews and metadata
3. **Given** I am tagging creative work in Studio, **When** a collection's tag rules match items of different types, **Then** all matching items are included regardless of type (e.g., collection "#music" includes videos, sound clips, images, and posts tagged #music)
4. **Given** I have a public collection with mixed types, **When** a visitor views it in Show mode, **Then** they can filter or view by work type while staying within the collection context

---

### User Story 3 - Create mode Work Management (Priority: P1)

As a creator, I need to create, edit, and organize all types of creative work (videos, images, sound clips, interactives, posts, notes) in Create mode, so that I can manage my entire creative output in one place.

**Why this priority**: Create mode is the authoring interface. If users can't create/edit all work types in Create mode, the feature is incomplete. This is foundational—without it, there's no way to populate Show mode with diverse content.
**Independent Test**: Can be fully tested by creating 1 item of each work type in Create mode, editing their metadata (title, tags, notes), deleting one item, and verifying all CRUD operations work correctly for all types.

**Acceptance Scenarios**:

1. **Given** I am in Create mode, **When** I create a new creative work item, **Then** I can specify its type (video, image, sound clip, interactive, post, note) and provide type-appropriate metadata
2. **Given** I have created creative work of any type, **When** I edit it, **Then** I can update common fields (title, tags, notes, public/private) and type-specific fields (e.g., Vimeo ID for videos, duration for sound clips, embed URL for interactives)
3. **Given** I want to delete a creative work item, **When** I confirm deletion, **Then** the item is removed from all collections and the database (with cascade behavior)
4. **Given** I have 100+ creative works of mixed types, **When** I search in Create mode, **Then** I can filter by work type and search across all types simultaneously

---

### User Story 4 - Contextual Links Between Work Types (Priority: P3)

As a creator, I need to link different types of creative work to each other (e.g., a video influenced by a sound clip, a post referencing an image), so that visitors can explore the relationships and context across my entire creative output.

**Why this priority**: This extends the existing "related pins" concept from spec 001 to work across all creative work types. It's valuable but not blocking for MVP—you can showcase diverse work types without cross-type relationships.

**Independent Test**: Can be fully tested by creating a video, marking 2 related items (1 image, 1 sound clip) as influences, viewing the video in Show mode, and verifying the related items appear as contextual links.

**Acceptance Scenarios**:

1. **Given** I am editing any creative work item in Create mode, **When** I add related work, **Then** I can select items of any type (e.g., video can reference sound clips, posts can reference images)
2. **Given** I am viewing a creative work item in Show mode, **When** I see related work links, **Then** I can click them to view the related items regardless of type
3. **Given** I have related work across types, **When** I view them in Show mode, **Then** the relationship direction is clear (e.g., "This video was influenced by..." or "This post references...")
4. **Given** I want to understand creative influence, **When** I explore related work, **Then** I can traverse the network of relationships across all work types (videos → sound clips → images → posts)

---

### User Story 5 - Type-Specific Metadata (Priority: P2)

As a creator, I need to store and display type-specific metadata for each work type (e.g., duration for videos/audio, dimensions for images, embed URL for interactives), so that each work type is presented with appropriate technical details.

**Why this priority**: Different work types have different metadata needs. Videos need Vimeo IDs and duration, sound clips need duration and waveform data, images need dimensions, interactives need embed URLs. This enables proper presentation but isn't blocking for basic showcase.

**Independent Test**: Can be fully tested by creating one item of each type with full metadata, viewing them in Gallery, and verifying all type-specific metadata is displayed correctly (video duration, image dimensions, audio length, etc.).

**Acceptance Scenarios**:

1. **Given** I create a video, **When** I save it, **Then** I can specify Vimeo ID, duration, and thumbnail URL
2. **Given** I create an image, **When** I save it, **Then** I can specify image URL, dimensions (width/height), and alt text
3. **Given** I create a sound clip, **When** I save it, **Then** I can specify audio file URL, duration, and waveform data URL
4. **Given** I create an interactive, **When** I save it, **Then** I can specify embed URL, thumbnail preview, and interaction type (e.g., WebGL, p5.js sketch, interactive SVG)
5. **Given** I create a post or note, **When** I save it, **Then** I can specify markdown content, publish date, and excerpt for previews
6. **Given** I view any creative work in Gallery, **When** I see its metadata, **Then** type-specific fields are displayed appropriately (duration for video/audio, dimensions for images, etc.)

---

### Edge Cases

- What happens when a creative work item has no thumbnail/preview image? (System displays type-appropriate default placeholder)
- What happens when an interactive embed URL becomes invalid or returns 404? (System shows broken embed warning with fallback to thumbnail)
- What happens when a collection's tag rules match 1000+ items of mixed types? (System displays all items but may paginate or lazy-load for performance)
- What happens when a visitor tries to access a private creative work URL directly? (System returns 404 or redirects to Gallery home; private items never accessible)
- What happens when I delete a creative work that is referenced as "related work" by other items? (Related work links are removed/updated; no broken references)
- What happens when I change a creative work from public to private? (Item disappears from Gallery on next build; remains in Studio)
- What happens when an audio or video file can't be played in the visitor's browser? (System shows unsupported format message with download link if available)

## Requirements *(mandatory)*

### Functional Requirements

#### Creative Work Types

- **FR-001**: System MUST support eight types of content in the items table: videos, images, sound clips, interactives, posts, notes, pins (Spec 002), and logs (Spec 005). This spec owns the creative work types (video, image, sound, interactive, post, note); other specs extend with additional types.
- **FR-002**: Each creative work item MUST have a type field that determines presentation and metadata schema
- **FR-003**: System MUST allow users to create new creative work items of any supported type in Studio (Create mode)
- **FR-004**: System MUST allow users to edit existing creative work items, including type-specific metadata
- **FR-005**: System MUST allow users to delete creative work items with cascade deletion (remove from collections and related work links)

#### Common Metadata (All Work Types)

- **FR-006**: All creative work items MUST have common fields: id, type, title, slug (URL-friendly identifier), public/private flag, created_at, updated_at
- **FR-007**: All creative work items MUST support tags (stored as array in JSON data column)
- **FR-008**: All creative work items MUST support notes/description (markdown text in JSON data column)
- **FR-009**: All creative work items MUST support thumbnail/preview image URL (stored in JSON data column)
- **FR-010**: All creative work items MUST be taggable and filterable in collections via tag rules (same as existing pin/video functionality)

#### Type-Specific Metadata

**Videos**:
- **FR-011**: Video items MUST store: vimeo_id (or external video platform ID), duration (seconds), thumbnail URL
- **FR-012**: Video items MUST support embed playback in Gallery with full-screen and navigation controls

**Images**:
- **FR-013**: Image items MUST store: image URL (external hosting), dimensions (width/height), alt text
- **FR-014**: Image items MUST display with lightbox or full-size view in Gallery

**Sound Clips**:
- **FR-015**: Sound clip items MUST store: audio file URL (external hosting), duration (seconds), waveform data URL (optional)
- **FR-016**: Sound clip items MUST display with audio player controls in Gallery (play/pause, scrubbing, volume)

**Interactives**:
- **FR-017**: Interactive items MUST store: embed URL (iframe source), thumbnail preview URL, interaction type (e.g., WebGL, p5.js, SVG)
- **FR-018**: Interactive items MUST embed via iframe in Gallery with appropriate sandbox permissions

**Posts/Notes**:
- **FR-019**: Post/note items MUST store: markdown content, publish date, excerpt (optional, for previews)
- **FR-020**: Post/note items MUST render markdown as formatted HTML in Gallery

#### Collections with Mixed Types

- **FR-021**: Collections MUST support items of any creative work type (no type restrictions)
- **FR-022**: Collections MUST display mixed work types with type-appropriate previews (video thumbnails, image thumbnails, audio players, text excerpts)
- **FR-023**: Collection tag rules MUST match items regardless of type (e.g., "#music" tag includes videos, sound clips, images tagged #music)
- **FR-024**: Gallery collection views MUST allow filtering by work type (show only videos, only images, etc.) while staying in collection context

#### Related Work (Cross-Type Relationships)

- **FR-025**: All creative work items MUST support "related work" field (array of item IDs in JSON data column)
- **FR-026**: Related work links MUST work across types (e.g., video can reference sound clips, posts can reference images)
- **FR-027**: Gallery MUST display related work links with type indicators (icon or label showing what type of work is related)
- **FR-028**: System MUST handle cascade deletion for related work (if item A references item B, and B is deleted, remove B from A's related work array)

#### Studio Interface

- **FR-029**: Studio MUST provide type-specific creation forms for each work type (different fields for videos vs. images vs. sound clips, etc.)
- **FR-030**: Studio MUST allow searching and filtering creative work by type
- **FR-031**: Studio MUST display all creative work types in a unified list view with type icons/labels
- **FR-032**: Studio MUST validate type-specific fields (e.g., Vimeo ID format for videos, valid URLs for images/audio/interactives)

#### Gallery Presentation

- **FR-033**: Gallery MUST display all public creative work types with type-appropriate presentation
- **FR-034**: Gallery MUST use type-specific templates for detail pages (video page ≠ image page ≠ sound clip page)
- **FR-035**: Gallery MUST show type indicators on all creative work previews (icon, label, or visual treatment)
- **FR-036**: Gallery MUST enforce privacy: only public creative work items appear in builds

#### Data Portability

- **FR-037**: Export functionality MUST include all creative work types (not just videos)
- **FR-038**: Export MUST preserve type-specific metadata for all work types
- **FR-039**: Import functionality MUST reconstruct all creative work types from exported JSON

### Key Entities

- **Creative Work**: A unified entity representing any type of creative output (videos, images, sound clips, interactives, posts, notes)
  - Common attributes: id, title, type (enum: video/image/sound/interactive/post/note), public (boolean), data (JSON), created_at, updated_at
  - Type-specific attributes stored in JSON data column:
    - **Video**: vimeo_id, duration, thumbnail
    - **Image**: image_url, width, height, alt_text
    - **Sound Clip**: audio_url, duration, waveform_url
    - **Interactive**: embed_url, thumbnail, interaction_type
    - **Post/Note**: content (markdown), publish_date, excerpt
  - Relationships: belongs to multiple collections, has many tags, references related creative work items

- **Collection**: A curated group of creative work items (any types)
  - Attributes: id, name, visibility (public/private), tag_rules, data (JSON)
  - Can contain mixed work types (videos, images, sound clips, etc.)
  - Same entity as existing "collections" table from spec 001

- **Tag**: Simple tag entity for categorization
  - Attributes: name
  - Applied to all creative work types
  - Same entity as existing "tags" table from spec 001

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create 1 item of each work type (6 total) in Studio in under 10 minutes

- **SC-002**: Gallery displays all work types with appropriate presentation (videos play, images show full-size, audio has playback controls, interactives embed correctly, posts/notes render formatted markdown)

- **SC-003**: Collections can contain 50+ items of mixed types with no visual or functional degradation

- **SC-004**: Visitors can distinguish work types at a glance in Gallery (clear type indicators: icons, labels, or visual treatment)

- **SC-005**: Search and filtering in Studio works across all work types and returns results in under 500ms for 500+ items

- **SC-006**: Export includes all creative work types and type-specific metadata with 100% data integrity (import reconstructs exactly)

- **SC-007**: Related work links traverse correctly across types (video → sound clip → image → post → interactive → note) with no broken references

- **SC-008**: Gallery collection views load and display 100+ mixed-type items in under 3 seconds on standard 3G connection

- **SC-009**: Type-specific metadata is displayed correctly for all work types (video duration, image dimensions, audio length, etc.) in both Studio and Gallery

- **SC-010**: Private creative work never appears in Gallery regardless of type (zero data leaks confirmed by security testing)

## Assumptions

- **Single-User Architecture**: System designed for single user (site owner) only. All Studio features are personal tools for the site owner.

- **External Hosting for Media**: Images, sound clips, and videos are hosted externally (Vimeo, SoundCloud, CDN, etc.). System stores URLs, not files. No local media storage or uploads required.

- **Static Output Only**: Gallery is pure static HTML/CSS/JS generated at build time. No server-side rendering or database queries in production.

- **Markdown for Posts/Notes**: Posts and notes use markdown format for content authoring. System renders markdown to HTML at build time.

- **Interactive Embeds via iframe**: Interactives (WebGL sketches, p5.js projects, interactive SVGs) are embedded via iframe from external hosting (CodePen, Glitch, personal hosting). System does not execute or sandbox JavaScript directly.

- **SQLite Storage Foundation**: This spec creates the foundational items table in SQLite database. Other specs (001, 007, etc.) extend or reference this table.

- **Build-Time Type Rendering**: Different work types use different Vue/VitePress templates generated at build time. No client-side type switching logic required.

- **Tag-Based Organization**: Collections (defined in Spec 007) use tag-based filtering. All creative work types support tagging uniformly.

- **Privacy Enforcement**: Public/private flag controls visibility at build time. No authentication required for Show mode (Gallery).

## Dependencies

**This spec has NO dependencies** - it is a Tier 0 foundational spec per SYSTEM-ARCHITECTURE.md.

**This spec is depended on by**:
- **Spec 007 (Collection Visibility Model)**: Uses items table to organize content into collections
- **Spec 001 (Idea-Space Explorer)**: Adds spatial positioning to items via collection_positions table
- **Spec 002 (Social Bookmark Sync)**: Creates pin-type items
- **Spec 005 (Microblog Chronological View)**: Displays log-type items
- **Spec 011 (Notes)**: Creates and manages note-type items
- **Spec 008 (Item Sharing)**: Shares items via URLs
- **Spec 012 (Workbook View)**: Presents items in portfolio format
- **Spec 013 (Collection-Based Navigation)**: Navigates between items

**External Dependencies**:
- **External Media Hosting**: Assumes external platforms (Vimeo, SoundCloud, CDN) for hosting media files. System relies on external URLs being stable and accessible.
- **VitePress**: Static site generator (existing project foundation). Needs template extensions for new work types.
- **Vue.js 3**: Frontend framework for type-specific components (audio player, image lightbox, interactive embed, markdown renderer).
- **SQLite (better-sqlite3)**: Database engine for items table storage.

## Scope Boundaries

### In Scope for MVP

- Eight content types in items table: videos, images, sound clips, interactives, posts, notes (owned by this spec), plus pins (Spec 002), logs (Spec 005)
- Create items table with type field and JSON metadata column
- Unified Create mode (Studio) interface for creating/editing all creative work types
- Type-specific metadata schemas and validation
- Type-specific presentation components
- Collections with mixed work types (requires Spec 007)
- Tag-based filtering across all types
- Related work links across types
- Show mode (Gallery) presentation for all types
- Export/import for all types
- Slug generation for SEO-friendly URLs

### Explicitly Out of Scope

- Local media uploads (all media hosted externally)
- Media file processing (transcoding, resizing, waveform generation) - deferred to external services
- Video/audio streaming infrastructure (use external platforms like Vimeo, SoundCloud)
- Rich text editor for posts/notes (markdown only; WYSIWYG deferred post-MVP)
- Comments or reactions on creative work (social features out of scope per Constitution)
- Analytics or view tracking (deferred post-MVP)
- Versioning or edit history for creative work (deferred post-MVP)
- Type-specific advanced features (e.g., image editing, audio mixing, interactive code editor)
- Mobile native apps (web-only for MVP)
- Real-time collaboration (single-user system per Constitution)
