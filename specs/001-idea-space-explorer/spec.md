# Feature Specification: Idea-Space Explorer

**Feature Branch**: `001-idea-space-explorer`
**Created**: 2025-10-20
**Updated**: 2025-10-21
**Status**: Draft
**Input**: User description: "Create the Idea-Space Explorer: a spatial tool for personal idea exploration and creative contextualization with two interfaces from one data source. Studio (Private): a corkboard-like canvas where you arrange collected ideas spatially to understand connections through proximity. Gallery (Public): a curated showcase of creative work (videos) with contextual links to related ideas."

## Clarifications

### Session 2025-10-21

- Q: Terminology alignment with collection-based model from spec 007? → A: Replace "Studio/Gallery" with collection-based terminology (aligns with spec 007 - avoids quality/finish implications)
- Q: Dual-mode spatial explorer access? → A: Spatial explorer available but simplified for production visitors
- Q: Collection-based data model? → A: Adopt Pinterest-style collection model with visibility per collection (spec 007 model)
- Q: Alternative presentation views? → A: Alternative views available alongside spatial explorer in both modes (spec 007 approach)
- Q: Videos relationship to collections? → A: Videos are special items within public collections (consistent with collection model)

**Note**: This spec uses "Studio" and "Gallery" throughout for historical reasons. These should be understood as:
- **Studio** → **Private Collections** (dev mode / authoring context)
- **Gallery** → **Public Collections** (production / visitor context)

The distinction is about collection visibility (private vs public, like Pinterest boards), NOT about presentation style or content quality. Collections (called "Themes" in this spec) have visibility settings that determine whether they appear in production. The spatial explorer is available in both contexts, with simplified/read-only interaction for production visitors (no editing, dragging, or organizing - viewing and navigation only).

**Collection Model**: Visibility is set at the collection/theme level (like Pinterest boards). When a collection is marked public, all its items become visible in the public context. Individual pins don't have separate public/private flags - they inherit visibility from the collections they belong to.

**Presentation Views**: Collections can be viewed through multiple presentation styles (spatial explorer, list view, grid view, timeline, etc.) in both dev mode and production. The same collection data is viewable through different lenses. Spatial explorer is the primary interface but alternative views are available alongside it in both contexts.

**Videos in Collections**: Videos are treated as special items within collections (alongside idea pins). When a collection containing videos is marked public, both the videos and related idea pins become visible in production. Videos have relationships to other pins (ideas that influenced the work) within the collection context.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Studio Spatial Arrangement (Priority: P1)

As a Studio user, I need to arrange pins spatially on a canvas and have their positions persist, so that I can organize my ideas visually and understand connections through proximity.

**Why this priority**: This is the core value proposition—spatial arrangement for idea exploration. Without this, the tool has no purpose. This story alone creates a minimal viable product for personal use.

**Independent Test**: Can be fully tested by creating 100+ pins, dragging them to different canvas positions, refreshing the browser, and verifying all positions are preserved exactly as arranged.

**Acceptance Scenarios**:

1. **Given** I am authenticated and viewing the Studio canvas, **When** I drag a pin to a new position on the canvas, **Then** the pin's position updates immediately and persists after page refresh
2. **Given** I have arranged 100+ pins on the canvas, **When** I zoom in/out or pan around the canvas, **Then** all pin positions remain stable and relative to each other
3. **Given** I have pins arranged in spatial clusters, **When** I add a new pin, **Then** I can place it anywhere on the canvas and it persists at that exact position
4. **Given** I have multiple pins selected, **When** I drag them as a group, **Then** their relative positions to each other are maintained and all new positions persist

---

### User Story 2 - Theme-Based Organization (Priority: P2)

As a Studio user, I need to manually create themes and group pins into them using tag rules, so that I can organize related ideas into meaningful collections without losing spatial flexibility.

**Why this priority**: Themes provide organizational structure on top of spatial arrangement. This enables curating content for the Gallery and managing large numbers of pins (2000+). Still valuable independently—you can organize themes without spatial canvas.

**Independent Test**: Can be fully tested by creating 10 themes in under 15 minutes, assigning tag rules to each theme, and verifying that pins matching those tags appear in the correct themes while maintaining their independence on the spatial canvas.

**Acceptance Scenarios**:

1. **Given** I am in the Studio, **When** I create a new theme with a name and tag rules (e.g., "must have #music AND #synthesis"), **Then** the theme appears in my theme list and automatically includes all matching pins
2. **Given** I have created a theme with tag rules, **When** I add a new pin with tags that match the rules, **Then** the pin automatically appears in that theme's collection
3. **Given** I have multiple themes, **When** I edit a theme's tag rules, **Then** the theme's pin collection updates in real-time to reflect the new rules
4. **Given** I have a pin that matches multiple theme tag rules, **When** I view my themes, **Then** that pin appears in all matching themes (pins can belong to multiple themes)

---

### User Story 3 - Gallery Contextual Showcase (Priority: P3)

As a Gallery visitor (public user), I need to see curated videos with contextual links to related ideas, so that I can understand the creator's creative process and explore the ideas that influenced the work.

**Why this priority**: This is the public-facing interface that showcases creative work with context. It depends on pins and themes being marked as public, but delivers unique value by connecting finished work to the idea space.

**Independent Test**: Can be fully tested by marking specific videos and pins as public, visiting the Gallery as an unauthenticated user, and verifying that only public videos are shown with accurate links to their related public pins.

**Acceptance Scenarios**:

1. **Given** I am viewing the Gallery as a visitor, **When** I see a video, **Then** I can see contextual links to related ideas (pins) that influenced that work
2. **Given** I click on a related idea link from a video, **When** the pin details appear, **Then** I see only public information (title, URL, thumbnail, tags, notes) without access to the private Studio
3. **Given** I am in the Studio, **When** I mark a video and its related pins as public, **Then** they appear in the Gallery and private pins remain hidden
4. **Given** I am viewing multiple videos in the Gallery, **When** I notice common related ideas across videos, **Then** I can see how ideas connect across different creative works

---

### User Story 4 - Studio Search & Discovery (Priority: P4)

As a Studio user, I need to search pins by title, tags, and notes, so that I can quickly find specific ideas among thousands of pins without manually scanning the canvas.

**Why this priority**: Essential for usability at scale (2000+ pins), but the spatial canvas is still functional without search. This story improves efficiency but isn't blocking for MVP.

**Independent Test**: Can be fully tested by creating 50+ pins with varied titles, tags, and notes, then performing searches and verifying that results match the search criteria and appear instantly.

**Acceptance Scenarios**:

1. **Given** I am in the Studio with 2000+ pins, **When** I type a search query into the search field, **Then** I see matching pins filtered by title, tags, or notes in real-time as I type
2. **Given** I have search results displayed, **When** I click on a result pin, **Then** the canvas pans to that pin's location and highlights it
3. **Given** I have an active search filter, **When** I clear the search, **Then** all pins become visible again and the canvas returns to my previous view
4. **Given** I search for a tag (e.g., "#music"), **When** results appear, **Then** I see all pins containing that tag regardless of other content

---

### User Story 5 - Data Portability & Export (Priority: P5)

As a Studio user, I need to export all my data in a human-readable format, so that I own my data completely and can migrate to other tools or back up my workspace.

**Why this priority**: Non-negotiable per Constitution (Principle I: Portability First), but can be implemented after core features are working. Export doesn't affect daily usage but ensures users are never locked in.

**Independent Test**: Can be fully tested by clicking the export button, receiving a JSON file in under 10 seconds, then importing that file into a fresh instance and verifying that all pins, relationships, themes, positions, and visibility settings are perfectly reconstructed.

**Acceptance Scenarios**:

1. **Given** I have a workspace with 2000+ pins, relationships, themes, and spatial positions, **When** I click "Export Data", **Then** I receive a human-readable JSON file containing all my data in under 10 seconds
2. **Given** I have exported my data, **When** I open the JSON file in a text editor, **Then** I can read and understand the structure (pins, relationships, themes, positions, visibility)
3. **Given** I have an export file, **When** I import it into a new workspace, **Then** all pins, relationships, themes, spatial positions, and public/private settings are restored exactly
4. **Given** I want to back up my work, **When** I export data, **Then** the export includes all content needed to fully reconstruct my workspace with no data loss

---

### User Story 6 - Gallery Video Full-Screen & Navigation (Priority: P2)

As a Gallery visitor, I need to view videos in full-screen mode with next/previous navigation controls, so that I can watch creative work immersively and move between related videos easily.

**Why this priority**: Enhances Gallery experience for video showcase. Visitors expect video viewing to be primary interaction. Full-screen + navigation makes Gallery more like a proper portfolio.

**Independent Test**: Can be fully tested by clicking a video in the Gallery, entering full-screen mode, navigating to next/previous videos without exiting full-screen, and returning to the Gallery view.

**Acceptance Scenarios**:

1. **Given** I am viewing a video in the Gallery, **When** I click the full-screen button, **Then** the video expands to fill the screen with playback controls visible
2. **Given** I am watching a video in full-screen, **When** I want to see related videos, **Then** I have next/previous navigation controls to move between videos
3. **Given** I click next/previous in full-screen, **When** I navigate to another video, **Then** the new video plays in full-screen without exiting the immersive experience
4. **Given** I'm done viewing videos, **When** I exit full-screen, **Then** I return to the Gallery view with my scroll position restored (or at least in the same area)

---

### Edge Cases

- What happens when a user drags a pin partially off the visible canvas area? (System allows infinite canvas; pin remains accessible via pan/zoom)
- What happens when two pins are placed at the exact same coordinates? (System allows overlapping; users can separate them manually)
- What happens when a theme's tag rules match zero pins? (Theme remains empty but valid; displays "No pins match these rules" message)
- What happens when a pin URL becomes invalid or returns 404? (Pin persists with broken thumbnail; user can update URL or delete pin)
- What happens when export is triggered with 10,000+ pins? (System may take >10 seconds; display progress indicator but complete export successfully)
- What happens when a Gallery visitor tries to access the Studio URL? (System redirects to Gallery or shows login prompt; Studio remains private)
- What happens when search returns 1000+ results? (System displays all results but limits DOM rendering to visible items for performance)

## Requirements *(mandatory)*

### Functional Requirements

#### Studio (Private Interface)

- **FR-001**: System MUST provide an infinite canvas interface where authenticated users can view all their pins
- **FR-002**: System MUST allow users to drag pins to any position on the canvas and persist those exact coordinates
- **FR-003**: System MUST support zooming in/out and panning across the canvas without losing pin positions
- **FR-004**: System MUST allow users to select multiple pins and move them as a group while maintaining relative positions
- **FR-005**: System MUST render canvas responsively with 2000+ pins without degradation (smooth dragging, panning, zooming)

#### Pins (Ideas)

- **FR-006**: System MUST store pins with URL, title, thumbnail, tags (array), notes (text), and canvas position (x, y coordinates)
- **FR-007**: System MUST allow users to create new pins by providing at minimum a URL
- **FR-008**: System MUST allow users to edit pin details (title, thumbnail, tags, notes) after creation
- **FR-009**: System MUST allow users to delete pins with confirmation prompt
- **FR-010**: System MUST display pin thumbnails visually on the canvas (fallback image if thumbnail unavailable)

#### Relationships

- **FR-011**: System MUST support simple "connected_to" relationships between pins (no direction, no metadata for MVP)
- **FR-012**: System MUST allow users to create relationships by connecting two pins
- **FR-013**: System MUST display relationships as visual connections (lines/curves) between connected pins on the canvas
- **FR-014**: System MUST allow users to delete relationships without deleting the pins

#### Themes (Collections)

- **FR-015**: System MUST allow users to create themes with a name and tag rules (e.g., "tags must include #music AND #synthesis")
- **FR-016**: System MUST automatically populate themes with pins that match the theme's tag rules
- **FR-017**: System MUST update theme collections in real-time when pins' tags change or new pins are added
- **FR-018**: System MUST allow pins to belong to multiple themes simultaneously
- **FR-019**: System MUST allow users to edit theme names and tag rules after creation
- **FR-020**: System MUST allow users to delete themes without deleting the pins within them

#### Gallery (Public Interface)

- **FR-021**: System MUST provide a public Gallery interface that displays only content marked as public (no authentication required)
- **FR-021a**: System MUST provide a simplified/read-only spatial explorer in production for visitors to view public collections (no editing, dragging, or organizing capabilities)
- **FR-021b**: System MUST provide alternative presentation views (list, grid, or other formats) alongside spatial explorer in both dev mode and production
- **FR-021c**: The same collection data MUST be viewable through different presentation lenses (spatial, list, grid, etc.) without changing the underlying organization
- **FR-022**: System MUST display videos in the Gallery with visual thumbnails and titles
- **FR-023**: System MUST show contextual links from videos to their related pins (ideas)
- **FR-024**: System MUST display only public pins in the Gallery; private pins MUST never be visible
- **FR-025**: Gallery visitors MUST NOT be able to access Studio interface or see private content
- **FR-025a**: Gallery visitors using the spatial explorer MUST be able to pan, zoom, and navigate to view public pins but MUST NOT be able to move, edit, or create pins

#### Search (Studio Only)

- **FR-026**: System MUST provide real-time search filtering by pin title, tags, and notes (Studio only)
- **FR-027**: System MUST display search results as user types (incremental search)
- **FR-028**: System MUST allow users to click search results to navigate canvas to that pin's location
- **FR-029**: System MUST allow users to clear search and return to full canvas view

#### Data Portability

- **FR-030**: System MUST provide an export function that generates a human-readable JSON file
- **FR-031**: Export MUST include all pins (URL, title, thumbnail, tags, notes, canvas position, public/private status)
- **FR-032**: Export MUST include all relationships (pin IDs of connected pins)
- **FR-033**: Export MUST include all themes (name, tag rules, public/private status)
- **FR-034**: Export MUST complete in under 10 seconds for datasets up to 2000 pins
- **FR-035**: System MUST provide an import function that reconstructs workspace from exported JSON file with no data loss

#### Privacy & Access Control

- **FR-036**: Studio interface MUST require authentication (only owner can access)
- **FR-037**: Gallery interface MUST be public (no authentication required)
- **FR-038**: Visibility MUST be controlled at the collection/theme level (like Pinterest boards) - collections are marked public or private, not individual pins
- **FR-038a**: When a collection is marked public, all pins within that collection become visible in the public context
- **FR-039**: Default state for all new collections MUST be private
- **FR-040**: System MUST enforce privacy boundaries at data layer, not just UI (private data never served to public requests)

### Key Entities

- **Pin**: Represents a captured idea with URL (source), title, thumbnail (visual), tags (array of strings), notes (freeform text), and canvas position (x, y coordinates). Pins don't have individual visibility flags - they inherit visibility from the collections/themes they belong to.

- **Relationship**: Represents a simple connection between two pins using "connected_to" semantic (no direction, no metadata, no types for MVP). Stored as pin ID pairs.

- **Theme** (Collection): Represents a curated collection defined by tag rules (e.g., "must include #music AND #synthesis"). Automatically populated with matching pins and videos. Has name, tag rules (query logic), and visibility (public/private boolean). Visibility is controlled at this level - when a theme is public, all its items (pins and videos) are visible in the public context.

- **Video**: A special type of item within collections representing creative work. Has title, URL, thumbnail, tags, and relationships to other pins (ideas that influenced the work). Videos are included in collections based on tag rules like regular pins, and inherit visibility from the collections they belong to.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can arrange 100+ pins on the Studio canvas with positions persisting perfectly after page refresh, browser close, and device change

- **SC-002**: Users can create 10 themes with tag rules in under 15 minutes, with themes automatically populating with correct pins based on rules

- **SC-003**: Gallery visitors viewing a video can see contextual links to related ideas and understand the creative context without accessing private Studio content

- **SC-004**: Users can perform searches across 2000+ pins and see results instantly as they type (<500ms response time for typical queries)

- **SC-005**: Users can export their entire dataset (2000+ pins, relationships, themes, positions) as a JSON file in under 10 seconds

- **SC-006**: System remains responsive (smooth dragging, panning, zooming without lag) with 2000+ pins loaded on the canvas

- **SC-007**: Imported data from export file reconstructs workspace with 100% accuracy (all pins, relationships, themes, positions, visibility settings match original)

- **SC-008**: Private Studio content never appears in public Gallery interface (zero data leaks confirmed by security testing)

- **SC-009**: Users can move groups of 50+ pins simultaneously while maintaining their relative positions with no visual glitches

- **SC-010**: Gallery interface loads and displays videos with related ideas in under 3 seconds on standard 3G connection

## Assumptions

- **Single-User Architecture**: System designed for single user (site owner) only. No multi-user support, user management, or access control layers required. All Studio features are personal tools for the site owner.

- **Local Development Environment**: All development and content management tools run on single local machine or dev instance. No remote dev server, admin backend, or cloud-based editing environment needed.

- **Local-Only Database** (if needed): Any database storage lives on local development machine, not production server. Build process generates static output from local data. No remote database hosting or synchronization required.

- **No Authentication Required**: Published static site (Gallery) is read-only and public. Studio features run in local development environment without login/auth flows. No user sessions, passwords, or OAuth required for production deployment.

- **Static Output Only**: Production deployment is pure static HTML/CSS/JS with no server-side logic or database. All dynamic features (Studio, pin management, theme editing) are development-time only. Gallery is generated at build time.

- **Data Storage**: Assume persistent local data storage (database or file-based) that survives restarts. Specific storage technology deferred to planning phase. Local-only per architectural constraints.

- **Canvas Technology**: Assume modern browser canvas rendering (HTML5 Canvas or SVG). Specific implementation deferred to planning phase.

- **Thumbnail Generation**: Assume external URLs provide OpenGraph images or system generates thumbnails. Thumbnail extraction logic deferred to planning phase. Per spec 003, external images only (no local storage).

- **Hosting Environment**: Assume deployment to VitePress-compatible static hosting (Cloudflare Pages, Netlify) with build-time data processing per project architecture.

- **Performance Baseline**: Assume modern browser (Chrome, Firefox, Safari last 2 versions) on desktop or mobile device with reasonable performance (not ancient hardware).

- **Video Hosting**: Assume videos are hosted externally (Vimeo, YouTube, etc.) and Gallery displays embeds or links. Video upload/hosting out of scope.

## Dependencies

- VitePress static site generator (existing project foundation)
- Vue.js 3 (VitePress theme system)
- Local development environment (Node.js, build tools)
- Build-time data processing infrastructure (per Constitution Principle II)

## Scope Boundaries

### In Scope for MVP

- Spatial canvas for arranging pins (infinite canvas)
- Pin CRUD operations (create, read, update, delete)
- Simple "connected_to" relationships between pins
- Theme creation with tag-based rules
- Canvas position persistence
- Public/private visibility controls
- Gallery public interface for videos + related ideas
- Studio-only search by title/tags/notes
- Export/import in JSON format

### Explicitly Out of Scope

- Graph visualization or network diagrams (per Constitution Principle II: no automation)
- Relationship metadata (types, weights, categories) - deferred post-MVP
- Hierarchical structures (nested themes, folders) - deferred post-MVP
- Auto-clustering or algorithmic suggestions (per Constitution Principle II)
- Public search or discovery features (Studio search only)
- Social features (collaboration, comments, sharing) - per Constitution scope boundaries
- Video editing, image curation, or media production tools (per Constitution scope boundaries)
- Mobile native apps (web-only for MVP)
- Real-time collaboration or multi-user editing (single-user system)
- Undo/redo functionality (may be added post-MVP)
- Pin version history or change tracking (may be added post-MVP)
