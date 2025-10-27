# Feature Specification: External Media Strategy

**Feature Branch**: `003-external-media-strategy`
**Created**: 2025-10-20
**Updated**: 2025-10-26
**Status**: Draft
**Input**: User description: "the site will be deployed via github action to cloudflare as a static site. avoid repo bloat. do not store unnecessary media files in the dist build. Do not store thumbnails for pins -- use publicly available images for all pins."

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)

**Tables Used**: 
- `items` (stores external media URLs in JSON data field)

**Depends On**: 
- Spec 010 (Multi-Type Creative Work) - uses items table for media URL storage

**Architectural Pattern**: 
- JSON data fields (store URLs, not binary data)

**Related ADRs**: 
- ADR-002 (Static-Only Deployment)
- ADR-006 (Storage Architecture)

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Fast Page Load with External Images (Priority: P1)

As a Create mode user or Show mode visitor, I need pin thumbnails to load quickly from external sources, so that I experience fast page loads without delays caused by large local media files.

**Why this priority**: This is the foundation for lightweight deployment and fast user experience. Using external images (OpenGraph, social media CDNs) eliminates repo bloat and enables instant global CDN delivery. Core value for both Create mode and Show mode users.

**Independent Test**: Can be fully tested by loading a page with 100 pins and verifying that all thumbnails load from external URLs (not local files), page loads in under 3 seconds on 3G, and repository size remains minimal after deployment.

**Acceptance Scenarios**:

1. **Given** I have pins with URLs from various sources (Twitter, YouTube, articles), **When** I view them in Create mode or Show mode, **Then** thumbnails are fetched from external OpenGraph images or platform CDNs
2. **Given** I add a new pin with a URL, **When** the system extracts metadata, **Then** it stores only the external image URL (no local download) and displays the thumbnail by referencing that external URL
3. **Given** I view a page with 100 pins, **When** the page loads, **Then** it completes in under 3 seconds on standard 3G connection because no large local media files are included in the build
4. **Given** I deploy the site, **When** I check the repository size, **Then** the dist/ build contains minimal media (only essential UI assets), not thousands of pin thumbnails

---

### User Story 2 - Graceful Fallback for Missing Images (Priority: P2)

As a user viewing pins, I need to see placeholder images when external URLs fail to load, so that broken or missing thumbnails don't create a poor visual experience.

**Why this priority**: External URLs can break (404, CORS, rate limits). Graceful fallbacks ensure consistent UX even when external sources fail. Valuable independently—improves reliability without blocking core external media strategy.

**Independent Test**: Can be fully tested by creating pins with invalid image URLs, viewing them in Create mode, and verifying that placeholder images appear instead of broken image icons.

**Acceptance Scenarios**:

1. **Given** a pin has an external image URL that returns 404, **When** I view that pin, **Then** I see a placeholder thumbnail (default image) instead of a broken image icon
2. **Given** an external image URL is blocked by CORS, **When** the browser attempts to load it, **Then** the system detects the failure and displays a placeholder thumbnail
3. **Given** I have pins from multiple external sources, **When** some image URLs fail to load, **Then** failed images show placeholders while successfully loaded images display normally
4. **Given** I manually create a pin without providing a thumbnail URL, **When** I view the pin, **Then** it displays a default placeholder thumbnail until I add a valid image URL

---

### User Story 3 - Efficient Build & Deployment (Priority: P3)

As the site owner, I need the build process to skip downloading and storing external media files, so that deployments are fast and the repository remains lightweight over time.

**Why this priority**: Prevents repo bloat and enables fast CI/CD. Critical for long-term maintainability but doesn't directly affect user experience. Can be validated through build metrics rather than user interaction.

**Independent Test**: Can be fully tested by running a build with 1000 pins, verifying that no external thumbnails are downloaded to dist/, and confirming that the entire build completes in under 2 minutes.

**Acceptance Scenarios**:

1. **Given** I have 1000 pins with external image URLs, **When** I run the build process, **Then** no thumbnail images are downloaded to the dist/ directory (only external URLs are stored in data files)
2. **Given** I check the repository after multiple builds, **When** I review the dist/ size, **Then** it remains consistently small (<10 MB excluding code) regardless of how many pins exist
3. **Given** I trigger a deployment, **When** the build process completes, **Then** it finishes in under 2 minutes because no media download or processing occurs
4. **Given** I inspect the build output, **When** I check for media files, **Then** I find only essential UI assets (logos, icons, default placeholders) and no pin-specific thumbnails

---

### Edge Cases

- What happens when an external image URL uses HTTPS but the cert is expired? (Fallback to placeholder; browser security prevents mixed content)
- What happens when an external CDN rate-limits requests? (Images fail to load initially; fallback to placeholder; retry on next page load)
- What happens when OpenGraph metadata provides no image URL? (Use platform-specific default or generic placeholder)
- What happens when an external image URL redirects? (Browser follows redirect transparently; if final destination fails, fallback activates)
- What happens when pins are viewed offline (PWA/cached)? (External images won't load; placeholders appear; acceptable degradation for offline mode)
- What happens when an external image is extremely large (10MB+)? (User's browser handles loading; may be slow but doesn't affect build size or deployment)
- What happens when a pin URL is from a platform with aggressive CORS policies (e.g., Instagram)? (Image may not display; fallback placeholder used; acceptable trade-off for external strategy)

## Requirements *(mandatory)*

### Functional Requirements

#### External Image Sourcing

- **FR-001**: System MUST extract thumbnail URLs from pin source URLs using OpenGraph metadata (`og:image` tag)
- **FR-002**: System MUST store only external image URLs (not download or cache images locally) for pin thumbnails
- **FR-003**: System MUST support fallback hierarchy: OpenGraph image → platform-specific CDN URL → default placeholder
- **FR-004**: System MUST use platform-specific CDN URLs when available (Twitter media CDN, YouTube thumbnails, Reddit previews)
- **FR-005**: System MUST NOT include pin thumbnail images in the build output (dist/ directory)

#### Fallback & Error Handling

- **FR-006**: System MUST display placeholder thumbnail when external image URL returns 404 or 5xx error
- **FR-007**: System MUST display placeholder thumbnail when external image fails to load due to CORS restrictions
- **FR-008**: System MUST display placeholder thumbnail when pin has no valid thumbnail URL
- **FR-009**: System MUST provide at least one default placeholder image for pins without valid thumbnails
- **FR-010**: System MUST handle image loading failures gracefully without breaking page layout or functionality

#### Build & Deployment Optimization

- **FR-011**: Build process MUST NOT download external images from pin URLs
- **FR-012**: Build process MUST generate data files containing external image URLs only (JSON, structured data)
- **FR-013**: Build output MUST exclude pin-specific media files from dist/ directory
- **FR-014**: Build output MUST include only essential UI assets (logos, icons, default placeholder images)
- **FR-015**: Build process MUST complete without network requests to external pin image URLs

#### Performance & UX

- **FR-016**: System MUST load pages with 100 pins in under 3 seconds on standard 3G connection
- **FR-017**: System MUST lazy-load external images as user scrolls (defer off-screen images)
- **FR-018**: System MUST use responsive image sizing (request appropriate dimensions from external sources when possible)
- **FR-019**: System MUST allow browsers to cache external images per standard HTTP cache headers
- **FR-020**: System MUST handle slow-loading external images without blocking page interactivity

#### Data Storage

- **FR-021**: Pin data MUST store external thumbnail URL as a string field
- **FR-022**: Pin data MUST NOT store base64-encoded images or binary data
- **FR-023**: System MUST persist external image URLs across builds and deployments
- **FR-024**: System MUST allow manual override of external image URL (user can specify custom thumbnail URL)

### Key Entities

- **Pin** (extended from core feature): Includes `thumbnail_url` field storing external image URL (OpenGraph image, platform CDN, or default placeholder). No local file path or binary data stored.

- **External Image Source**: (Conceptual) Represents the origin of a pin's thumbnail with source type (OpenGraph, Twitter CDN, YouTube CDN, Reddit Preview, Default Placeholder) and URL. Not stored as separate entity—just metadata extraction logic.

- **Placeholder Image**: Default fallback thumbnail used when external images fail to load. Stored as static UI asset in repository (one or more default images). Not pin-specific.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Pages with 100 pins load in under 3 seconds on standard 3G connection with all external thumbnails loaded or placeholders displayed

- **SC-002**: Build output (dist/ directory) remains under 10 MB excluding code dependencies, regardless of number of pins (tested with 1000+ pins)

- **SC-003**: Build process completes in under 2 minutes for 1000 pins without downloading external images or making network requests to pin URLs

- **SC-004**: Zero pin-specific media files exist in dist/ directory after build—only essential UI assets (logos, icons, default placeholders)

- **SC-005**: Repository size remains stable over time—adding 500 pins increases repo size by less than 100 KB (only data files, no images)

- **SC-006**: External image fallback works reliably—100% of pins with failed external URLs display placeholder thumbnails instead of broken images

- **SC-007**: Lazy loading defers off-screen images—only visible pins load thumbnails on initial page render, reducing initial bandwidth by 70%+ for pages with 100+ pins

- **SC-008**: Deployment via CI/CD completes in under 5 minutes total (build + deploy) for full site with 2000+ pins

## Assumptions

- **Single-User Architecture**: System designed for single user (site owner) only. Site owner adds pins with external image URLs. No multi-user image management or upload workflows required.

- **Local Development Environment**: Metadata extraction and pin creation happen on local development machine. Build process runs locally to generate static output with external image references.

- **Local-Only Data Processing**: OpenGraph extraction and thumbnail URL determination occur during local development, not in production. Extracted URLs stored in local data files, then built into static site.

- **No Production Image Processing**: Published static site (Gallery) displays external images via URL references only. No server-side image proxy, resizing, or optimization in production. All image URLs finalized at build time.

- **Static-Only Deployment**: Production site is pure static HTML/CSS/JS deployed to Cloudflare Pages or similar. External images loaded client-side via browser. No server-side rendering or image serving.

- **OpenGraph Support**: Assume most modern websites provide OpenGraph `og:image` metadata. Sites without OpenGraph fall back to platform-specific CDNs or placeholders.

- **Platform CDN Availability**: Assume major platforms (Twitter, YouTube, Reddit) provide reliable CDN URLs for thumbnails. Platform-specific extraction logic deferred to planning.

- **CORS & External Hosting**: Assume some external images will have CORS restrictions. Acceptable trade-off—placeholders used when CORS blocks loading.

- **Browser Image Caching**: Assume browsers cache external images per standard HTTP cache headers. No custom caching layer needed.

- **Lazy Loading Native Support**: Assume modern browsers support native lazy loading (`loading="lazy"` attribute). Polyfill deferred to planning if needed.

- **Default Placeholder Design**: Assume single default placeholder image is sufficient for MVP. Multiple themed placeholders (by content type) deferred to post-MVP.

- **External URL Persistence**: Assume external image URLs remain stable over time. Broken URLs handled via fallback, not proactive re-validation.

- **No Image Optimization**: Assume external sources provide reasonably optimized images. No custom image resizing or compression for MVP.

## Dependencies

- Core Idea-Space Explorer feature (spec 001-idea-space-explorer) - Pin data model and Studio/Gallery interfaces
- OpenGraph metadata extraction library for local development (to be selected during planning)
- Lazy loading implementation (native browser support or polyfill)
- Default placeholder image asset (UI design)
- Local development environment (Node.js, build tools)

## Scope Boundaries

### In Scope for MVP

- Extracting thumbnail URLs from OpenGraph metadata
- Storing external image URLs (no local download)
- Displaying external images via URL reference in UI
- Fallback to placeholder for failed external images
- Lazy loading for off-screen images
- Build process that excludes external media from dist/
- Platform-specific CDN URL extraction (Twitter, YouTube, Reddit)
- Single default placeholder image

### Explicitly Out of Scope

- **Server-side image proxy** (deferred post-MVP) - no intermediate caching layer
- **Image optimization/resizing** (deferred post-MVP) - rely on external sources
- **Multiple themed placeholders** (deferred post-MVP) - single default for MVP
- **Proactive URL validation** (deferred post-MVP) - fallback on load failure only
- **Custom CDN or image hosting** (out of scope permanently) - external sources only per architectural constraint
- **Base64-encoded inline images** (out of scope permanently) - increases build size
- **Local media file storage** (out of scope permanently) - violates repo bloat constraint
- **Image upload/hosting service** (out of scope permanently) - users provide URLs
- **Screenshot/thumbnail generation** (deferred post-MVP) - extract from existing sources only
- **Video thumbnail extraction** (deferred post-MVP) - use platform defaults or manual URLs

### Architectural Constraints

This specification documents architectural decisions that drive implementation:

- **Deployment Target**: Static site deployed via GitHub Actions to Cloudflare Pages (no server-side image processing)
- **Repo Bloat Prevention**: No media files in repository or build output (data files only)
- **External-Only Strategy**: All pin thumbnails sourced from external URLs (OpenGraph, platform CDNs)
- **Build Performance**: Build process must not download or process external images
- **CDN Delivery**: Rely on external CDNs (social platforms, content sites) for image delivery

### Constitutional Validation

This feature aligns with mattfisher.io Constitution v1.0.0:

- **Principle I (Portability First)**: External image URLs are exportable as data. No proprietary binary storage.
- **Principle II (Exploration Over Automation)**: Manual pin creation with URL input. No automatic media scraping beyond metadata extraction.
- **Principle III (Public/Private Explicit)**: Gallery shows only public pins with external images. Private pins with external URLs remain private.
- **Principle IV (Simple Data Model)**: Adds single `thumbnail_url` field to Pin entity. Minimal complexity.
- **Principle V (Spatial Metaphor)**: Thumbnails displayed on canvas via external URLs. No paradigm shift—just data source change.

**Build-Time Optimization**: Aligns with Constitution Principle II (Build-Time Optimization)—external image strategy enables fast builds and static deployment without runtime dependencies.

