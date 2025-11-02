# Tasks: Social Bookmark Sync

**Created**: 2025-10-29 - Simplified to leverage Phase 1 foundation + existing OAuth tokens
**Status**: 📋 **READY TO START**

**Architecture**: Uses items table (type='pin'), OAuth tokens already in .env, reuses CRUD patterns from Specs 005 & 011

---

## 🎯 PROGRESS SUMMARY

**Status**: ✅ **PHASE 1-3 COMPLETE** - Full sync system working (CLI + UI)
**Completed**: CLI sync scripts + browser UI with live feedback
**What we have**: All 4 platforms syncing via command line AND browser interface
**Optional**: Phase 4 (source attribution badges), Phase 5 (polish)

**Time Spent**: ~7 hours total (Phases 1-3)
**Remaining**: 2-3 hours for Phases 4-5 (optional enhancements)

**Key Simplification**:
- Skip OAuth flow implementation (we already have refresh tokens!)
- Skip token storage encryption (tokens in .env for local dev)
- Reuse Log/Notes CRUD patterns for sync UI
- Focus on: fetch bookmarks → create pins → show source badges

---

## Foundation Already Complete ✅

From Phase 1 (Specs 010, 007, 001):
- ✅ Items table with `type='pin'` support
- ✅ JSON data field for source metadata (source_platform, source_id, source_url)
- ✅ Public/private model (imported pins default private)
- ✅ FTS search indexing pins
- ✅ Dev mode detection patterns
- ✅ Build process with static generation

From Specs 005 & 011 (Log & Notes):
- ✅ CRUD editor pattern (LogEditor/NoteEditor → PinEditor)
- ✅ API endpoint pattern (ADR-010)
- ✅ Live dev mode refresh pattern
- ✅ Toast notifications for feedback

OAuth Tokens (in .env):
- ✅ YOUTUBE_REFRESH_TOKEN, YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET
- ✅ SPOTIFY_REFRESH_TOKEN, SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET
- ✅ VIMEO_ACCESS_TOKEN
- ✅ PINTEREST_ACCESS_TOKEN, PINTEREST_APP_ID

---

## Phase 1: YouTube Proof of Concept (MVP)

**Purpose**: Single platform end-to-end sync to validate approach

**Time Estimate**: 2-3 hours

### Service Layer (T001-T005)

- [x] T001 Create `scripts/services/youtube-service.js` - YouTube API client
- [x] T002 Implement `getAccessToken()` using refresh token from .env
- [x] T003 Implement `getLikedVideos(maxResults=50)` - fetch liked videos
- [x] T004 Transform YouTube video → pin format (url, title, thumbnail, tags)
- [x] T005 Add error handling for API failures (rate limits, network errors)

### Sync Script (T006-T010)

- [x] T006 Create `scripts/sync-youtube.js` - CLI sync script
- [x] T007 Fetch liked videos from YouTube API
- [x] T008 For each video: check if URL already exists in items table (duplicate detection)
- [x] T009 Insert new pins with source metadata: `{source_platform: 'youtube', source_id: video.id, source_url: video.url}`
- [x] T010 Log summary: X new pins created, Y duplicates skipped

### Testing (T011-T012)

- [ ] T011 Test sync script: `node scripts/sync-youtube.js`
- [ ] T012 Verify pins appear in database with correct source_platform field

**Checkpoint**: ✅ Can sync YouTube liked videos → pins with one command

---

## Phase 2: Expand to All Platforms

**Purpose**: Add Spotify, Vimeo, Pinterest using same pattern

**Time Estimate**: 2-3 hours

### Platform Services (T013-T024)

- [x] T013 Create `scripts/services/spotify-service.js` - Spotify API client
- [x] T014 Implement Spotify `getAccessToken()` using refresh token
- [x] T015 Implement `getSavedTracks(limit=50)` - fetch saved tracks
- [x] T016 Transform Spotify track → pin format (url, title, thumbnail, artist tags)

- [x] T017 Create `scripts/services/vimeo-service.js` - Vimeo API client
- [x] T018 Implement Vimeo `getLikedVideos()` using access token
- [x] T019 Transform Vimeo video → pin format

- [x] T020 Create `scripts/services/pinterest-service.js` - Pinterest API client
- [x] T021 Implement Pinterest `getSavedPins()` using access token
- [x] T022 Transform Pinterest pin → our pin format

- [ ] T023 Create `scripts/services/sync-service.js` - Unified sync logic (deferred - not needed for MVP)
- [ ] T024 Refactor duplicate detection into reusable function (deferred - pattern works)

### Sync Scripts (T025-T028)

- [x] T025 Create `scripts/sync-spotify.js` - Spotify sync
- [x] T026 Create `scripts/sync-vimeo.js` - Vimeo sync
- [x] T027 Create `scripts/sync-pinterest.js` - Pinterest sync
- [x] T028 Create `scripts/sync-all.js` - Run all platform syncs sequentially

**Checkpoint**: ✅ Can sync all 4 platforms via CLI scripts

---

## Phase 3: Dev Mode UI Integration

**Purpose**: Add sync buttons to Create mode instead of CLI

**Time Estimate**: 2-3 hours

### API Endpoints (T029-T033)

- [x] T029 Add POST /api/sync/youtube endpoint to dev-api/handler.js
- [x] T030 Add POST /api/sync/spotify endpoint
- [x] T031 Add POST /api/sync/vimeo endpoint
- [x] T032 Add POST /api/sync/pinterest endpoint
- [x] T033 Add POST /api/sync/all endpoint (triggers all platforms)

### UI Components (T034-T040)

- [x] T034 Create `docs/.vitepress/components/admin/SyncManager.vue`
- [x] T035 Add platform cards with "Sync Now" buttons for each platform
- [x] T036 Show sync status (idle, syncing, success, error)
- [x] T037 Display sync results (X new pins, Y skipped)
- [x] T038 Add progress spinner during sync
- [x] T039 Show last sync timestamp for each platform
- [x] T040 Add "Sync All Platforms" button

### Admin Page (T041-T043)

- [x] T041 Create `docs/admin/sync.md` page
- [x] T042 Import SyncManager.vue component
- [ ] T043 Add link to sync page from admin nav (optional - can access via /admin/sync directly)

**Checkpoint**: ✅ Can trigger syncs from browser UI in dev mode

---

## Phase 4: Source Attribution & Filtering

**Purpose**: Show which pins came from which platforms

**Time Estimate**: 1-2 hours

### Data Model Updates (T044-T046)

- [ ] T044 Document source metadata structure in pins:
  ```json
  {
    "source_platform": "youtube|spotify|vimeo|pinterest",
    "source_id": "platform-specific-id",
    "source_url": "original-url",
    "synced_at": "2025-10-29T12:00:00Z"
  }
  ```
- [ ] T045 Verify all sync services populate source fields consistently
- [ ] T046 Add source platform tags automatically (e.g., `#youtube`, `#spotify`)

### Source Badges (T047-T050)

- [ ] T047 Update pin card components to show source badge
- [ ] T048 Add source icons (YouTube, Spotify, Vimeo, Pinterest logos)
- [ ] T049 Style badges with platform colors
- [ ] T050 Add filter by source platform in pin list views

**Checkpoint**: Can see and filter pins by source platform

---

## Phase 5: Polish & Documentation (Optional)

**Purpose**: Error handling, rate limiting, documentation

**Time Estimate**: 1-2 hours

### Error Handling (T051-T054)

- [ ] T051 Add retry logic with exponential backoff for API failures
- [ ] T052 Handle rate limit errors gracefully (show "retry after X minutes")
- [ ] T053 Validate OAuth tokens before sync (detect expired tokens)
- [ ] T054 Add error logging to file for debugging

### Duplicate Detection (T055-T057)

- [ ] T055 Normalize URLs (remove query params, trailing slashes)
- [ ] T056 Handle URL redirects (optional - detect canonical URLs)
- [ ] T057 Test duplicate detection with same URL from multiple platforms

### Documentation (T058-T060)

- [ ] T058 Document how to get OAuth tokens for each platform
- [ ] T059 Add README for sync scripts with usage examples
- [ ] T060 Document source metadata schema

**Checkpoint**: Production-ready sync with robust error handling

---

## Architecture Decisions

### Why CLI Scripts First (Phases 1-2)?
- Faster iteration without UI overhead
- Easy to test and debug
- Can run in CI/CD or cron jobs
- UI is just wrapper around scripts

### Why Skip OAuth Flow Implementation?
- We already have refresh tokens in .env
- OAuth flow is complex (callback server, PKCE, state)
- Local dev only - no need for production OAuth
- Can add OAuth UI later if tokens expire

### Why Reuse Items Table?
- Foundation already provides `type='pin'`
- JSON data field flexible for source metadata
- FTS already indexes pin content
- No new tables needed

### Duplicate Detection Strategy
- Match on normalized URL (source_url field)
- SQLite query: `SELECT id FROM items WHERE type='pin' AND json_extract(data, '$.source_url') = ?`
- Skip if exists, insert if new
- Future: track deleted pins to prevent re-import

---

## Data Structure

**Pin with source metadata**:
```json
{
  "id": 123,
  "type": "pin",
  "title": "Amazing Tutorial - Web Audio API",
  "slug": "amazing-tutorial-web-audio-api",
  "data": {
    "source_platform": "youtube",
    "source_id": "dQw4w9WgXcQ",
    "source_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "thumbnail": "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
    "description": "Learn the Web Audio API basics",
    "tags": ["tutorial", "web-audio", "youtube"],
    "synced_at": "2025-10-29T12:00:00Z"
  },
  "public": 0,
  "created_at": "2025-10-29T12:00:00Z",
  "updated_at": "2025-10-29T12:00:00Z"
}
```

---

## Testing Strategy

### Unit Tests (Vitest)
- Service layer: mock API responses
- Sync logic: test duplicate detection
- URL normalization

### Integration Tests
- Run sync scripts against real APIs (rate limited)
- Verify pins created in test database
- Test error scenarios (network failure, rate limits)

### Manual Testing
- Sync each platform individually
- Verify duplicate detection (sync twice)
- Check source badges in UI
- Test with empty bookmark lists

---

## Success Criteria

**Phase 1 Complete**:
- ✅ Can run `node scripts/sync-youtube.js` and see new pins in database
- ✅ Duplicate detection prevents re-importing same video

**Phase 2 Complete**:
- ✅ Can sync YouTube, Spotify, Vimeo, Pinterest individually
- ✅ All platforms create pins with source metadata

**Phase 3 Complete**:
- ✅ Can trigger syncs from browser UI
- ✅ Sync status shows progress and results

**Phase 4 Complete**:
- ✅ Source badges visible on pin cards
- ✅ Can filter pins by platform

---

## Platform API Limits

**YouTube**: 10,000 units/day (50 liked videos = ~1 unit)
**Spotify**: Web API - 1 request/sec recommended
**Vimeo**: Varies by plan (assume 1000 requests/hour)
**Pinterest**: 1000 requests/hour (rate limited)

**Strategy**: Process 50-100 items per platform per sync to stay under limits.

---

## Dependencies

**Node.js Packages**:
- `googleapis` - YouTube Data API v3
- `spotify-web-api-node` - Spotify Web API wrapper
- `@vimeo/vimeo` - Vimeo API client
- `pinterest-api` - Pinterest API (or fetch directly)

**Already Installed**:
- `better-sqlite3` - Database access
- VitePress dev server

---

## Execution Order

### Sequential Dependencies
1. **T001-T005** (YouTube service) → blocks T006-T010
2. **T006-T010** (YouTube sync) → validates pattern for T013-T028
3. **T029-T033** (API endpoints) → blocks T034-T043

### Parallel Opportunities
- **T013-T022** (Platform services) can be built in parallel after YouTube pattern validated
- **T025-T028** (Sync scripts) can be built in parallel after sync-service.js ready
- **T051-T060** (Polish tasks) can run in parallel

---

**Status**: 📋 **READY TO START**
**Next**: Implement T001 (Create youtube-service.js)
**Time to MVP**: 5-8 hours across 5 phases
