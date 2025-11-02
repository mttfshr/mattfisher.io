# Feature Specification: Social Bookmark Sync

**Feature Branch**: `002-social-bookmark-sync`
**Created**: 2025-10-20
**Updated**: 2025-10-31
**Status**: Phase 3 Complete + Extended with Quick Pin Creator
**Input**: User description: "Create mode should be able to query and pull existing social media accounts to retrieve bookmarks and saved items to use as pins. This activity is a Create mode functionality and happens based on a manual trigger. It doesn't need to be scheduled or automated. All pins have thumbnails pulled from source platform. There should be a secondary way to attempt to get thumbnails for pins."

---

## ✨ Quick Pin Creator Extension (2025-10-31)

**Major Feature Addition**: Universal Quick Pin Creator with automatic identifier detection

The feature was extended beyond social bookmark syncing to include a **universal pin creation system** that dramatically simplifies manual pin creation. Instead of complex forms and multi-step workflows, users can now paste any identifier (ISBN, IMDb ID, URL, etc.) and instantly create a pin with auto-fetched metadata.

### Key Components

**1. Input Parser Service** (`scripts/services/input-parser-service.js`)
- Universal identifier detection supporting: ISBN, IMDb ID, TMDB ID, GitHub repos, YouTube URLs, generic URLs
- Pattern matching with regex for each identifier type
- Extensible architecture for adding new identifier types

**2. Movie Metadata Service** (`scripts/services/movie-service.js`)
- TMDB API integration for comprehensive movie metadata
- Supports both IMDb IDs and TMDB IDs
- Fetches: title, director, cast, genres, runtime, ratings, poster/backdrop images
- Transforms to pin format with auto-tagging

**3. QuickPinCreator Component** (`docs/.vitepress/components/admin/QuickPinCreator.vue`)
- Single input field for universal identifier
- Real-time type detection with visual feedback
- Color-coded platform badges
- Recent pins display
- Example cards for supported formats

**4. Universal API Endpoint** (`/api/pins/quick-create`)
- Smart routing to appropriate service based on detected type
- ISBN → BookService → Open Library API
- IMDb/TMDB → MovieService → TMDB API
- Duplicate detection
- Comprehensive error handling

**5. Admin Page** (`docs/admin/quick-pins.md`)
- User interface at `/admin/quick-pins`
- Documentation with examples
- Setup instructions

### Supported Identifier Types

| Type | Format | Example | Status |
|------|--------|---------|--------|
| ISBN (Books) | 10 or 13 digits | `9780142437247` | ✅ Implemented |
| IMDb ID (Movies) | tt + 7+ digits | `tt0111161` | ✅ Implemented |
| TMDB ID (Movies) | tmdb: + number | `tmdb:278` | ✅ Implemented |
| GitHub Repo | owner/repo | `facebook/react` | 🔍 Detected only |
| YouTube URL | youtube.com URL | `youtube.com/watch?v=...` | 🔍 Detected only |
| Generic URL | Any HTTP/HTTPS | `https://example.com` | 🔍 Detected only |

### User Experience

**Before (ManualPinCreator):**
1. Choose search mode (ISBN vs Title)
2. Enter search query
3. Review search results
4. Select the correct item
5. Fill out form (status, rating, notes)
6. Submit

**After (QuickPinCreator):**
1. Paste identifier (ISBN, IMDb ID, URL, etc.)
2. System auto-detects type and creates pin
3. Done!

### Setup Requirements

**Books (Open Library)**: No setup required - completely free and open

**Movies (TMDB)**: Add to `.env`:
```bash
TMDB_API_KEY=your_api_key_here
```
Get free API key from: https://www.themoviedb.org/settings/api

### Data Structures

**Book Pin** (via ISBN):
```json
{
  "type": "pin",
  "source_platform": "book",
  "data": {
    "thumbnail": "https://covers.openlibrary.org/...",
    "tags": ["book", "read", "subject", "author-name"],
    "book": {
      "isbn": "9780142437247",
      "authors": ["Author Name"],
      "publisher": "Publisher",
      "publishDate": "2000"
    }
  }
}
```

**Movie Pin** (via IMDb ID):
```json
{
  "type": "pin",
  "source_platform": "movie",
  "data": {
    "thumbnail": "https://image.tmdb.org/t/p/w500/...",
    "tags": ["movie", "watched", "drama", "director-name"],
    "movie": {
      "tmdbId": 278,
      "imdbId": "tt0111161",
      "director": "Director Name",
      "cast": ["Actor 1", "Actor 2"],
      "genres": ["Drama"],
      "runtime": 142,
      "releaseDate": "1994-09-23"
    }
  }
}
```

### Extensibility

The universal input pattern can easily be extended to support:
- Spotify URLs (tracks, albums, playlists)
- Podcast RSS feeds
- Article URLs (Open Graph metadata)
- Twitter/X URLs
- Place names (Maps integration)
- Recipe URLs
- TV shows (TMDB TV API)

All follow the same pattern: add detection → create service → add route → works automatically in UI

### Files Created

1. `scripts/services/input-parser-service.js` (221 lines)
2. `scripts/services/movie-service.js` (267 lines)
3. `docs/.vitepress/components/admin/QuickPinCreator.vue` (373 lines)
4. `docs/admin/quick-pins.md` (155 lines)
5. `scripts/test-input-parser.js` (50 lines)

### Files Modified

- `docs/.vitepress/dev-api/handler.js` - Added MovieService, InputParserService imports and `/api/pins/quick-create` endpoint

### Testing

All input parser tests passing ✅
- ISBN formats (with/without hyphens)
- IMDb IDs (standalone and in URLs)
- TMDB IDs (various formats)
- GitHub repos (owner/repo and URLs)
- YouTube URLs
- Generic URLs
- Unknown inputs (graceful fallback)

### Documentation

Full session documentation: [SESSION-2025-10-31-QUICK-PIN-CREATOR.md](./SESSION-2025-10-31-QUICK-PIN-CREATOR.md)

---

## 🔄 Implementation Simplifications (2025-10-29)

**Foundation work completed since original spec**:
- ✅ Items table with `type='pin'` support (Spec 010)
- ✅ CRUD patterns from Log (005) and Notes (011)
- ✅ Dev mode API infrastructure (ADR-010)
- ✅ OAuth tokens already in .env (skip OAuth flow implementation!)

**Simplified MVP scope** (see [tasks.md](./tasks.md)):
- **Skip**: OAuth flow implementation (we have refresh tokens)
- **Skip**: Token encryption (local .env sufficient for dev)
- **Skip**: Complex sync state tracking (simple last-sync timestamp)
- **Focus**: Platform API services → create pins with source metadata
- **Estimated**: 5-8 hours vs original 20-40 hours

**Original spec below preserved for requirements reference**

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)
- Implementation Roadmap: [/IMPLEMENTATION-ROADMAP.md](../../IMPLEMENTATION-ROADMAP.md)

**Tables Used**: 
- `items` (uses/inserts) - Creates pin-type items from synced bookmarks

**Depends On**: 
- Spec 010 (Multi-Type Creative Work) - provides items table and pin type

**Depended On By**: None (extends content population)

**Architectural Pattern**: 
- Type-driven polymorphism (creates pin-type items)
- External API integration (OAuth flows for platform access)

**Related ADRs**: 
- ADR-006 (Storage Architecture - pins stored as items)
- ADR-009 (Content Organization - pin type in database)

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Social Account Connection (Priority: P1)

As a Create mode user, I need to connect my content platform accounts (YouTube, Vimeo, Spotify, Bandcamp, Pinterest) and browser bookmarks to the app, so that I can authorize access to my saved items for import into my pin collection.

**Why this priority**: This is the foundation—without account connection, no bookmark syncing is possible. This story alone provides value by enabling users to see their connected accounts and manage permissions.

**Independent Test**: Can be fully tested by connecting a YouTube account via OAuth, seeing the account listed in Create mode settings, and verifying that the connection persists after page refresh. No bookmark import required for this test.

**Acceptance Scenarios**:

1. **Given** In Create mode, **When** I navigate to Settings or an admin view and click "Connect Platform", **Then** I see a list of supported platforms (YouTube, Vimeo, Spotify, Bandcamp, Pinterest, Browser Bookmarks) and can select one to connect
2. **Given** I select YouTube to connect, **When** I complete the OAuth flow, **Then** my account appears in the connected accounts list with username and connection status
3. **Given** I have connected accounts, **When** I want to revoke access, **Then** I can disconnect an account and it removes authorization and stops future syncing
4. **Given** I have multiple platform accounts, **When** I view my connections, **Then** I see all connected platforms with their usernames and last sync timestamps

---

### User Story 2 - Manual Bookmark Sync (Priority: P2)

As site owner in Create mode, I need to manually trigger a sync of my bookmarks/saved items from connected social accounts, so that I can import new content into my pin collection on demand without automatic polling.

**Why this priority**: This is the core sync functionality. Manual triggering respects Constitution Principle II (Exploration Over Automation)—user controls when to sync, not automatic background polling. Provides immediate value after connecting accounts.

**Independent Test**: Can be fully tested by connecting a social account with known bookmarks, clicking "Sync Now" for that platform, and verifying that new pins are created with correct URL, title, thumbnail, and source attribution. Test independently of automated polling.

**Acceptance Scenarios**:

1. **Given** I have connected my YouTube account with liked videos, **When** I click "Sync Now" for YouTube, **Then** the system retrieves my liked videos and creates new pins for items not already imported
2. **Given** I trigger a sync, **When** the sync completes, **Then** I see a summary showing number of new pins created, duplicates skipped, and any errors encountered
3. **Given** I have 500 saved items across platforms, **When** I sync for the first time, **Then** all items are imported as private pins within 60 seconds and I can view them on the Studio canvas
4. **Given** I previously synced saved items, **When** I sync again, **Then** only new items since last sync are imported (no duplicates based on URL matching)

---

### User Story 3 - Source Attribution & Management (Priority: P3)

As site owner in Create mode, I need to see which pins were imported from which content platform, so that I can understand the source of my ideas and manage synced content differently from manually created pins.

**Why this priority**: Provides context and enables differential management (e.g., bulk operations on YouTube likes or Spotify saves). Valuable independently—users can filter/organize by source even without ongoing sync.

**Independent Test**: Can be fully tested by syncing saved items from YouTube and Spotify, then filtering pins by source platform and verifying that correct pins appear for each platform. Test source badges are visible on pin cards.

**Acceptance Scenarios**:

1. **Given** I have synced pins from multiple platforms, **When** I view a pin that was imported, **Then** I see a source badge (e.g., "From YouTube" or "From Spotify") on the pin card
2. **Given** I want to organize imported content, **When** I filter pins by source, **Then** I see only pins from that platform (e.g., show only "YouTube liked videos")
3. **Given** I have synced and manually created pins, **When** I view my pin list, **Then** I can distinguish imported pins from manually created ones by their source attribution
4. **Given** I want to clean up old imports, **When** I select multiple pins by source filter, **Then** I can perform bulk operations (delete, tag, mark public) on imported content

---

### User Story 4 - Duplicate Detection & Handling (Priority: P4)

As site owner in Create mode, I need the system to detect when a bookmarked URL already exists as a pin, so that I don't create duplicate pins when syncing the same content from multiple platforms or re-syncing.

**Why this priority**: Prevents clutter and maintains data integrity. Important for user experience but the sync feature works without it (just creates duplicates). Can be added after basic sync is functional.

**Independent Test**: Can be fully tested by manually creating a pin with a specific URL, then syncing a social account that has the same URL bookmarked, and verifying that no duplicate pin is created and the sync summary reports the skip.

**Acceptance Scenarios**:

1. **Given** I have a pin with URL "https://example.com/article", **When** I sync bookmarks containing that same URL, **Then** no duplicate pin is created and the sync summary shows "1 duplicate skipped"
2. **Given** I bookmark the same URL on Twitter and Reddit, **When** I sync both platforms, **Then** only one pin is created from the first sync and the second sync skips it as a duplicate
3. **Given** I want to re-sync after deleting a previously imported pin, **When** I sync again, **Then** the system treats the deleted URL as new and imports it again
4. **Given** a bookmark URL has minor variations (trailing slash, query params), **When** I sync, **Then** the system normalizes URLs and correctly identifies duplicates (e.g., "example.com/page" matches "example.com/page/")

---

### User Story 5 - Sync History & Status Tracking (Priority: P5)

As site owner in Create mode, I need to see when my accounts were last synced and the results of each sync, so that I can understand if my imports are up-to-date and troubleshoot any sync issues.

**Why this priority**: Provides visibility and confidence. Not blocking for basic functionality but improves user experience and helps debug sync problems. Can be added once sync mechanics are solid.

**Independent Test**: Can be fully tested by performing multiple syncs over time, then viewing the sync history and verifying that each sync event is logged with timestamp, platform, item counts, and status (success/failure).

**Acceptance Scenarios**:

1. **Given** I have performed multiple syncs, **When** I view my sync history, **Then** I see a chronological list of sync events with platform, timestamp, and item counts (new/skipped/errors)
2. **Given** a sync fails due to API errors, **When** I view the sync status, **Then** I see an error message explaining what went wrong (e.g., "Twitter API rate limit exceeded") and when I can retry
3. **Given** I want to verify my imports are current, **When** I check the "Last Synced" timestamp for each platform, **Then** I can see how recently each account was synced
4. **Given** I have a large bookmark collection, **When** I view sync progress, **Then** I see a progress indicator showing items processed/total during active sync

---

### Edge Cases

- What happens when a social platform API is temporarily unavailable? (Sync fails gracefully with error message; user can retry later; no partial imports)
- What happens when OAuth token expires or is revoked by user on the platform? (System detects invalid credentials; prompts user to reconnect account; stops sync attempts until reauthorized)
- What happens when a bookmark has no title or thumbnail? (Pin created with URL as fallback title; default placeholder thumbnail used; the app records a missing thumbnail on the record. The set of items missing thumbnails can be acted upon to try to retireve a thumbnail in the future. NEEDS CLARIFICATION)
- What happens when syncing 5000+ bookmarks for the first time? (System processes in batches as per API limits on different services; shows progress; may take 3-5 minutes; rate limits API requests to avoid platform restrictions)
- What happens when user deletes a pin that was synced, then syncs again? (Duplicate detection skips deleted URL by default; user can optionally re-import via "Sync All" override)
- What happens when bookmark URL is invalid or returns 404? (Pin is skipped. Web content has a natural lifecycle and it is fine for content to die)
- What happens when two platforms have the same bookmark with different metadata (title/notes)? (First sync wins; second sync skips as duplicate; user can manually merge metadata if desired)
- What happens when user has both bookmarks and likes/favorites on a platform? (We will specify per platform settings whether to pull boomkarks, likes or both.)

## Requirements *(mandatory)*

### Functional Requirements

#### Account Connection

- **FR-001**: System MUST support connecting content platform accounts via OAuth 2.0 for: YouTube, Vimeo, Spotify, Bandcamp, Pinterest, and browser bookmarks (file-based import)
- **FR-002**: System MUST store connection credentials (OAuth tokens) securely on local development machine
- **FR-003**: System MUST allow users to disconnect/revoke platform connections from Studio settings
- **FR-004**: System MUST display list of connected platforms with platform name, username (where applicable), and last sync timestamp
- **FR-005**: System MUST handle OAuth errors gracefully (e.g., user denies permission, token invalid) with clear error messages

#### Manual Sync Trigger

- **FR-006**: System MUST provide a "Sync Now" action for each connected platform
- **FR-007**: System MUST fetch saved items from platform API when sync is manually triggered
- **FR-008**: User MUST be able to trigger sync on demand; automatic background polling is explicitly out of scope for MVP
- **FR-009**: System MUST display sync progress indicator during active sync operations
- **FR-010**: System MUST complete sync and show summary within 60 seconds for datasets up to 500 saved items

#### Saved Item to Pin Conversion

- **FR-011**: System MUST create new pins from imported saved items with URL, title, thumbnail, and source attribution
- **FR-012**: System MUST tag imported pins with platform-specific tag (e.g., #youtube-liked, #spotify-saved, #vimeo-liked, #bandcamp-collection, #pinterest-saved, #browser-bookmark)
- **FR-013**: System MUST set imported pins as private by default (user explicitly marks public later)
- **FR-014**: System MUST extract thumbnail from platform metadata (YouTube/Vimeo thumbnails, Spotify album art, Bandcamp cover art, Pinterest images, OpenGraph fallback)
- **FR-015**: System MUST preserve original item URL exactly as provided by platform API

#### Source Attribution

- **FR-016**: System MUST store source platform (YouTube/Vimeo/Spotify/Bandcamp/Pinterest/Browser) and import timestamp for each synced pin
- **FR-017**: System MUST display source badge on pin cards showing which platform the pin was imported from
- **FR-018**: System MUST allow filtering pins by source platform in Create mode interface
- **FR-019**: System MUST track sync source ID (platform-specific item ID) to enable future updates/refreshes

#### Duplicate Detection

- **FR-020**: System MUST detect duplicate URLs before creating pins during sync
- **FR-021**: System MUST normalize URLs (remove trailing slashes, ignore query params optionally) for duplicate matching
- **FR-022**: System MUST skip creating pins for URLs that already exist in user's collection
- **FR-023**: System MUST report number of duplicates skipped in sync summary
- **FR-024**: System MUST allow user to override duplicate detection with "Force Re-Import" option

#### Sync History & Status

- **FR-025**: System MUST log each sync event with timestamp, platform, item counts (new/skipped/errors), and status
- **FR-026**: System MUST display "Last Synced" timestamp for each connected account
- **FR-027**: System MUST show sync history with chronological list of past sync operations
- **FR-028**: System MUST capture and display error messages when sync fails (API errors, network issues, rate limits)
- **FR-029**: System MUST update sync status in real-time during active sync operations

#### Error Handling & Rate Limiting

- **FR-030**: System MUST respect platform API rate limits and throttle requests to avoid exceeding quotas
- **FR-031**: System MUST handle API errors gracefully (404, 401, 403, 429, 500) without crashing or corrupting data
- **FR-032**: System MUST retry failed requests with exponential backoff for transient errors
- **FR-033**: System MUST prompt user to reconnect account when OAuth token expires or is revoked
- **FR-034**: System MUST provide clear error messages explaining sync failures and suggested actions

#### Data Privacy & Security

- **FR-035**: System MUST store OAuth tokens encrypted at rest
- **FR-036**: System MUST NOT sync private/unlisted content unless explicitly authorized by platform API scope
- **FR-037**: System MUST allow user to revoke access and delete all synced data from a platform
- **FR-038**: System MUST comply with platform API terms of service regarding data usage and retention

### Key Entities

- **Connected Platform**: Represents an authorized content platform with platform type (YouTube/Vimeo/Spotify/Bandcamp/Pinterest/Browser), username (where applicable), OAuth credentials (encrypted, local storage), authorization scope, connection timestamp, and last sync timestamp.

- **Sync Event**: Represents a sync operation with platform, timestamp, status (in_progress/success/failure), items processed counts (new pins created, duplicates skipped, errors encountered), and error messages if any.

- **Imported Pin** (extends Pin entity from core feature): Pin with additional source metadata including source platform, source item ID, import timestamp, and source-specific tags. Inherits all base pin attributes (URL, title, thumbnail, tags, notes, position, visibility).

- **Platform Adapter**: (Internal concept) Represents platform-specific logic for OAuth flow (or file import for browser bookmarks), API endpoints, rate limits, and saved item data extraction. One adapter per platform (YouTubeAdapter, VimeoAdapter, SpotifyAdapter, BandcampAdapter, PinterestAdapter, BrowserBookmarksAdapter).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can connect a content platform via OAuth and see it listed in Studio settings within 30 seconds of completing authorization

- **SC-002**: Users can manually trigger a sync and import 100 saved items as new pins within 30 seconds with correct URL, title, thumbnail, and source attribution

- **SC-003**: Users can sync 500 saved items from a platform in under 60 seconds on first sync with all pins created successfully

- **SC-004**: Duplicate detection prevents creating redundant pins—syncing the same 100 items twice results in 100 pins created on first sync and 0 new pins (100 skipped) on second sync

- **SC-005**: Users can filter their pin collection by source platform and see only pins imported from that platform (e.g., show only "YouTube liked videos" or "Spotify saved tracks")

- **SC-006**: Sync summary displays accurate counts—number of new pins created, duplicates skipped, and errors encountered matches actual results

- **SC-007**: System handles API failures gracefully—when platform API returns error (rate limit, service unavailable), sync fails with clear error message and no partial/corrupt data

- **SC-008**: Users can disconnect a platform and all OAuth credentials are revoked within 5 seconds without affecting existing imported pins

- **SC-009**: Imported pins default to private visibility—zero imported pins appear in public Gallery unless user explicitly marks them public

- **SC-010**: Sync history accurately tracks all sync operations—users can view chronological list of past syncs with timestamps, platforms, and result counts

## Assumptions

- **Single-User Architecture**: System designed for single user (site owner) only. Site owner connects their personal social accounts. No multi-user support, account sharing, or admin delegation required.

- **Local Development Environment**: OAuth flows and sync operations run on local development machine. OAuth tokens stored locally. No remote sync service or cloud-based credential management needed.

- **Local-Only Token Storage**: OAuth credentials stored on local development machine only (encrypted file, local database, or environment variables). No remote credential server. Tokens never deployed to production static site.

- **No Production Authentication**: Published static site (Gallery) does not include sync functionality. Social bookmark sync is development-time tooling only. Gallery shows results of synced pins after build/deploy.

- **Development-Time Sync**: Syncing bookmarks happens during local development, not in production. User triggers sync locally, reviews imported pins in Studio, then builds/deploys static Gallery with curated content.

- **Platform Support**: MVP includes YouTube, Vimeo, Spotify, Bandcamp, Pinterest, and browser bookmarks. Platforms explicitly NOT supported: Twitter/X, Facebook, Instagram (user does not have accounts on these platforms).

- **OAuth Flow**: Assume OAuth 2.0 authorization code flow with PKCE for security for platforms that support it (YouTube, Vimeo, Spotify, Bandcamp, Pinterest). Browser bookmarks use file-based import. Runs locally in development environment. Specific OAuth library/framework deferred to planning phase.

- **API Rate Limits**: Assume standard platform rate limits (YouTube: Google API quotas, Vimeo: rate limits per tier, Spotify: Web API limits, Bandcamp: no official API - scraping considerations, Pinterest: API rate limits). System will throttle accordingly.

- **Saved Items Scope**: YouTube: liked videos and playlists. Vimeo: liked videos and watch later. Spotify: saved tracks, albums, and playlists. Bandcamp: collection/wishlist. Pinterest: saved pins. Browser: bookmark files (HTML export format). Platform-specific saved items only—no timeline/feed content.

- **Metadata Extraction**: Assume platforms provide basic metadata (URL, title, artist/creator, thumbnail) via API. YouTube/Vimeo provide video thumbnails. Spotify provides album art. Bandcamp provides cover art. Pinterest provides image URLs. Browser bookmarks may require OpenGraph fetch.

- **Sync Frequency**: Manual trigger only for MVP. Automated polling (daily, weekly) explicitly deferred to post-MVP per Constitution Principle II (no automation).

- **Data Retention**: Synced pins persist indefinitely as local user data. Disconnecting platform removes OAuth credentials but preserves previously imported pins unless user manually deletes them.

## Dependencies

- Core Idea-Space Explorer feature (spec 001-idea-space-explorer) - pins data model and Create mode interface
- OAuth 2.0 authentication library for local development (to be selected during planning)
- Platform-specific API SDKs or HTTP clients for YouTube, Vimeo, Spotify, Bandcamp, Pinterest APIs
- Browser bookmark file parser (HTML bookmark format)
- Local secure credential storage mechanism (encrypted file, local database, or environment variables)
- Local development environment (Node.js, build tools)
- VitePress build system for Create mode interface updates

## Scope Boundaries

### In Scope for MVP

**Social Bookmark Sync (Original Scope):**
- Connecting content platforms via OAuth 2.0 (YouTube, Vimeo, Spotify, Bandcamp, Pinterest) and file-based import (browser bookmarks)
- Manual "Sync Now" trigger for each connected platform
- Creating pins from saved items with source attribution
- Duplicate detection based on URL matching
- Source filtering and badges in Create mode interface
- Sync history and status tracking
- Error handling for API failures and expired credentials
- Secure local OAuth token storage

**Quick Pin Creator (Extension - 2025-10-31):**
- ✅ **Universal input detection** - Automatic identifier type recognition (ISBN, IMDb ID, TMDB ID, URLs, GitHub repos)
- ✅ **Book pins** - Create pins from ISBN with Open Library API (free, no auth)
- ✅ **Movie pins** - Create pins from IMDb ID or TMDB ID with TMDB API
- ✅ **Single-input workflow** - Paste identifier and create pin in one step
- ✅ **Auto-metadata fetching** - Automatic retrieval of titles, authors, directors, cover art, posters
- ✅ **Extensible architecture** - Easy to add new identifier types (Spotify, podcasts, articles, etc.)
- 🔍 **GitHub repo detection** - Detected but not yet implemented
- 🔍 **YouTube URL detection** - Detected but not yet implemented
- 🔍 **Generic URL detection** - Detected but not yet implemented

### Explicitly Out of Scope

- **Automatic/scheduled polling** (deferred post-MVP per Constitution Principle II) - user manually triggers sync
- **Real-time sync** or webhook-based updates (deferred post-MVP) - manual trigger only
- **Syncing timeline/feed content** (out of scope permanently) - saved items only
- **Platforms user doesn't use** (Twitter/X, Facebook, Instagram) - explicitly excluded per user requirements
- **Bi-directional sync** (updating platform saves from pins) - import only, no export to platforms
- **Additional platforms** (Pocket, Pinboard, Raindrop, SoundCloud, Mixcloud) - deferred to post-MVP
- **Platform folder/playlist organization** (deferred post-MVP) - flat import, user organizes in Create mode
- **Syncing original save timestamps** (deferred post-MVP) - import timestamp recorded but original save date not preserved
- **Merging duplicate metadata** (deferred post-MVP) - first sync wins, no automatic metadata merging
- **Bulk editing during import** (deferred post-MVP) - bulk operations available post-import only
- **Platform-specific rich media** (YouTube playlists as collections, Spotify playlist metadata) - MVP imports individual items only

### Constitutional Validation

This feature aligns with mattfisher.io Constitution v1.0.0:

- **Principle I (Portability First)**: Synced pins are exportable like all pins. No proprietary platform lock-in.
- **Principle II (Exploration Over Automation)**: Manual sync trigger respects user agency. No automatic background polling. User controls when to import.
- **Principle III (Public/Private Explicit)**: Imported pins default private. User explicitly marks public. No accidental exposure.
- **Principle IV (Simple Data Model)**: Adds minimal complexity—source platform + import timestamp. Reuses existing Pin entity.
- **Principle V (Spatial Metaphor)**: Imported pins appear on canvas like manually created pins. Source attribution is metadata, not UI paradigm shift.

**No automation of organization**: Syncing imports bookmarks as pins but does NOT auto-cluster, auto-tag (beyond source tag), or auto-organize spatially. User manually arranges imported pins on canvas.

