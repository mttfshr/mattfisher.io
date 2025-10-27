# Feature Specification: Item Sharing and Bluesky Posting

**Feature Branch**: `008-item-sharing-and-bluesky-posting`
**Created**: 2025-10-25
**Updated**: 2025-10-26
**Status**: Draft
**Input**: User description: "The site will need social posting capabilities to share individual items (videos, images, sound clips, interactives, log entries, notes). We need to establish paths for items so they can be shared externally. Each item should have a canonical URL structure that allows direct linking. When an item belongs to multiple collections, we need to determine how to handle the URL structure—whether there is a primary collection context or if items have a universal URL independent of collections. We will rely on og-tags for shared item metadata to ensure rich previews on social platforms. We will not expose a 'share this' style link. Users should be able to copy the URL from the browser address bar to share. As the site owner my primary social network is Bluesky and in Create mode I want to be able to mark items for posting to Bluesky. The item needs the Show mode canonical URL, so the posting needs to take place after build and deployment. The posting process should be as automated as possible, ideally via an API integration. Users should be able to configure Bluesky posting settings in Create mode, including authentication and post text. When an item is posted to Bluesky, it should include an appropriate link based on whether it is my own creation (link points back to my site), or if I am posting a pin (use the original source link)."

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)
- Implementation Roadmap: [/IMPLEMENTATION-ROADMAP.md](../../IMPLEMENTATION-ROADMAP.md)

**Tables Used**: 
- `items` (uses) - Reads items for URL generation and metadata

**Depends On**: 
- Spec 010 (Multi-Type Creative Work) - provides items table with slug field

**Depended On By**: None (sharing layer for items)

**Architectural Pattern**: 
- Canonical URLs (/items/[slug] for universal access)
- Open Graph metadata generation
- Post-build automation (Bluesky API integration)

**Related ADRs**: 
- ADR-006 (Storage Architecture - item slugs for URLs)
- ADR-007 (Foundation Architecture - slug field for SEO)

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Canonical Item URLs with Open Graph (Priority: P1)

As a site visitor, when I view any item (video, image, post, note) in Show mode, I see a clean canonical URL in my browser address bar that I can copy and share, and when that URL is shared on social platforms, it displays with rich preview metadata (title, description, image).

**Why this priority**: Canonical URLs are the foundation for all sharing—without them, items can't be reliably linked or shared. Open Graph metadata ensures shared links look professional on social platforms. This works independently and enables all subsequent sharing features.

**Independent Test**: Can be fully tested by accessing item URLs directly, verifying canonical URL format, copying URL to clipboard, and pasting into social platform post composer to confirm Open Graph preview displays correctly. No Bluesky integration required.

**Acceptance Scenarios**:

1. **Given** I am viewing an item in Show mode, **When** I look at the browser address bar, **Then** I see a canonical URL in the format `/items/[item-id]` (per spec 012 URL architecture)
2. **Given** I want to share an item, **When** I copy the URL from the address bar, **Then** the URL is clean (no collection context in the path) and works as a direct link to the item
3. **Given** I paste an item URL into a social platform post, **When** the platform fetches metadata, **Then** it displays a rich preview with the item's title, description, and representative image via Open Graph tags
4. **Given** an item belongs to multiple collections, **When** I view it in any collection context, **Then** the canonical URL remains the same (`/items/[id]`) regardless of collection
5. **Given** Open Graph tags are embedded in item pages, **When** shared on platforms like Twitter, Facebook, or Bluesky, **Then** the preview displays consistently with appropriate title, description, and image

---

### User Story 2 - Mark Items for Bluesky Posting (Priority: P2)

As the site author in Create mode, I can mark items (my creative work or pins) to be posted to Bluesky, configure posting settings including authentication and post text templates, so that I can automate sharing my work and curated pins on my primary social network.

**Why this priority**: Enables author to queue items for social posting without manual copy/paste. Configuration interface for Bluesky auth and post templates provides control over posting workflow. Builds on P1 canonical URLs since posts need Show mode URLs.

**Independent Test**: Can be fully tested by marking an item for Bluesky posting in Create mode, configuring Bluesky auth credentials, setting post text template, and verifying the item is flagged/queued for posting. No actual Bluesky API call required for this test.

**Acceptance Scenarios**:

1. **Given** I am viewing an item in Create mode, **When** I access item settings, **Then** I see an option to "Mark for Bluesky posting"
2. **Given** I mark an item for posting, **When** I configure posting settings, **Then** I can provide custom post text or use a template (e.g., "{title} - {description}")
3. **Given** I need to authenticate with Bluesky, **When** I access Bluesky settings in Create mode, **Then** I can enter my Bluesky handle and app password to authorize posting
4. **Given** I mark a creative work item (my video, image, post), **When** I configure the post, **Then** the link defaults to the item's canonical Show mode URL on my site
5. **Given** I mark a pin (bookmark of external content), **When** I configure the post, **Then** the link defaults to the original source URL (not my site)

---

### User Story 3 - Automated Bluesky Posting After Deployment (Priority: P3)

As the site author, after I build and deploy the site to Show mode, items marked for Bluesky posting are automatically posted to my Bluesky account via API integration, including appropriate links (canonical URL for my work, original URL for pins), so that I don't have to manually share each item.

**Why this priority**: Completes the automated posting workflow—converting marked items into actual Bluesky posts after deployment. Requires Show mode URLs to exist, so must happen post-build. Delivers full automation value but can be added after manual marking/config works.

**Independent Test**: Can be fully tested by marking items, running build/deployment, triggering post-deployment script, and verifying items are posted to Bluesky with correct text and links. Works independently as post-deployment automation.

**Acceptance Scenarios**:

1. **Given** I have marked items for Bluesky posting, **When** the Show mode build completes and is deployed, **Then** a post-deployment process runs to publish marked items to Bluesky
2. **Given** a creative work item is posted, **When** the Bluesky post is created, **Then** it includes the item's canonical Show mode URL pointing back to my site
3. **Given** a pin item is posted, **When** the Bluesky post is created, **Then** it includes the original source URL (external link) not my site's URL
4. **Given** an item has been successfully posted, **When** I check Create mode, **Then** the item shows a "posted" status or timestamp indicating when it was shared
5. **Given** posting fails for an item (API error, auth issue), **When** I check Create mode, **Then** I see an error message with details so I can retry or fix the issue

---

### Edge Cases

- What happens when an item is marked for posting but then deleted before deployment? (Item is removed from posting queue; no post created)
- What happens when Bluesky authentication expires or credentials are invalid? (Posting fails gracefully with clear error; items remain marked for retry after re-auth)
- What happens when an item's canonical URL is very long (due to long item ID or slug)? (URL works but may look unwieldy; consider URL shortening or slug optimization)
- What happens when Open Graph image fails to load or doesn't exist? (Fallback to default site image or text-only preview; share link still works)
- What happens when the same item is marked for posting multiple times? (System detects duplicate and either prevents re-marking or tracks posting history)
- What happens when post text template exceeds Bluesky character limit (300 characters)? (Truncate with ellipsis or warn author in Create mode; ensure link always fits)
- What happens when Show mode URL structure changes after items are marked? (URLs update to new structure; posted items may have outdated links if already published)

## Requirements *(mandatory)*

### Functional Requirements

#### Canonical URLs and Open Graph (User Story 1)

- **FR-001**: System MUST provide canonical item URLs in the format `/items/[item-id]` for all items in Show mode
- **FR-002**: System MUST generate item detail pages (per spec 012) that display when accessing canonical URLs
- **FR-003**: System MUST embed Open Graph meta tags in item pages including `og:title`, `og:description`, `og:image`, `og:url`, `og:type`
- **FR-004**: System MUST display the canonical URL in the browser address bar when viewing items in Show mode
- **FR-005**: System MUST ensure canonical URLs remain consistent regardless of which collection context the item is viewed from
- **FR-006**: System MUST generate appropriate Open Graph images for each item type (video thumbnail, image preview, placeholder for text items)
- **FR-007**: System MUST allow users to copy canonical URLs directly from the browser address bar (no special "share button" required)

#### Bluesky Posting Configuration (User Story 2)

- **FR-008**: System MUST provide UI in Create mode to mark individual items for Bluesky posting
- **FR-009**: System MUST provide Bluesky settings in Create mode for authentication (handle, app password)
- **FR-010**: System MUST allow configuring post text templates with variables like `{title}`, `{description}`, `{url}`
- **FR-011**: System MUST distinguish between creative work items (my content) and pins (external content) when configuring post links
- **FR-012**: System MUST default to canonical Show mode URL for creative work items in Bluesky posts
- **FR-013**: System MUST default to original source URL for pin items in Bluesky posts
- **FR-014**: System MUST allow author to override default link behavior for specific items
- **FR-015**: System MUST store marked items with posting configuration in database until posted or unmarked

#### Post-Deployment Automation (User Story 3)

- **FR-016**: System MUST provide post-deployment script or process that publishes marked items to Bluesky after Show mode build
- **FR-017**: System MUST use Bluesky API with configured credentials to create posts
- **FR-018**: System MUST generate post text from template with variables replaced by item data
- **FR-019**: System MUST include appropriate link (canonical URL or original URL) based on item type
- **FR-020**: System MUST update item status in database after successful posting (posted flag, timestamp)
- **FR-021**: System MUST log posting failures with error details for author review
- **FR-022**: System MUST handle API rate limits gracefully (pause, retry, or queue remaining items)
- **FR-023**: System MUST provide mechanism to retry failed posts without re-marking items

### Key Entities

- **Canonical URL**: Single, permanent URL for an item (`/items/[item-id]`), used for sharing and social posting, independent of collection context
- **Open Graph Tags**: HTML meta tags embedded in item pages (og:title, og:description, og:image, og:url, og:type) for rich social media previews
- **Bluesky Post Configuration**: Settings for an item marked for posting, including post text template, link type (canonical vs original), posting status (pending, posted, failed)
- **Bluesky Credentials**: Author's Bluesky handle and app password stored in Create mode settings for API authentication
- **Post Text Template**: Configurable text pattern with variables (e.g., "{title} - {description} {url}") that generates actual post content
- **Posting Queue**: Items marked for Bluesky posting, processed by post-deployment script
- **Posting Status**: State of Bluesky posting for each item (not marked, pending, posted, failed), with timestamp and error details if applicable

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of items in Show mode have working canonical URLs that can be directly accessed and shared
- **SC-002**: Shared item links display Open Graph previews correctly on 95%+ of major social platforms (Twitter, Facebook, Bluesky, LinkedIn)
- **SC-003**: Author can mark an item for Bluesky posting and configure settings in under 1 minute
- **SC-004**: Post-deployment Bluesky posting completes for 50 marked items in under 5 minutes (excluding API rate limit delays)
- **SC-005**: 95%+ of Bluesky posts include correct link type (canonical for creative work, original for pins)
- **SC-006**: Failed Bluesky posts display clear error messages within 30 seconds of failure detection
- **SC-007**: Canonical URLs remain stable (unchanged) over time, ensuring shared links don't break
- **SC-008**: Post text templates respect Bluesky character limits (300 chars) for 100% of posts

## Assumptions

- **Canonical URL Structure**: Per spec 012, items use canonical URLs `/items/[item-id]` with item detail pages showing metadata and links to collections
- **Show Mode Only for Sharing**: Canonical URLs and Open Graph tags exist only in Show mode (production). Create mode URLs are local and not shareable.
- **Post-Deployment Timing**: Bluesky posting happens after Show mode build and deployment complete, ensuring canonical URLs exist and are publicly accessible
- **Bluesky API Integration**: Uses Bluesky's AT Protocol API for posting. Requires app password (not OAuth) for authentication.
- **Manual URL Copying**: No "share button" UI. Users copy URLs from browser address bar. This keeps UI minimal and relies on standard browser behavior.
- **Link Type Logic**: Creative work items (videos, images, posts, notes created by author) link to canonical URL. Pins (bookmarks) link to original source. Author can override per item.
- **Post Text Templates**: Author configures templates like "{title} - Check it out! {url}". Variables replaced with actual item data at posting time.
- **Single Bluesky Account**: System supports posting to one Bluesky account (the site author's). No multi-account or delegated posting.
- **Idempotent Posting**: Items marked and posted once are not automatically re-posted. Author must explicitly re-mark or use retry mechanism for failed posts.
- **Error Handling**: Posting failures (API errors, auth issues, rate limits) are logged but don't block deployment. Author reviews errors and retries manually.

## Dependencies

- Spec 012 (Workbook View) established canonical URL structure (`/items/[id]`) and item detail pages
- SQLite database with items table storing item data, posting configuration, and status (per ADR-006)
- VitePress static site generator for Show mode item detail pages with Open Graph tags
- Bluesky AT Protocol API for creating posts (requires handle and app password)
- Post-deployment script/hook capability (GitHub Actions, Netlify functions, or manual script)
- Open Graph meta tag generation for each item type (video, image, audio, text)
- URL slug generation for human-readable item URLs (optional enhancement; can use IDs initially)

## Out of Scope

- **"Share this" buttons** (users copy URLs from address bar; no UI buttons needed)
- **Posting to multiple social platforms** (Twitter, Facebook, Mastodon - Bluesky only for MVP)
- **Scheduled posting** (posts happen at deployment time, not scheduled times)
- **Post editing or deletion from UI** (use Bluesky app directly; no post management UI)
- **Posting analytics** (view counts, engagement metrics - deferred)
- **Automatic post generation** (author explicitly marks items; no auto-posting of new content)
- **Image upload to Bluesky** (posts include links only; no image attachments via API)
- **Thread posting** (single post per item; no multi-post threads)
- **Post previews before publishing** (author trusts template; no preview UI in Create mode)
- **URL shortening** (canonical URLs used as-is; consider shortening if URLs become problematic)

## Constitutional Alignment

This feature aligns with mattfisher.io Constitution v1.1.0:

- **Principle I (Portability First)**: Item URLs and Open Graph metadata are standard web formats; not locked to proprietary platforms
- **Principle II (Exploration Over Automation)**: Manual marking of items for posting; no algorithmic decisions about what to share
- **Principle III (Public/Private Explicit)**: Only Show mode items have shareable URLs; private items in Create mode are not exposed
- **Principle IV (Simple Data Model)**: Posting configuration stored in items table as JSON; no complex queue or job management tables
- **Principle V (Spatial Metaphor)**: Not directly applicable; sharing is external activity, not spatial organization
- **Principle VI (Minimal Viable Complexity)**: Start with Bluesky only; simple post-deployment script; defer multi-platform, scheduling, analytics
- **Principle VII (Test Coverage)**: URL generation, Open Graph tags, and posting logic are independently testable with sample items and mock Bluesky API
