# Feature Specification: Artist Support Links

**Feature Branch**: `009-artist-support-links`
**Created**: 2025-10-21
**Updated**: 2025-10-26
**Status**: Draft
**Input**: User description: "The pins section will include mostly creative works of others from various sources. I'd like to provide links to help support those people if possible. For example, when posting an album link from my Spotify favorites, I would like to be able to include a link to buy the album on Bandcamp. This will require backend tooling for searching for items on a list of sites that will need definition"

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)

**Tables Used**: 
- `items` (uses, adds supportLinks to JSON data field)

**Depends On**: 
- Spec 010 (Multi-Type Creative Work) - extends items with support link metadata

**Depended On By**: None

**Architectural Pattern**: JSON data fields (supportLinks array in items.data)

**Related ADRs**: 
- ADR-006 (Storage Architecture - JSON metadata)
- ADR-009 (Content Organization - database-first)

---

## Clarifications

### Session 2025-10-21

- Q: Custom search platform configuration level? → A: Pre-built connectors for major platforms only (no custom platform support for MVP)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find Support Links for Pinned Creative Works (Priority: P1)

As an author curating creative works in dev mode, I can search for and attach artist support links (purchase links, direct support platforms) to pins, so that when I share or display these works, I'm helping people support the original creators financially.

**Why this priority**: This is the core ethical value - enabling direct creator support. Without this, there's no way to connect appreciation of works with tangible support for artists, which defeats the feature's purpose.

**Independent Test**: Can be fully tested by creating a pin for a creative work (album, artwork, video), triggering a support link search, and verifying that relevant purchase/support links are found and can be attached to the pin.

**Acceptance Scenarios**:

1. **Given** I am adding or viewing a pin for a creative work (e.g., Spotify album link), **When** I trigger "Find Support Links", **Then** the system searches configured platforms (Bandcamp, artist websites, Patreon, etc.) for matching content and presents purchase/support options
2. **Given** support link search returns results, **When** I review the options, **Then** I can select which support links to attach to the pin (Bandcamp purchase link, Patreon page, artist store, etc.)
3. **Given** I have attached support links to a pin, **When** the pin is displayed (in collections or public views), **Then** the support links appear prominently alongside the original source link
4. **Given** I cannot find a support link, **When** search returns no results, **Then** I can manually add a support link by providing a URL and link type (purchase, donation, subscribe, etc.)

---

### User Story 2 - Configure Support Link Search Platforms (Priority: P2)

As an author, I can configure which platforms the system searches for support links (Bandcamp, Patreon, Ko-fi, artist websites, etc.), so that the search targets the most relevant and ethical support channels for the types of work I curate.

**Why this priority**: Different creative domains have different support ecosystems. Musicians benefit from Bandcamp, visual artists from print shops, writers from Patreon. Configurability ensures relevant results.

**Independent Test**: Can be fully tested by accessing search configuration, enabling/disabling specific platforms, setting search priorities, and verifying that subsequent searches only query enabled platforms in the specified order.

**Acceptance Scenarios**:

1. **Given** I am in dev mode settings, **When** I access support link configuration, **Then** I see a list of available search platforms with enable/disable toggles
2. **Given** I am configuring platforms, **When** I enable specific platforms (e.g., Bandcamp, Patreon, Ko-fi) and disable others, **Then** future searches only query the enabled platforms
3. **Given** multiple platforms are enabled, **When** I set search priority order, **Then** results are presented in that priority sequence
4. **Given** I am configuring platforms, **When** I review available options, **Then** I see only pre-built platform connectors (Bandcamp, Patreon, Ko-fi) without the ability to add custom platforms in MVP

---

### User Story 3 - Display Support Links to Visitors (Priority: P3)

As a visitor viewing public collections, I can see clearly-marked support links for creative works alongside their source links, so that I can easily choose to purchase or support the artists whose work I'm discovering.

**Why this priority**: The ultimate goal is connecting visitors with artist support opportunities. This completes the value chain from curation to actionable support.

**Independent Test**: Can be fully tested by viewing public collections as a visitor, finding pins with attached support links, and verifying that support links are clearly distinguished from source links with appropriate calls-to-action.

**Acceptance Scenarios**:

1. **Given** I am a visitor viewing a pin with support links, **When** the pin is displayed, **Then** I see the original source link (e.g., "Listen on Spotify") and separate support links (e.g., "Buy on Bandcamp", "Support on Patreon") with visual distinction
2. **Given** a pin has multiple support link types, **When** viewing the pin, **Then** links are grouped by type (purchase, donation, subscription) with clear labels
3. **Given** I want to support an artist, **When** I click a support link, **Then** it opens directly to the purchase/support page in a new tab
4. **Given** a pin has no support links attached, **When** viewing the pin, **Then** only the source link is shown without confusing empty support link sections

---

### Edge Cases

- What happens when search finds multiple matches for the same work (different editions, formats, regions)?
- What happens when a support link breaks or the target platform shuts down?
- What happens when searching for works with ambiguous or non-unique titles?
- What happens when an artist has multiple support platforms but author only wants to show certain types?
- What happens when search platforms require authentication or API keys?
- What happens when search takes >10 seconds due to slow external platforms?
- What happens when a visitor clicks a support link but the item is unavailable or out of stock?
- What happens when support links are added/removed after a pin is already in public collections?

## Requirements *(mandatory)*

### Functional Requirements

#### Support Link Discovery

- **FR-001**: System MUST provide a "Find Support Links" function triggered while viewing or editing a pin in dev mode
- **FR-002**: System MUST search configured platforms for artist support opportunities based on pin content (title, artist name, URL metadata)
- **FR-003**: System MUST present search results showing platform, link type (purchase/donation/subscription), and preview information
- **FR-004**: System MUST allow selecting multiple support links from search results to attach to a pin
- **FR-005**: System MUST allow manually adding support links when search doesn't find relevant results

#### Support Link Management

- **FR-006**: System MUST allow removing attached support links from a pin without deleting the pin
- **FR-007**: System MUST store support links with metadata: URL, platform name, link type (purchase/donation/subscription/other), and optional custom label
- **FR-008**: System MUST validate support link URLs before saving (basic URL format check, not deep validation)
- **FR-009**: System MUST visually distinguish pins that have support links from those that don't (badge or indicator in dev mode)

#### Platform Configuration

- **FR-010**: System MUST provide configuration interface for managing search platforms in dev mode
- **FR-011**: System MUST support enabling/disabling individual search platforms (pre-built connectors only)
- **FR-012**: System MUST allow setting search priority order (which platforms to query first)
- **FR-013**: System MUST include pre-built search connectors for major artist support platforms (Bandcamp, Patreon, Ko-fi for MVP)
- **FR-013a**: Custom platform configuration is explicitly out of scope for MVP (can be added post-MVP if needed)
- **FR-014**: All pre-built platform connectors MUST be enabled by default with sensible priority ordering

#### Public Display

- **FR-015**: Public views MUST display support links alongside source links for pins that have them
- **FR-016**: Support links MUST be visually distinguished from source links with clear calls-to-action (e.g., "Buy", "Support", "Subscribe")
- **FR-017**: Support links MUST be grouped by type if multiple types exist (purchase links together, donation links together, etc.)
- **FR-018**: Support links MUST open in new tabs/windows when clicked to avoid navigating away from the site

#### Data Persistence

- **FR-019**: Support link configurations and attached links MUST persist across browser sessions
- **FR-020**: Support links MUST be included in workspace export (spec 001 FR-030-035 compatibility)
- **FR-021**: Support links MUST be restored when importing workspace data

### Key Entities

- **Support Link**: A URL linking to an artist support opportunity (purchase page, donation platform, subscription service) with metadata including platform name, link type, and optional custom label

- **Search Platform**: A configured external service or website that can be queried to find artist support links - includes platform name, priority order, enabled/disabled status, and search configuration

- **Link Type**: Classification of support link purpose - purchase (buy the work), donation (tip/support the artist), subscription (ongoing support like Patreon), or other custom types

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Author can find and attach support links to 10 pins in under 5 minutes (average 30 seconds per pin)
- **SC-002**: Support link search returns relevant results for 70% of creative works (albums, artworks, videos) on first attempt
- **SC-003**: Configured search platforms can be enabled/disabled and reordered in under 2 minutes
- **SC-004**: Visitors can identify and click support links within 5 seconds of viewing a pin (clear visual distinction and labeling)
- **SC-005**: Support link persistence achieves 100% accuracy across browser sessions and workspace export/import

## Assumptions

- Pins (spec 001) already contain sufficient metadata (title, artist, URL) to enable meaningful searches
- External platforms (Bandcamp, Patreon, Ko-fi) provide searchable interfaces that can be queried programmatically or manually
- Most creative works can be found on at least one support platform (Bandcamp for music, artist websites for visual art, etc.)
- Author is willing to manually verify search results and select appropriate support links (not fully automated)
- Support link discovery happens at curation time (dev mode), not automatically for every pin
- Link types (purchase/donation/subscription) cover the majority of artist support scenarios
- Visitors understand the ethical value of supporting artists and will use support links when available

## Dependencies

- Pins feature (spec 001) must exist with title, artist/creator metadata, and URL fields
- Dev mode working environment for configuration and link attachment
- Public collection views for displaying support links to visitors
- Workspace export/import functionality (spec 001 FR-030-035)

## Out of Scope

- Custom search platform configuration (MVP uses pre-built connectors only)
- Automatic support link discovery (author must trigger search manually)
- Real-time link validation or availability checking (links assumed valid when added)
- Affiliate links or revenue tracking (purely altruistic creator support)
- Commission or transaction fee handling
- Analytics on which support links visitors click
- Integration with payment processors or transaction completion tracking
- Multi-language support for international platforms
- Currency conversion or regional pricing information
- Artist verification or authentication (trusting search results and manual additions)
