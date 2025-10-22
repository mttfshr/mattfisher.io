# Planning Notes: Social Bookmark Sync (Spec 002)

**Status**: Ready for `/speckit.plan` execution in fresh session
**Complexity**: Medium-High (OAuth flows, multiple platform integrations)
**Estimated Planning Time**: 30-45 minutes with full token budget

## Quick Overview

This feature enables importing bookmarks/saved items from social platforms (YouTube, Vimeo, Spotify, Bandcamp, Pinterest) and browser bookmarks into the pin collection.

**Key User Flows**:
1. Connect platform accounts via OAuth
2. Manually trigger sync to import bookmarks as pins
3. Track source attribution for each imported pin

## Pre-Planning Quick Assessment

### Technical Complexity Areas

**OAuth Integration** (HIGH)
- Multiple platforms with different OAuth implementations
- Token storage and refresh handling
- Secure credential management in local dev environment

**API Integration** (MEDIUM-HIGH)
- YouTube Data API, Vimeo API, Spotify Web API, etc.
- Different data formats and pagination patterns
- Rate limiting and error handling per platform

**Duplicate Detection** (MEDIUM)
- URL normalization (YouTube URLs vary by format)
- Matching logic to prevent duplicate pins
- Handling URL changes/redirects

**Data Mapping** (MEDIUM)
- Each platform has different metadata fields
- Extracting title, thumbnail, description consistently
- Handling missing/optional fields

### Constitution Alignment Check

✅ **Principle II: Exploration Over Automation**
- GOOD: Manual sync triggering (no automatic polling)
- User controls when to import bookmarks

✅ **Principle I: Portability First**
- Imported pins are just pins (same export format)
- No platform-specific lock-in

✅ **Principle IV: Simple Data Model**
- Pins get optional `source` field (platform name)
- No complex sync state tracking beyond "last sync timestamp"

⚠️ **Needs Clarification**:
- OAuth token storage in local dev (sensitive data handling)
- Browser bookmark access mechanism (file import vs extension)

## Key Research Questions for Phase 0

When planning, these need answers:

1. **OAuth Token Storage**
   - Where to store OAuth tokens in local-only dev environment?
   - Options: Encrypted local file, OS keychain, environment variables
   - Security vs simplicity tradeoff

2. **Browser Bookmark Access**
   - How to access browser bookmarks in VitePress/local dev?
   - Options: Manual export (HTML/JSON), browser extension, direct file access
   - Chrome/Firefox/Safari compatibility

3. **Platform API Rate Limits**
   - What are the limits for each platform?
   - YouTube: 10,000 units/day, Spotify: variable by endpoint
   - Need to design sync to stay within limits

4. **Build-Time vs Dev-Time Sync**
   - Does sync happen in dev mode only (per constitution)?
   - Or build-time sync to generate static pins?
   - Affects architecture significantly

5. **Duplicate Detection Strategy**
   - URL normalization rules per platform
   - Example: `youtube.com/watch?v=ABC` vs `youtu.be/ABC` vs `youtube.com/embed/ABC`
   - Hash URLs or use canonical forms?

## Suggested Planning Approach

### Phase 0: Research & Decisions

**Priority 1 (Must Decide)**:
- OAuth token storage mechanism
- Dev-time vs build-time sync model
- Browser bookmark access method

**Priority 2 (Can Defer)**:
- Specific API client libraries
- Exact rate limit handling approach
- UI patterns for connection management

### Phase 1: Data Model & Contracts

**Entities to Define**:
- `PlatformConnection` (account info, tokens, last sync)
- `Pin` extension (add `source` field)
- `SyncResult` (summary of import operation)

**API Contracts**:
- Connect platform (OAuth initiation)
- Disconnect platform
- Trigger sync for platform
- Get sync status/history

### Estimated Artifact Outputs

- `research.md` (~1500 words - OAuth patterns, API comparison, storage decisions)
- `data-model.md` (~800 words - 3 main entities)
- `contracts/` (3-5 endpoint definitions)
- `quickstart.md` (~500 words - OAuth setup, first sync)

## Dependencies

**From Other Specs**:
- **Spec 001** (Idea Space Explorer): Pins data model must exist
- Pin creation, storage, and display infrastructure

**External**:
- Platform API access (YouTube, Spotify, etc.)
- OAuth 2.0 client implementation
- VitePress dev server for OAuth redirects

## Risks & Challenges

1. **OAuth Complexity**: Each platform has quirks (Google, Spotify different flows)
2. **API Changes**: Platforms change APIs; need versioning strategy
3. **Rate Limits**: Large bookmark collections may hit limits
4. **Security**: Tokens in local dev environment need secure handling
5. **Browser Bookmarks**: No standard API; may require manual export

## Recommended Next Session Start

```bash
# Start fresh session
git checkout 002-social-bookmark-sync

# Ensure latest SpecKit infrastructure
git checkout spec-kit -- .specify/

# Run planning workflow
/speckit.plan

# Planning will execute:
# 1. Load spec and constitution
# 2. Phase 0: Research unknowns (OAuth, browser access, etc.)
# 3. Phase 1: Generate data model and API contracts
# 4. Update agent context
```

## Success Criteria for Planning

Planning is complete when you have:

- [ ] Clear decision on OAuth token storage mechanism
- [ ] Defined sync model (dev-time only or build-time)
- [ ] Browser bookmark access strategy documented
- [ ] Data model for PlatformConnection, extended Pin, SyncResult
- [ ] API contracts for all platform operations
- [ ] Quickstart guide for OAuth setup and first sync
- [ ] All constitution principle violations justified or resolved

## Estimated Implementation Effort

*After planning is complete, rough estimate:*

- **Phase 1 (MVP)**: 2-3 weeks
  - OAuth integration for 1-2 platforms
  - Manual sync trigger
  - Basic duplicate detection

- **Phase 2 (Full Feature)**: 1-2 weeks additional
  - All 6 platforms
  - Source attribution UI
  - Robust error handling

**Total**: 3-5 weeks for complete feature

---

**Ready to Plan**: Yes, spec is complete and validated
**Token Budget Needed**: ~40K tokens (start fresh session)
**Next Command**: `/speckit.plan` (on branch 002-social-bookmark-sync)
