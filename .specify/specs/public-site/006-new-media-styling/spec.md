# Feature Specification: Contemporary Art New-Media Styling

**Feature Branch**: `006-new-media-styling`
**Created**: 2025-10-21
**Updated**: 2025-11-01
**Status**: In Progress (Layout System Complete)
**Input**: User description: "The visitor facing site should have a contemporary art 'new-media' feel and styling that fits an art project site"

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)
- Visual Reference: [/VISUAL-ARCHITECTURE.md](../../VISUAL-ARCHITECTURE.md)

**Tables Used**: None (pure CSS/presentation layer)

**Depends On**: 
- Spec 010 (Multi-Type Creative Work) - styles media types

**Depended On By**: All specs that render UI

**Architectural Pattern**: None (presentation only)

**Related ADRs**: None (styling decisions)

---

## Clarifications

### Session 2025-10-21

- Q: Dark mode support approach? → A: Single cohesive dark aesthetic (no user toggle or OS preference detection)
- Q: Accessibility conformance level? → A: Best effort accessibility without formal WCAG compliance
- Q: Navigation transition between vibrant and immersive sections? → A: Instant context switch (no animated transition)
- Q: Performance target for initial page load? → A: Under 3 seconds on typical broadband
- Q: External media handling (clashing aesthetics)? → A: No special treatment (external media displays as-is)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - First-Time Visitor Experience (Priority: P1)

A first-time visitor arrives at mattfisher.io and immediately recognizes it as a contemporary art/new-media project site through its visual design, distinctive aesthetic choices, and artistic presentation style.

**Why this priority**: First impressions establish the site's identity as an art project. The visual language communicates the site's purpose and creative intent before users read any content.

**Independent Test**: Can be fully tested by loading any public page and evaluating whether the visual design clearly signals "contemporary art project" versus "standard blog" or "corporate portfolio". Delivers immediate brand recognition and sets visitor expectations.

**Acceptance Scenarios**:

1. **Given** a visitor arrives on the homepage, **When** the page loads, **Then** the visual styling (typography, layout, color palette, spacing) creates an immediate impression of a contemporary art/new-media project
2. **Given** a visitor navigates between different pages, **When** viewing content, **Then** the consistent art-project aesthetic reinforces the site's identity as a creative work
3. **Given** a visitor unfamiliar with the site, **When** they view any page, **Then** they can distinguish it from conventional blogs, portfolios, or corporate sites through distinctive visual choices

---

### User Story 2 - Content Readability Within Artistic Context (Priority: P2)

Visitors can comfortably read and engage with content (microblog posts, bookmarks, ideas) while experiencing the new-media aesthetic, without sacrificing usability for style.

**Why this priority**: The artistic styling must enhance rather than hinder content consumption. Users need to engage with the actual work (posts, ideas, media) within the aesthetic framework.

**Independent Test**: Can be tested by reading various content types (short posts, long-form text, linked media) and confirming that typography, contrast, spacing, and layout choices support comfortable reading while maintaining the artistic aesthetic.

**Acceptance Scenarios**:

1. **Given** a visitor is reading a microblog post, **When** viewing text content, **Then** typography choices (font selection, size, line height, spacing) support easy reading while contributing to the new-media feel
2. **Given** a visitor browses bookmark collections or idea spaces, **When** scanning multiple items, **Then** layout and visual hierarchy make content scannable while maintaining artistic presentation
3. **Given** varying lighting conditions and display contexts, **When** visitors view content, **Then** color and contrast choices ensure legibility across different viewing environments
4. **Given** content of varying lengths (brief posts to longer entries), **When** visitors read, **Then** the styling adapts appropriately to different content types without breaking the aesthetic

---

### User Story 3 - Visual Distinctiveness Across Sections (Priority: P3)

Different sections of the site maintain cohesive new-media aesthetic while having distinct visual identities: video/media areas provide immersive, minimal experiences while idea space explorer and microblog have vibrant, energetic presentations.

**Why this priority**: Distinct section aesthetics serve functional purposes - immersive styling for focused media consumption, vibrant styling for browsing and exploration - while the overall new-media coherence ties them together as parts of a single artistic project.

**Independent Test**: Can be tested by navigating between a video presentation page and the microblog/idea space, confirming that media areas feel immersive and distraction-free while content browsing areas feel vibrant and engaging, yet both are recognizably part of the same artistic vision.

**Acceptance Scenarios**:

1. **Given** a visitor views video or media content, **When** the page loads, **Then** the minimal, immersive color palette and reduced UI elements support focused viewing without distraction
2. **Given** a visitor navigates to the microblog or idea space explorer, **When** browsing content, **Then** vibrant digital colors create an energetic, distinct identity that encourages exploration
3. **Given** a visitor moves between video content and content browsing sections, **When** transitioning, **Then** the shift in visual intensity is immediate and purposeful (no animated transition) emphasizing the distinct aesthetic of each context while maintaining overall new-media coherence
4. **Given** multiple content types displayed together (e.g., embedded video within a microblog post), **When** viewing the page, **Then** visual treatments balance the immersive needs of media with the vibrant identity of the surrounding context

---

### Edge Cases

- External media (embedded content, bookmarked articles, external images) displays as-is without filters, overlays, or styling wrappers; potential aesthetic clashes are accepted as part of the curatorial context
- How does the styling adapt to very long-form content that might require traditional reading patterns?
- How does the new-media aesthetic translate to different viewport sizes (mobile, tablet, desktop, ultra-wide)?
- What happens when browser typography rendering varies significantly across platforms?
- How does the design handle users who increase font sizes or use reader modes for accessibility?
- How does the fixed dark aesthetic handle users who prefer light mode or have visual sensitivity to dark backgrounds?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Site MUST apply consistent new-media styling across all visitor-facing pages (homepage, microblog, idea space, bookmarks, about)
- **FR-002**: Typography selections MUST evoke contemporary art/new-media aesthetic (experimental, distinctive, or unconventional font choices appropriate to the medium)
- **FR-003**: Layout and spacing MUST reflect art-project sensibilities (generous whitespace, unconventional grid systems, or artistic composition principles)
- **FR-004**: Color palette MUST use a single cohesive dark aesthetic across the entire site with no user toggle or OS preference detection
- **FR-004a**: Color palette MUST support context-specific aesthetics within the dark theme: video/media content areas use minimal, immersive dark palettes that support focused viewing; idea space explorer and microblog sections use vibrant digital colors against dark backgrounds for distinct, energetic identity
- **FR-004b**: Video and media presentation areas MUST use restrained dark color schemes (deep/black backgrounds, minimal UI chrome) to create immersive viewing experiences without visual distraction
- **FR-005**: Visual elements (borders, dividers, backgrounds, accents) MUST contribute to art-project feel rather than conventional web design patterns
- **FR-005a**: External media (embedded content, bookmarked articles, external images) MUST display as-is without filters, overlays, or styling modifications that alter the original content
- **FR-006**: Styling MUST maintain readability and usability through best-effort accessibility practices (readable contrast for body text, legible font sizes, clear interactive elements) while prioritizing artistic expression over formal WCAG compliance
- **FR-007**: Responsive design MUST preserve new-media aesthetic across different viewport sizes and devices
- **FR-008**: Interactive elements (links, buttons, hover states) MUST have distinctive treatments that align with art-project aesthetic
- **FR-009**: Content hierarchy MUST be visually clear through artistic typography and layout choices rather than conventional web patterns
- **FR-010**: Site MUST feel cohesive as a single artistic work while allowing subtle section-specific variations

### Key Entities

- **Visual Theme**: The overall aesthetic system including color palette, typography scale, spacing rhythms, and compositional principles that define the new-media feel
- **Section Variants**: Context-specific styling variations for different site areas (microblog, idea space, bookmarks) that maintain cohesion while providing contextual distinctiveness
- **Content Presentation Styles**: Styling treatments for different content types (text posts, external links, embedded media, timestamps, metadata) within the artistic framework

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 80% of first-time visitors recognize the site as an art/creative project rather than a standard blog or portfolio (measured through user testing or feedback)
- **SC-002**: Visitors can comfortably read content of varying lengths (100-2000 words) without readability issues despite artistic styling choices
- **SC-003**: Page aesthetic remains cohesive and recognizable across all viewport sizes from 320px mobile to 2560px+ desktop displays
- **SC-004**: Interactive elements are discoverable and usable within the first 10 seconds of page exploration
- **SC-005**: Visual styling loads and renders without significant layout shifts or progressive enhancement issues that break the aesthetic
- **SC-006**: Initial page load completes within 3 seconds on typical broadband connections (allowing for custom font loading and artistic CSS)

## Assumptions

- The site's technical stack supports custom typography (web fonts or system font stacks) and modern CSS layout capabilities
- The primary audience appreciates or expects experimental/artistic web design rather than conventional patterns
- Content will remain primarily text-based with occasional embedded media, not heavily image or video-centric
- Best-effort accessibility practices are valued but formal WCAG compliance is not required when it conflicts with artistic vision
- The new-media aesthetic should feel contemporary and current, not dated or referencing specific historical art movements unless intentionally
- Visitors access the site through modern browsers with CSS support (no degradation required for legacy browsers)

## Dependencies

- Existing site content and structure remain compatible with new styling approach
- Any content management or publishing workflows can accommodate artistic presentation styles
- Performance budget targets 3-second initial load time, allowing for custom typography and artistic CSS complexity

## Out of Scope

- Redesigning site architecture or information hierarchy (focuses only on visual styling)
- Creating custom illustrations, graphics, or branded imagery (focuses on typographic and layout-based aesthetics)
- Interactive animations or motion design (transitions between sections are instant, not animated)
- Audio or multimedia elements as part of the aesthetic
- Gamification or interactive art experiences embedded in the design
- User-selectable themes or style variations (single cohesive aesthetic)

---

## Implementation Notes

### Layout System Architecture (Completed 2025-11-01)

**Custom Layout Implementation** - Replaced VitePress default layout with clean, full-width structure:

**Files Modified**:
- `docs/.vitepress/theme/Layout.vue` - Custom single-content-area layout
- `docs/index.md` - Removed page titles/descriptions
- `docs/items/index.md` - Removed page titles/descriptions
- `docs/collections/index.md` - Removed page titles/descriptions
- `docs/log/index.md` - Removed page titles/descriptions
- `docs/admin/index.md` - Removed page titles/descriptions

**Layout Structure**:
```
.custom-layout (100vw)
  ├── .content-area (single full-width main)
  │   └── <Content /> (VitePress markdown rendering)
  └── <FABStack> (floating navigation)
```

**Key Features**:
- **No VitePress chrome**: Removed default nav, sidebar, aside elements completely
- **Full viewport width**: Content area uses 100vw with strategic padding
- **FAB-based navigation**: Floating Action Button stack provides context-aware navigation
- **Reserved spacing**: 120px-160px right padding for FABs, 32px-64px left padding
- **Clean content start**: No page titles or descriptions - content begins immediately
- **Responsive scaling**: Adapts from mobile (80px/24px) to ultra-wide (160px/64px) padding

### Gallery System (Completed 2025-11-01)

**Unified Content Gallery** - Consistent multi-column layout across all content sections:

**Files Created**:
- `docs/.vitepress/components/gallery/ContentGallery.vue` - Unified grid component
- `docs/.vitepress/components/gallery/CollectionThumbnail.vue` - Collection collage generation
- `docs/.vitepress/components/gallery/LogEntryCard.vue` - Hybrid image/text cards

**Grid Specifications**:
- **Base columns**: `minmax(220px, 1fr)` with 1.25rem gap
- **Large screens (1920px+)**: `minmax(200px, 1fr)`
- **Ultra-wide (2560px+)**: `minmax(180px, 1fr)`
- **Mobile (≤768px)**: `minmax(180px, 1fr)` with 1rem gap
- **Small mobile (≤480px)**: `minmax(160px, 1fr)` with 0.75rem gap

**Component Mapping**:
- Items (video/image/sound/interactive/post/note/pin) → ItemCard
- Collections → CollectionThumbnail (1-4 item collages)
- Log entries → LogEntryCard (image when available, text preview fallback)

**Design Principles**:
- Dense, information-rich layouts maximizing screen real estate
- Chronological sorting (most recent first) across all content types
- No type grouping headers (pure visual flow)
- Full-width utilization on all viewport sizes

### Admin Dashboard (Completed 2025-11-01)

**Full-Width Tool Grid** - Consistent with gallery density:
- Base: `minmax(240px, 1fr)` with 1.25rem gap
- 1920px+: `minmax(220px, 1fr)`
- 2560px+: `minmax(200px, 1fr)`

### Visual Aesthetic

**Current Implementation Status**:
- ✅ Full-width, immersive layout system
- ✅ Dense, gallery-focused content presentation
- ✅ Minimal chrome (FAB navigation only)
- ✅ Responsive grid systems with breakpoints
- ⏳ Typography selection (pending)
- ⏳ Color palette refinement (pending)
- ⏳ Zone-specific theming (vibrant vs immersive) (pending)
