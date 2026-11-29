# Phase 0 Research: Artist Support Links

**Feature**: Artist Support Links (Spec 009)
**Date**: 2025-10-21
**Research Focus**: Platform search APIs, dev-mode integration patterns, data model extension

## Research Questions

### 1. Platform Search APIs

**Question**: How can we search Bandcamp, Patreon, and Ko-fi for artist support links?

**Findings**:

#### Bandcamp
- **API Status**: No official public API for search
- **Alternative Approach**:
  - Search via `https://bandcamp.com/search?q={artistName}` (HTML scraping)
  - Parse search results page with cheerio (already in dependencies)
  - Extract artist profile URLs and album/track pages
  - URL pattern: `https://{artist}.bandcamp.com` or `https://bandcamp.com/{artist}`
- **Link Types**: Purchase (albums, tracks, merchandise)
- **Metadata Available**: Artist name, album/track title, price, cover art URL
- **Rate Limits**: No documented limits (be respectful with request frequency)
- **Auth Required**: No authentication needed for public search

#### Patreon
- **API Status**: Official API available but requires OAuth approval process
- **Alternative Approach**:
  - Search via web interface: `https://www.patreon.com/search?q={creatorName}`
  - Parse search results (cheerio) or use API if approved
  - API endpoint: `GET https://www.patreon.com/api/oauth2/v2/campaigns` (requires token)
- **Link Types**: Subscription (monthly support tiers)
- **Metadata Available**: Creator name, tier names, tier pricing, creator description
- **Rate Limits**: API has rate limits (varies by endpoint, not publicly documented for search)
- **Auth Required**: OAuth 2.0 for API access; none for web scraping

#### Ko-fi
- **API Status**: No public search API
- **Alternative Approach**:
  - Direct URL construction: `https://ko-fi.com/{creatorUsername}`
  - Search via Google: `site:ko-fi.com {creatorName}` (use Google Custom Search API)
  - Manual URL entry fallback
- **Link Types**: Donation (one-time tips), Subscription (monthly memberships)
- **Metadata Available**: Creator name, support button text, profile description
- **Rate Limits**: Google CSE has 100 queries/day free tier, 10k queries/day paid
- **Auth Required**: Google CSE API key for programmatic search

**Decision**:
- **MVP Approach**: Web scraping with cheerio for Bandcamp, direct URL verification for Ko-fi/Patreon
- **Future Enhancement**: Integrate official APIs when available/approved (Patreon OAuth)
- **Fallback**: Always allow manual URL entry (FR-005)

---

### 2. Dev-Mode Integration Patterns

**Question**: How should support link search UI integrate with existing dev-mode tooling?

**Existing Patterns** (from codebase analysis):
- VitePress has `docs/.vitepress/dev-tools/` directory
- Dev mode uses Vue components conditionally rendered based on `import.meta.env.DEV`
- Configuration stored in `docs/.vitepress/config.js`
- External service integration in `docs/.vitepress/utils/services/external/` (YouTube, Vimeo, Spotify patterns)

**Integration Points**:

1. **Dev Tools Panel** (Primary UI)
   - Location: `docs/.vitepress/dev-tools/SupportLinkPanel.vue`
   - Trigger: Button in pin editor/viewer (when viewing a pin in dev mode)
   - Features: Search input, platform selector, results list, attach/remove actions
   - State Management: Vue composable (`useSupportLinks.js`)

2. **Search Service** (Backend Logic)
   - Location: `docs/.vitepress/utils/services/external/supportLinkSearch.js`
   - Pattern: Async search orchestrator calling platform-specific connectors
   - Error Handling: Graceful degradation if one platform fails (continue with others)
   - Caching: Optional local cache to reduce duplicate searches (5-minute TTL)

3. **Pin Data Modification** (Storage)
   - Existing: `docs/.vitepress/utils/services/content/pins.js` manages pin CRUD
   - Modification: Add `updatePinSupportLinks(pinId, supportLinksArray)` function
   - Validation: Check URL format, deduplicate, enforce max links per pin (e.g., 10)

4. **Display Component** (Public View)
   - Location: `docs/.vitepress/theme/components/SupportLinkDisplay.vue`
   - Rendering: Conditional display if `pin.supportLinks?.length > 0`
   - Grouping: Group by `linkType` (purchase, donation, subscription)
   - Styling: PrimeVue Button components with icons (from spec 006 dark aesthetic)

**Decision**: Follow existing service pattern (utils/services/external/*), integrate with dev-tools/, render with theme/components/*.

---

### 3. Data Model Extension

**Question**: How should support links extend the existing Pin data structure?

**Current Pin Schema** (inferred from spec 001):
```json
{
  "id": "unique-id",
  "title": "Pin title",
  "url": "https://original-source.com",
  "tags": ["tag1", "tag2"],
  "thumbnail": "path/to/thumbnail.jpg",
  "description": "Optional description",
  "createdAt": "ISO-8601 timestamp",
  "visibility": "public" | "private"
}
```

**Proposed Extension**:
```json
{
  "id": "unique-id",
  "title": "Album Name",
  "url": "https://open.spotify.com/album/xyz",
  "tags": ["music", "jazz"],
  "thumbnail": "path/to/album-art.jpg",
  "description": "Great album",
  "createdAt": "2025-10-21T12:00:00Z",
  "visibility": "public",
  "supportLinks": [
    {
      "url": "https://artist.bandcamp.com/album/album-name",
      "platform": "Bandcamp",
      "linkType": "purchase",
      "label": "Buy on Bandcamp"
    },
    {
      "url": "https://patreon.com/artistname",
      "platform": "Patreon",
      "linkType": "subscription",
      "label": null
    }
  ]
}
```

**Field Definitions**:
- `supportLinks` (array, optional): Array of support link objects
  - `url` (string, required): Full URL to support page (must start with `https://`)
  - `platform` (string, required): Platform name ("Bandcamp", "Patreon", "Ko-fi", "Other")
  - `linkType` (string, required): Link classification ("purchase", "donation", "subscription", "other")
  - `label` (string, optional): Custom display text (defaults to "{linkType} on {platform}")

**Validation Rules**:
- Max 10 support links per pin (prevent abuse)
- URL must be valid HTTPS
- Platform must be from allowed list or "Other"
- LinkType must be from enum (purchase, donation, subscription, other)
- No duplicate URLs within same pin

**Migration**: Existing pins without `supportLinks` field work unchanged (backward compatible).

**Decision**: Add optional `supportLinks` array to pin JSON schema. Non-breaking change.

---

### 4. Search UX Flow

**Question**: What is the optimal user experience for finding and attaching support links?

**User Journey** (Dev Mode):
1. Author views a pin in dev mode (e.g., Spotify album they want to share)
2. Clicks "Find Support Links" button in dev tools panel
3. System extracts artist name from pin metadata (title, description, or manual input)
4. Search runs across all enabled platforms (Bandcamp, Patreon, Ko-fi)
5. Results appear grouped by platform with preview cards:
   - Platform logo/icon
   - Result title (artist name, campaign name, etc.)
   - Link type badge (purchase/donation/subscription)
   - "Attach" button
6. Author reviews results and clicks "Attach" on desired links
7. Attached links appear in "Attached Support Links" section
8. Author can remove links or manually add custom URL
9. Save changes to pin JSON file

**Error States**:
- No results found → Show "No results" message + manual entry option
- Search timeout (>5s) → Show timeout warning, allow retry
- Platform error → Skip that platform, show notice, continue with others
- Invalid manual URL → Highlight field, show validation error

**Loading States**:
- Show skeleton loaders while searching (1-3 platforms in parallel)
- Progress indicator if search takes >1 second
- Disable "Attach" buttons while saving

**Decision**: Multi-step wizard: search → review results → attach → save. Graceful error handling.

---

### 5. Public Display Design

**Question**: How should support links render in public views to maximize visibility and usability?

**Design Considerations** (aligned with spec 006 dark aesthetic):

**Layout Options**:
- **Option A**: Inline with pin metadata (below description)
- **Option B**: Separate "Support" section with visual separation
- **Option C**: Floating badge/button that expands on hover/click

**Recommendation**: Option B (separate section) for clarity and emphasis.

**Visual Hierarchy**:
```
┌─────────────────────────────────────┐
│ Pin Thumbnail                       │
│ Title                               │
│ Description                         │
│                                     │
│ ┌─────────── Support ────────────┐ │
│ │ 🎵 Buy on Bandcamp              │ │
│ │ 💛 Support on Patreon           │ │
│ │ ☕ Donate on Ko-fi              │ │
│ └─────────────────────────────────┘ │
│                                     │
│ [Original Link: Listen on Spotify] │
└─────────────────────────────────────┘
```

**Interaction**:
- Support links open in new tab (`target="_blank" rel="noopener"`)
- Hover state shows link preview URL (browser status bar)
- Clear visual distinction from original source link

**Grouping**:
- Group by `linkType` if multiple types exist:
  - **Purchase**: "Buy this work"
  - **Donation**: "Support the creator"
  - **Subscription**: "Become a supporter"
- Within each group, list all platforms

**Accessibility**:
- Semantic HTML: `<section aria-label="Creator Support Links">`
- Platform logos have alt text: "Bandcamp logo"
- Link purpose clear from text: "Buy on Bandcamp" (not just "Bandcamp")
- Keyboard navigable (standard link focus states)

**Decision**: Separate "Support" section below pin content, grouped by link type, opens in new tab.

---

## Technology Decisions

### Platform Search Implementation

| Platform | Approach | Dependencies | Pros | Cons |
|----------|----------|------------|------|------|
| Bandcamp | HTML scraping | cheerio (existing) | No API approval needed | Fragile to HTML changes |
| Patreon  | Manual URL + verification | node-fetch (existing) | Simple, no auth | Requires user to know URL |
| Ko-fi    | Direct URL construction | node-fetch (existing) | Simple, reliable | Requires exact username |

**Alternative Considered**: Google Custom Search API for all platforms
- **Pros**: Unified search interface, handles all sites
- **Cons**: 100 queries/day free limit, requires API key setup, less accurate
- **Decision**: Use CSE as fallback, prioritize direct platform scraping/URLs

### Dev-Mode UI Framework

**Selected**: PrimeVue 4.3.9 (already in dependencies)
- **Components**: Dialog (search modal), Button (attach/remove), Card (result preview), InputText (manual entry)
- **Styling**: Dark theme from spec 006 (PrimeVue Aura Dark preset)
- **Icons**: Lucide Vue Next (existing) for platform logos and action icons

**Alternative Considered**: Custom Vue components
- **Pros**: Full control, lighter bundle
- **Cons**: Reinventing UI patterns, more dev time
- **Decision**: Use PrimeVue for consistency and speed

### Storage & Persistence

**Selected**: Local JSON files (existing pattern)
- **Location**: `docs/.vitepress/pins/{pin-id}.json`
- **Update Method**: Read JSON → Modify `supportLinks` array → Write JSON
- **Backup**: Git tracks all changes (version control safety net)

**Alternative Considered**: Centralized database (SQLite, PostgreSQL)
- **Pros**: ACID transactions, easier queries
- **Cons**: Violates Principle I (portability), adds complexity
- **Decision**: Stick with JSON files per constitution

---

## Risks & Mitigations

### Risk 1: Platform HTML Changes Break Scraping
- **Likelihood**: Medium (platforms update regularly)
- **Impact**: High (search stops working)
- **Mitigation**:
  - Version scraper logic with schema date comments
  - Add automated tests that verify search still works
  - Fallback to manual URL entry (always available)
  - Log errors for monitoring

### Risk 2: Search Latency Degrades UX
- **Likelihood**: Medium (network dependency)
- **Impact**: Medium (user frustration)
- **Mitigation**:
  - Parallel searches (all platforms at once)
  - 5-second timeout per platform
  - Show progressive results (as each platform responds)
  - Cache recent searches (5-minute TTL)

### Risk 3: Invalid/Broken Support Links
- **Likelihood**: High (URLs change over time)
- **Impact**: Low (just a broken link)
- **Mitigation**:
  - Validation script: `scripts/validate-support-links.js`
  - Run during build or on schedule (weekly)
  - Report broken links for manual review
  - Consider adding "last verified" timestamp

### Risk 4: Rate Limiting from Platforms
- **Likelihood**: Low (manual search trigger, not automated scraping)
- **Impact**: Medium (temporary search failure)
- **Mitigation**:
  - Respect robots.txt
  - Add delay between requests (500ms)
  - Exponential backoff on errors
  - User-Agent header identifies tool

---

## Open Questions for Phase 1

1. **Platform Configuration Storage**: Where to store enabled/disabled platforms and priority order?
   - Option A: `.vitepress/config.js` (global settings)
   - Option B: Separate `supportLinks.config.json` file
   - Option C: User-specific config in `~/.mattfisher.io/`
   - **Recommendation**: Option A (config.js) for simplicity

2. **Search Result Ranking**: How to order results when multiple matches found?
   - Option A: Platform priority order (as configured)
   - Option B: Relevance score (name matching confidence)
   - Option C: Manual sorting by user
   - **Recommendation**: Option A, allow manual reorder in UI

3. **Icon/Logo Assets**: Where to get platform logos (Bandcamp, Patreon, Ko-fi)?
   - Option A: Embed SVG logos in components (licensing check required)
   - Option B: Use Lucide icons + platform name text
   - Option C: Icon font (Simple Icons, Material Design)
   - **Recommendation**: Option C (@iconify-json/simple-icons already in project)

4. **Batch Operations**: Should authors be able to search support links for multiple pins at once?
   - **Use Case**: Importing 50 Spotify albums, want Bandcamp links for all
   - **Complexity**: Adds batch UI, progress tracking, error handling
   - **Decision**: Defer to post-MVP (constitution Principle IV - YAGNI)

---

## Phase 1 Next Steps

Based on this research, Phase 1 will produce:

1. **data-model.md**: Formal schema for `SupportLink` entity and Pin extension
2. **contracts/**: API contracts for search, attach, remove, configure operations
3. **quickstart.md**: Guide for setting up dev mode, running first search, attaching links

**Estimated Effort**:
- Platform connectors: 2-3 days (scraping logic, error handling)
- Dev-mode UI: 2-3 days (Vue components, PrimeVue integration)
- Public display: 1 day (simple component)
- Testing: 2 days (unit + E2E)
- **Total**: ~1.5 weeks for MVP (3 platforms, core functionality)

**Dependencies**:
- Spec 001 Pin data model must be implemented
- Dev-mode infrastructure must exist
- PrimeVue theme configured (spec 006)
