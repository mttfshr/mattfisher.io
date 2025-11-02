# Feature Specification: Item Detail Pages

**Feature Branch**: `016-item-detail-pages`
**Created**: 2025-11-01
**Status**: ✅ MVP Complete (2025-11-02)
**Input**: User description: "spec 016 should be for the item detail page. We need to define how that works. Items should have canonical urls for their detail pages, and conversely their canonical urls should point to detail pages. detail pages should be similar to workbook view of that item -- ie full screen with ability to view metadata"

**Implementation**: Phases 1-4 complete (34/66 tasks). See [SESSION-2025-11-02-MVP-COMPLETE.md](SESSION-2025-11-02-MVP-COMPLETE.md) for details.

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)
- Visual Reference: [/VISUAL-ARCHITECTURE.md](../../VISUAL-ARCHITECTURE.md)

**Tables Used**:
- `items` (reads all fields for display)

**Depends On**:
- Spec 010 (Multi-Type Creative Work) - uses items table and type system
- Spec 006 (New-Media Styling) - applies full-screen layout patterns
- Spec 001 (Idea-Space Explorer) - may navigate from spatial view

**Depended On By**:
- Future specs requiring item deep-linking
- Social sharing features
- External link references

**Architectural Pattern**:
- Canonical URLs (`/items/[slug]`)
- Static page generation (VitePress)
- Full-screen immersive layout

**Related ADRs**:
- ADR-006 (Storage Architecture)
- ADR-010 (Vue Database Communication)
- ADR-011 (Data Loader Visibility Pattern)

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Direct Item Access via URL (Priority: P1)

A visitor receives a link to a specific item (video, image, article, note, etc.) and can navigate directly to that item's detail page via its canonical URL, seeing the full content and relevant metadata.

**Why this priority**: Direct deep-linking is fundamental for sharing, bookmarking, and SEO. Without canonical URLs, items can't be referenced externally or found via search engines. This is the minimum viable feature.

**Independent Test**: Can be fully tested by navigating to `/items/[slug]` and verifying the item loads with its content displayed. Delivers immediate value by making individual items accessible via shareable URLs.

**Acceptance Scenarios**:

1. **Given** a visitor has a URL like `/items/cool-video-project`, **When** they navigate to that URL, **Then** they see the item's full content displayed in an immersive full-screen layout
2. **Given** a visitor accesses an item detail page, **When** the page loads, **Then** the page title, meta tags, and Open Graph tags reflect the item's title and description for SEO and social sharing
3. **Given** a visitor tries to access a non-existent item slug, **When** the page loads, **Then** they see a helpful 404 page suggesting they browse collections or items
4. **Given** a visitor accesses a private item (in production/show mode), **When** the page loads, **Then** they see a 404 page (private items are not accessible in production)
5. **Given** a creator accesses a private item (in dev/create mode), **When** the page loads, **Then** they see the item with a clear indicator that it's a draft/private item

---

### User Story 2 - Full-Screen Item Viewing with Metadata Toggle (Priority: P1)

A visitor viewing an item detail page can see the item's content in a distraction-free full-screen layout similar to workbook view, with the ability to toggle metadata visibility to see additional information like tags, dates, source URL, and description.

**Why this priority**: The full-screen viewing experience is the core value proposition of detail pages - it provides an immersive way to experience each piece of content. Metadata toggle ensures users can access context when needed without cluttering the primary view.

**Independent Test**: Can be fully tested by loading any item detail page and verifying full-screen layout renders correctly for all item types (video, image, sound, interactive, post, note, pin, log). Metadata toggle button should show/hide metadata panel. Delivers value as a complete viewing experience.

**Acceptance Scenarios**:

1. **Given** a visitor is on an item detail page, **When** the page loads, **Then** the item's primary content (video player, image, embedded iframe, or rendered markdown) fills the viewport in a full-screen layout with minimal chrome
2. **Given** a visitor is viewing an item, **When** they click the metadata toggle FAB, **Then** a metadata panel slides in showing: title, description, tags, created date, updated date, source URL (if external), and type
3. **Given** a visitor has the metadata panel open, **When** they click a tag, **Then** they navigate to a filtered view of items with that tag (e.g., `/items/?tag=music`)
4. **Given** a visitor is viewing a video or interactive item, **When** the page loads, **Then** the embedded content (YouTube player, iframe, etc.) is sized appropriately for full-screen viewing
5. **Given** a visitor is viewing a note or log entry (markdown content), **When** the page loads, **Then** the markdown is rendered with appropriate typography and the vibrant zone styling
6. **Given** a visitor is viewing an external pin (bookmark), **When** metadata is visible, **Then** the "Visit Original" or source URL button is prominently displayed

---

### User Story 3 - Context-Aware Navigation (Priority: P2)

A visitor viewing an item detail page can see contextual navigation showing which collections the item belongs to, and can navigate back to the collection they came from or to the general items list.

**Why this priority**: Helps visitors understand the context of an item and provides clear paths to explore related content. Not essential for MVP but significantly improves the browsing experience.

**Independent Test**: Can be tested by navigating to an item from a collection, verifying breadcrumb or "back to collection" link appears, and clicking it returns to the source collection. Also test navigating to related collections from metadata.

**Acceptance Scenarios**:

1. **Given** a visitor navigated to an item from a specific collection, **When** they view the item, **Then** they see a breadcrumb or back button indicating the source collection (e.g., "← Music Collection" or "Home > Collections > Music > [Item]")
2. **Given** a visitor is viewing an item that belongs to multiple collections, **When** metadata is visible, **Then** they see a "Part of Collections" section listing all collections, each as a clickable link
3. **Given** a visitor navigated directly to an item via URL (not from a collection), **When** they view the item, **Then** they see a general navigation option like "← All Items" or "← Browse"
4. **Given** a visitor is viewing an item, **When** they click a collection link in metadata, **Then** they navigate to that collection's page (preserving view mode if coming from a specific view)

---

### User Story 4 - Sequential Item Navigation (Priority: P3)

A visitor viewing an item detail page can navigate to the next or previous item in chronological order (or collection order if coming from a collection), allowing them to browse through items sequentially without returning to the list view.

**Why this priority**: Nice-to-have feature that improves browsing flow for visitors who want to explore multiple items in sequence. Can be added later without affecting core functionality.

**Independent Test**: Can be tested by navigating to an item and using next/previous buttons to move through items in sequence. Verify order matches the source list or collection.

**Acceptance Scenarios**:

1. **Given** a visitor is viewing an item and there are newer items in the same context, **When** they look for navigation options, **Then** they see a "Next" button or arrow to navigate to the chronologically next item
2. **Given** a visitor is viewing an item and there are older items in the same context, **When** they look for navigation options, **Then** they see a "Previous" button or arrow to navigate to the chronologically previous item
3. **Given** a visitor is viewing the newest item, **When** they look for next navigation, **Then** the next button is disabled or hidden with a clear indicator
4. **Given** a visitor navigated from a collection, **When** they use next/previous navigation, **Then** they navigate within items from that collection (not all items globally)
5. **Given** a visitor navigated directly via URL, **When** they use next/previous navigation, **Then** they navigate through all public items chronologically

---

### Edge Cases

- How does the system handle items with missing or invalid thumbnails?
- How does the system display items with extremely long titles or descriptions?
- How does full-screen layout adapt to very tall or very wide embedded content (aspect ratio handling)?
- How does the system handle items with no tags or minimal metadata?
- What happens when a visitor tries to access an item slug that exists but has been marked private after being previously public?
- How does the page handle items with malformed or incomplete data fields?
- How does sequential navigation work when viewing the first or last item in a filtered/collection context?
- How does the system handle keyboard navigation (arrow keys for next/previous, escape to close metadata)?
- How does the metadata panel behave on mobile devices with limited screen width?
- What happens if an external embed (YouTube, Vimeo) fails to load or is region-restricted?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST generate static pages for all public items at canonical URLs following the pattern `/items/[slug]`
- **FR-002**: Item detail pages MUST support all item types (video, image, sound, interactive, post, note, pin, log) with appropriate rendering for each type
- **FR-003**: Item detail pages MUST use a full-screen immersive layout with minimal chrome, removing page titles, descriptions, and navigation bars (consistent with Spec 006 layout patterns)
- **FR-004**: Item detail pages MUST include a metadata toggle control (similar to MetadataFAB in workbook view) that shows/hides item metadata
- **FR-005**: Metadata panel MUST display: title, description, type, tags (as clickable links), created date, updated date, source URL (for external items), and public/private status (in dev mode only)
- **FR-006**: Item detail pages MUST set appropriate HTML meta tags including: page title (item title), description, Open Graph tags (og:title, og:description, og:image, og:url), and Twitter Card tags for social sharing
- **FR-007**: Item detail pages MUST display embedded content (videos, iframes, etc.) in a responsive full-screen layout that adapts to viewport size
- **FR-008**: Item detail pages for markdown content (notes, logs, posts) MUST render markdown with vibrant zone styling and appropriate typography
- **FR-009**: Item detail pages MUST show context-aware navigation: if accessed from a collection, show "back to [collection]" link; if accessed directly, show "back to items" or home link
- **FR-010**: Item detail pages for items belonging to multiple collections MUST display all collection memberships in metadata with links to each collection
- **FR-011**: Item detail pages MUST handle 404 cases: show helpful error page for non-existent slugs, and treat private items as 404 in production (show in dev mode with draft indicator)
- **FR-012**: Tag links in metadata MUST navigate to filtered item views (e.g., `/items/?tag=music`)
- **FR-013**: Item detail pages MUST be accessible via keyboard navigation (tab through controls, escape to close metadata)
- **FR-014**: System MUST generate OpenGraph image tags using item thumbnail if available, falling back to site default image
- **FR-015**: Sequential navigation (next/previous) MUST be contextual: navigate within collection if accessed from collection, navigate globally if accessed directly

### Key Entities

- **Item Detail View**: The rendered page for a single item, including:
  - Primary content area (full-screen display of video/image/iframe/markdown)
  - Metadata panel (toggleable sidebar or overlay)
  - Navigation context (breadcrumb or back link)
  - SEO metadata (title, description, Open Graph tags)
  - Sequential navigation controls (next/previous)

- **Metadata Panel**: Overlay or sidebar containing:
  - Item title
  - Item description
  - Item type
  - Tags (clickable)
  - Dates (created, updated)
  - Source URL (for external items)
  - Collection memberships
  - Draft/public status (dev mode only)

- **Navigation Context**: Information about how the visitor arrived at the item:
  - Source collection (if from collection)
  - Source view mode (if from collection)
  - Referrer path (for breadcrumb generation)

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of public items are accessible via canonical URLs in the format `/items/[slug]`
- **SC-002**: Item detail pages load and render primary content within 2 seconds on standard broadband connections
- **SC-003**: Metadata toggle responds to user interaction within 200 milliseconds
- **SC-004**: Item detail pages display correctly for all 8 item types (video, image, sound, interactive, post, note, pin, log) with type-appropriate rendering
- **SC-005**: SEO crawlers can successfully index item detail pages with accurate title, description, and image metadata
- **SC-006**: Shared links to item detail pages display correct preview cards on social platforms (Twitter, Facebook, LinkedIn) with title, description, and thumbnail
- **SC-007**: Users can navigate from item detail pages back to source context (collection or items list) in one click
- **SC-008**: Keyboard navigation (tab, enter, escape) works for all interactive elements on item detail pages
- **SC-009**: Private items return 404 status in production builds (show mode) and display correctly with draft indicators in development builds (create mode)
- **SC-010**: Tag links from item detail pages successfully filter items and display results

## Assumptions

- Items table has stable slug field that serves as unique identifier for URL generation
- VitePress supports dynamic route generation for `/items/[slug]` pattern via paths.js
- All item types can be rendered in a full-screen layout (some may require specific handling like video aspect ratios)
- Metadata panel UX can reuse patterns from workbook MetadataFAB component
- Navigation context can be tracked via route parameters or referrer headers
- Social sharing platforms respect standard Open Graph and Twitter Card meta tags
- Keyboard navigation patterns follow standard web accessibility practices
- Sequential navigation order defaults to chronological by created_at DESC (newest first)
- Items with missing thumbnails can fall back to type-specific default images or site logo
- External embeds (YouTube, Vimeo) provide responsive iframe APIs for full-screen display

## Dependencies

- VitePress data loader for items (items.data.js) must provide all item data
- VitePress paths.js generation for dynamic `/items/[slug]` routes
- Existing full-screen layout patterns from Spec 006 (New-Media Styling)
- MetadataFAB component patterns from Spec 012 (Workbook View)
- Tag filtering functionality for tag link navigation
- Zone styling (vibrant) for consistent visual aesthetic

## Out of Scope

- Commenting or discussion features on item pages
- Editing items from detail pages (separate admin workflow)
- Item versioning or history tracking
- Analytics tracking for item views (can be added separately)
- Related items recommendations
- Item favoriting or bookmarking
- Print-friendly layouts
- Downloadable item export
- Embedded social sharing buttons (may be added later)
- Item ratings or reactions

---

## Implementation Notes (2025-11-02)

### MVP Architecture

**Data Loading Pattern**: Uses VitePress data loader (`items.data.js`) instead of `paths.js` for consistency with existing codebase (log, collections). See ADR-010.

**Component Structure**:
- [ItemDetailView.vue](../../docs/.vitepress/components/items/ItemDetailView.vue) - Main wrapper with type switching
- [ItemMetadataPanel.vue](../../docs/.vitepress/components/items/ItemMetadataPanel.vue) - Expanding metadata card
- Type-specific renderers: PinDetail.vue, LogDetail.vue (new), plus 6 existing components

**Metadata Design**: Card-based expanding section (not sliding drawer) following universal design pattern.

**Key Decisions**:
1. Data loader pattern over `paths.js` (avoids MIME type errors)
2. Card-based metadata expansion (follows site-wide design system)
3. Simple 🔒 private indicator (minimalist approach)
4. FAB stacking: metadata "i" above admin "+" button

**Known Limitations**:
- SEO meta tags deferred (transformHead removed from config.mts)
- No ESC key or outside-click handlers (simplified for card design)
- Phases 5-7 not implemented (context navigation, sequential nav, polish)

See [SESSION-2025-11-02-MVP-COMPLETE.md](SESSION-2025-11-02-MVP-COMPLETE.md) for complete implementation details.
