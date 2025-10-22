# Implementation Plan: Artist Support Links

**Branch**: `009-artist-support-links` | **Date**: 2025-10-21 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/009-artist-support-links/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Enable authors to attach artist support links (Bandcamp, Patreon, Ko-fi) to pins during dev mode curation, so visitors can easily discover purchase and donation opportunities to support creators. Features dev-mode search tooling across pre-built platform connectors, manual link attachment, and public display with clear calls-to-action. Integrates with existing VitePress/Vue frontend and pin data model from spec 001.

## Technical Context

**Language/Version**: JavaScript (ES Modules), Node.js for dev-time scripts
**Primary Dependencies**: VitePress 1.6.3, Vue 3 (composition API), PrimeVue 4.3.9 for UI components
**Storage**: Local JSON files in `docs/.vitepress/pins/` directory (following spec 001 pattern), platform credentials in `.env`
**Testing**: Vitest for unit tests, Playwright for E2E testing
**Target Platform**: Static site generation (SSG) with VitePress, runs in browser, dev-mode tooling runs in Node.js
**Project Type**: Web application (VitePress static site with Vue components)
**Performance Goals**: Search results in <2 seconds, page load with support links <3 seconds (spec 006 SC-003)
**Constraints**: Dev-mode only feature (no runtime API calls), static JSON output for public build, OAuth for external platforms
**Scale/Scope**: Pre-built connectors for 3 platforms (Bandcamp, Patreon, Ko-fi), ~100-500 pins with support links

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Constitution Version**: 1.0.0 (ratified 2025-10-20)

### Principle I: Portability First ✅ PASS

- Support links stored as part of pin JSON data (`supportLinks` array field)
- Export functionality from spec 001 (FR-030-035) automatically includes support links
- Human-readable JSON format with clear schema (URL, platform, linkType, label)
- No proprietary formats or external dependencies for link storage
- **Compliance**: FR-020 mandates export compatibility, FR-021 mandates import restoration

### Principle II: Exploration Over Automation ✅ PASS

- Search triggered manually by author ("Find Support Links" function - FR-001)
- No automatic link discovery or suggestion engines
- Author selects which links to attach from search results (FR-004)
- Manual addition when search fails (FR-005)
- **Compliance**: Spec explicitly states "author must trigger search manually" (Assumptions section)

### Principle III: Public/Private Boundary is Explicit ✅ PASS

- Support link attachment happens in dev mode only (FR-001, US-001)
- Public views display attached links (FR-015-018), but only for pins already marked public
- No leakage of private pin support links to public views
- Configuration interface available only in dev mode (FR-010)
- **Compliance**: Clear separation between dev-time curation and public display

### Principle IV: Simple Data Model, Extensible Structure ✅ PASS

- Extends existing Pin entity with optional `supportLinks` array (non-breaking addition)
- Each support link: `{url, platform, linkType, label?}` - four fields maximum
- No complex relationship modeling or graph structures
- Pre-built connectors only (FR-013a defers custom platform complexity)
- **Compliance**: Adds essential fields solving concrete use case (creator support)

### Principle V: Spatial Metaphor Over Technical Model ✅ PASS

- Feature presented as "attaching support information to pins" (physical metaphor)
- Search results presented with platform names and link types (user-facing language)
- No exposure of API implementation details or technical taxonomy
- UI uses calls-to-action ("Buy", "Support", "Subscribe") not technical link classifications
- **Compliance**: Interface language matches physical action of "attaching links to items"

### Scope Boundary Check ✅ PASS

**Not Building** (per constitution exclusions):
- ❌ Full knowledge graph - No relationship analysis between support links
- ❌ Automated organization - Manual search triggering only
- ❌ Social platform features - No sharing or collaboration on support links
- ❌ Tool replacement - Not replacing Bandcamp/Patreon, just linking to them
- ❌ Universal export APIs - Static JSON export only, no platform integration APIs

**In Scope** (aligned with constitution):
- ✅ Manual curation tooling (dev-mode search interface)
- ✅ Simple data extension (add optional field to Pin entity)
- ✅ Portable data (JSON export/import compatible)
- ✅ Public/private boundary enforcement (dev vs production views)

### Quality Gates

**Before Phase 0**: ✅ All principles pass, no violations to justify
**Before Implementation**: Constitution check will be re-run after Phase 1 design
**Before Deployment**: Export functionality must include support links (FR-020 verification)

## Project Structure

### Documentation (this feature)

```
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```
docs/.vitepress/
├── theme/
│   ├── components/
│   │   ├── SupportLinkSearch.vue      # Dev-mode search UI (NEW)
│   │   ├── SupportLinkManager.vue     # Attach/remove links UI (NEW)
│   │   └── SupportLinkDisplay.vue     # Public display component (NEW)
│   ├── composables/
│   │   └── useSupportLinks.js         # Vue composition API hooks (NEW)
│   └── index.mts                      # Theme config (MODIFY: register new components)
├── utils/
│   └── services/
│       ├── external/
│       │   ├── bandcamp.js            # Bandcamp search connector (NEW)
│       │   ├── patreon.js             # Patreon search connector (NEW)
│       │   ├── kofi.js                # Ko-fi search connector (NEW)
│       │   └── supportLinkSearch.js   # Unified search orchestrator (NEW)
│       └── content/
│           └── pins.js                # Existing pin management (MODIFY: add supportLinks field)
├── dev-tools/
│   ├── SupportLinkPanel.vue           # Dev mode panel for search/management (NEW)
│   └── devToolsConfig.js              # Existing dev tools (MODIFY: register new panel)
└── pins/
    └── *.json                         # Pin data files (MODIFY: add supportLinks array)

scripts/
└── validate-support-links.js          # Validate support link URLs (NEW)

tests/
├── unit/
│   ├── supportLinkSearch.test.js      # Search connector unit tests (NEW)
│   ├── supportLinkManager.test.js     # Link management tests (NEW)
│   └── supportLinkDisplay.test.js     # Display component tests (NEW)
└── e2e/
    └── support-links.spec.js          # End-to-end workflow tests (NEW)
```

**Structure Decision**: VitePress static site with Vue 3 components. Feature integrates with existing architecture:
- **Dev-mode UI**: New Vue components in `theme/components/` and `dev-tools/`
- **Search logic**: Platform connectors in `utils/services/external/` (follows existing pattern for YouTube, Vimeo, etc.)
- **Data storage**: Extends existing pin JSON files in `pins/` directory
- **Public display**: New Vue component renders support links in production build

## Complexity Tracking

*Fill ONLY if Constitution Check has violations that must be justified*

**No violations detected** - Constitution check passed all 5 principles. No complexity justification required.

---

## Phase 0: Research (Complete)

✅ **Output**: [research.md](./research.md)

**Key Findings**:

1. **Platform Search APIs**:
   - Bandcamp: HTML scraping (no official API)
   - Patreon: OAuth API available but requires approval (defer to post-MVP)
   - Ko-fi: Direct URL construction + Google CSE fallback
   - Decision: MVP uses web scraping with cheerio, manual URL fallback

2. **Dev-Mode Integration**:
   - Follow existing pattern: `utils/services/external/` for platform connectors
   - New dev-tools panel for search UI
   - Vue composables for state management
   - PrimeVue components for consistent styling

3. **Data Model Extension**:
   - Add optional `supportLinks` array to Pin entity
   - Schema: `{url, platform, linkType, label?, addedAt?}`
   - Non-breaking change (backward compatible)
   - Max 10 links per pin, no duplicates

4. **Search UX Flow**:
   - Multi-step: search → review results → attach → save
   - Parallel platform searches (1-3 seconds total)
   - Graceful error handling (continue with partial results)
   - Manual entry fallback when search fails

5. **Public Display Design**:
   - Separate "Support" section below pin content
   - Group by linkType (purchase/donation/subscription)
   - Opens in new tab, clear CTAs
   - Dark theme aligned with spec 006

**Technology Decisions**:
- **Search**: cheerio (HTML parsing), node-fetch (HTTP requests)
- **UI**: PrimeVue 4.3.9 (Dialog, Button, Card components)
- **Storage**: Local JSON files (existing pattern)
- **Icons**: @iconify-json/simple-icons for platform logos

---

## Phase 1: Design (Complete)

### Data Model

✅ **Output**: [data-model.md](./data-model.md)

**Entities**:

1. **SupportLink**: `{url, platform, linkType, label?, addedAt?, verified?}`
   - 4 required fields, 2 optional (future extensibility)
   - Validation: HTTPS only, platform enum, linkType enum
   - Max 100 char label

2. **Pin (Extended)**: Adds optional `supportLinks: SupportLink[]`
   - Max 10 links per pin
   - No duplicate URLs (case-insensitive)
   - Backward compatible (pins without field still valid)

3. **SearchResult** (ephemeral): Search response from platform connectors
   - Includes confidence score (0.0-1.0) for ranking
   - Temporary (not persisted)

4. **PlatformConfig**: Settings for enabled platforms and search priority
   - Default: Bandcamp (priority 1), Patreon (2), Ko-fi (3)
   - All enabled by default

**Relationships**:
- Pin (1) ──< (0..10) SupportLink
- PlatformConfig (1) ──< (3) PlatformSettings

### API Contracts

✅ **Output**: [contracts/](./contracts/)

**Core Operations**:

1. **[search-support-links.md](./contracts/search-support-links.md)**
   - Input: `{artistName, workTitle?, pinUrl?}`
   - Output: `SearchResult[]` with platform errors
   - Behavior: Parallel search, 5s timeout per platform, partial failure handling

2. **[attach-support-link.md](./contracts/attach-support-link.md)**
   - Input: `(pinId, {url, platform, linkType, label?})`
   - Output: Updated Pin object
   - Validation: HTTPS, max 10 links, no duplicates, URL format
   - Auto-generates: `addedAt` timestamp, default label

3. **[remove-support-link.md](./contracts/remove-support-link.md)**
   - Input: `(pinId, linkUrl)`
   - Output: Updated Pin + removed link
   - Behavior: Case-insensitive URL matching, preserves empty array

**Error Codes** (standardized):
- `PIN_NOT_FOUND`, `LINK_NOT_FOUND`, `DUPLICATE_LINK`
- `MAX_LINKS_EXCEEDED`, `VALIDATION_ERROR`
- `TIMEOUT`, `NETWORK_ERROR`, `PARSE_ERROR`, `RATE_LIMITED`

### Quickstart Guide

✅ **Output**: [quickstart.md](./quickstart.md)

**Setup Time**: ~5 minutes (dependencies already installed)

**Quick Implementation**:
1. Platform connectors: `bandcamp.js`, `patreon.js`, `kofi.js`
2. Search orchestrator: `supportLinkSearch.js`
3. Pin management: Extend existing `pins.js`
4. Dev UI: `SupportLinkManager.vue` (PrimeVue Dialog)
5. Public display: `SupportLinkDisplay.vue`

**Testing**:
- Unit tests: Search, attach, remove operations
- E2E tests: Full workflow (search → attach → display)
- Manual testing: Dev mode + production build

---

## Agent Context Update

**New Technologies Introduced**:
- **cheerio**: HTML parsing for web scraping (existing dependency)
- **node-fetch**: HTTP requests to platform search pages (existing)
- **PrimeVue Dialog, Button, Card**: UI components for dev-mode search (existing)

**Existing Patterns Extended**:
- External service integration: `utils/services/external/*.js` (follows YouTube/Vimeo pattern)
- Pin data model: Add optional `supportLinks` array (non-breaking)
- Dev-mode tools: New panel in `dev-tools/`
- Public components: New display component in `theme/components/`

**Configuration**:
- `.env`: Optional API keys (PATREON_API_KEY for future OAuth)
- `config.js`: Platform settings (enabled/disabled, priority order)

**File Modifications**:
- **NEW**: 3 platform connectors, 1 orchestrator, 1 validation script
- **NEW**: 3 Vue components (search, manager, display)
- **MODIFY**: `pins.js` (add attach/remove functions)
- **MODIFY**: `index.mts` (register components)
- **MODIFY**: Pin JSON files (add `supportLinks` field)

**Performance Targets**:
- Search: <2 seconds for 3 platforms (parallel execution)
- Page load: <3 seconds with support links displayed (spec 006 SC-003)
- Build time: No significant impact (static JSON generation)

**Security Considerations**:
- HTTPS only for support links (enforced validation)
- `rel="noopener"` on external links (prevent tab-nabbing)
- Rate limiting: 500ms delay between requests, respect robots.txt
- User-Agent header: Identify as mattfisher.io tool

---

## Implementation Phases

### Phase 2A: Platform Connectors (2-3 days)
**Output**: `bandcamp.js`, `patreon.js`, `kofi.js`, `supportLinkSearch.js`

**Tasks**:
- Implement Bandcamp scraper (cheerio HTML parsing)
- Implement Patreon URL verification (optional: API integration)
- Implement Ko-fi direct URL + Google CSE fallback
- Create search orchestrator (parallel execution, error aggregation)
- Add timeout handling (5s per platform)
- Write unit tests for each connector

**Success Criteria**:
- Search returns results for known artists
- Partial failures handled gracefully
- Timeout enforced per platform
- Tests pass with 80%+ coverage

### Phase 2B: Dev-Mode UI (2-3 days)
**Output**: `SupportLinkManager.vue`, `SupportLinkPanel.vue`, `useSupportLinks.js`

**Tasks**:
- Create PrimeVue Dialog component for search
- Implement search results display (cards with attach buttons)
- Show attached links with remove buttons
- Add manual URL entry form
- Integrate with pin management functions
- Style with dark theme (spec 006)

**Success Criteria**:
- Search UI renders in dev mode
- Results can be attached to pins
- Links can be removed
- Changes persist to JSON files
- Manual entry works as fallback

### Phase 2C: Public Display (1 day)
**Output**: `SupportLinkDisplay.vue`

**Tasks**:
- Create display component with link grouping
- Group by linkType (purchase/donation/subscription)
- Apply dark theme styling
- Add platform icons (Simple Icons)
- Ensure accessibility (ARIA labels, keyboard nav)
- Test in production build

**Success Criteria**:
- Support links display below pin content
- Grouped correctly by type
- Opens in new tab
- Matches dark aesthetic
- Keyboard accessible

### Phase 2D: Testing & Validation (2 days)
**Output**: Unit tests, E2E tests, validation script

**Tasks**:
- Write unit tests for search, attach, remove
- Create E2E test for full workflow
- Implement validation script (check broken links)
- Add error handling tests
- Test export/import compatibility
- Performance testing (search speed)

**Success Criteria**:
- 80%+ test coverage
- E2E test passes consistently
- Validation script detects broken links
- Export includes support links
- Search completes in <2 seconds

---

## Estimated Effort

**Total Implementation Time**: ~1.5 weeks (7-10 days)

- Phase 2A: 2-3 days (platform connectors)
- Phase 2B: 2-3 days (dev-mode UI)
- Phase 2C: 1 day (public display)
- Phase 2D: 2 days (testing)

**Post-MVP Enhancements** (deferred):
- Custom platform configuration
- Patreon OAuth API integration
- Link verification automation (cron job)
- Batch support link search (multiple pins)
- Analytics on support link clicks

---

## Dependencies & Prerequisites

**From Other Specs**:
- ✅ **Spec 001** (Idea Space Explorer): Pin data model, export/import, dev mode
- ⏳ **Spec 006** (New-Media Styling): Dark theme, PrimeVue configuration

**External**:
- ✅ Bandcamp search page accessible (public)
- ✅ Patreon search page accessible (public)
- ⏳ Ko-fi direct URLs (requires username knowledge)
- ⏳ Google CSE API key (optional, for Ko-fi search fallback)

**Codebase**:
- ✅ VitePress 1.6.3 installed
- ✅ Vue 3 composition API available
- ✅ PrimeVue 4.3.9 configured
- ✅ cheerio, node-fetch available
- ✅ Dev-mode infrastructure exists

---

## Risks & Mitigations

### Risk 1: Platform HTML Changes Break Scraping
**Likelihood**: Medium | **Impact**: High

**Mitigation**:
- Version scraper logic with date comments
- Add automated tests that verify search works
- Fallback to manual URL entry (always available)
- Consider Patreon OAuth API for stability

### Risk 2: Search Latency Degrades UX
**Likelihood**: Medium | **Impact**: Medium

**Mitigation**:
- Parallel searches (all platforms at once)
- 5-second timeout per platform
- Progressive results (show as they arrive)
- Cache recent searches (5-minute TTL)

### Risk 3: Invalid/Broken Support Links Over Time
**Likelihood**: High | **Impact**: Low

**Mitigation**:
- Validation script: `scripts/validate-support-links.js`
- Run during build or weekly schedule
- Report broken links for manual review
- Consider adding `verified` timestamp

### Risk 4: Rate Limiting from Platforms
**Likelihood**: Low | **Impact**: Medium

**Mitigation**:
- Manual search trigger (not automated scraping)
- 500ms delay between requests
- Respect robots.txt and Retry-After headers
- User-Agent identifies tool purpose

---

## Next Steps

**Ready for Implementation**: ✅ All planning complete

To begin implementation:

1. **Review planning artifacts**:
   - [research.md](./research.md) - Platform API analysis
   - [data-model.md](./data-model.md) - Entity schemas
   - [contracts/](./contracts/) - API operation definitions
   - [quickstart.md](./quickstart.md) - Setup and code examples

2. **Generate tasks** (next session):
   ```bash
   /speckit.tasks
   ```
   This will create `tasks.md` with dependency-ordered implementation steps

3. **Start implementation**:
   - Create feature branch (already on `009-artist-support-links`)
   - Begin with Phase 2A (platform connectors)
   - Follow quickstart.md for code patterns

**Constitution Re-Check**: ✅ All principles still pass after Phase 1 design

