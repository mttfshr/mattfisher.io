# Feature Specification: Log (Chronological Microblog)

**Feature Branch**: `005-log-chronological-view`
**Created**: 2025-10-20
**Updated**: 2025-10-28
**Status**: ✅ Implementation Complete (Phases 1-5)
**Architecture**: SQLite + JSON columns (see ADR-006), Create mode (dev-only) per ADR-003
**Input**: User requirement for chronological microblog feed (Tumblr-style) for short log entries

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)
- Implementation Roadmap: [/IMPLEMENTATION-ROADMAP.md](../../IMPLEMENTATION-ROADMAP.md)

**Tables Used**: 
- `items` (uses) - Filters by type='log' for microblog entries

**Depends On**: 
- Spec 010 (Multi-Type Creative Work) - provides items table and log type

**Depended On By**: None (presentation layer for log entries)

**Architectural Pattern**: 
- Type-driven polymorphism (displays log-type items)
- Build-time static generation (chronological feed)

**Related ADRs**: 
- ADR-006 (Storage Architecture - logs stored as items)
- ADR-009 (Content Organization - log type in database)

---

## User Scenarios & Testing

### User Story 1 - Chronological Log Feed (Priority: P2)

As a visitor, I can view a chronological feed of log entries presented in reverse chronological order (Tumblr-style), so that I see the most recent posts first and understand the progression of ideas over time.

**Why this priority**: This is a secondary view (not primary Show/Workbook/Pins) but provides value for visitors who want to follow the site owner's thinking chronologically. Independent value—works without other features.

**Independent Test**: Can be fully tested by creating 20 log entries with different dates, viewing the chronological feed at /log/, and verifying they appear in correct reverse-chronological order.

**Acceptance Scenarios**:

1. **Given** I visit /log/, **When** I load the page, **Then** I see log entries from newest to oldest
2. **Given** I see a list of log entries, **When** I look at the dates, **Then** they are displayed clearly for each entry
3. **Given** I'm viewing old log entries, **When** I scroll down, **Then** I see progressively older content
4. **Given** the feed has 100+ entries, **When** I scroll to the bottom, **Then** I see pagination to load more entries

---

### User Story 2 - Create Mode (Admin Overlay) (Priority: P1)

As the site owner in development mode, I can create, edit, and manage log entries through the browser, so that I don't need to use CLI tools or direct database access for content management.

**Why this priority**: Essential for usability—without Create mode, all content management requires SQL or CLI scripts. This is the primary workflow for creating log entries. Create mode only runs in local development (see ADR-003).

**Independent Test**: Can be fully tested by running dev server, clicking "New Entry" button in /log/, creating a draft entry, editing it, and publishing it. Verify draft entries visible in Create mode but not in production build.

**Acceptance Scenarios**:

1. **Given** I'm in Create mode (dev server), **When** I view /log/, **Then** I see a floating "+" button and draft badges on unpublished entries
2. **Given** I click the "+" button, **When** the editor opens, **Then** I can enter content, slug, tags, and visibility
3. **Given** I create a draft entry, **When** I save it, **Then** it appears in Create mode feed with "DRAFT" badge
4. **Given** I hover over an entry in Create mode, **When** I see edit/delete buttons, **Then** I can modify or remove the entry
5. **Given** I publish an entry, **When** I build for production, **Then** the entry appears in the public /log/ feed

---

### User Story 3 - Individual Entry Pages (Priority: P1)

As a visitor, I can click any log entry in the chronological feed to view its full content, so that I can read entries in their entirety without truncation.

**Why this priority**: Essential for usability—feed is discovery/browsing, individual pages are reading. Without individual pages, chronological feed is useless.

**Independent Test**: Can be fully tested by clicking an entry from the feed and verifying that the full content loads with proper formatting, dates, and navigation back to feed.

**Acceptance Scenarios**:

1. **Given** I click an entry in the chronological feed, **When** the page loads, **Then** I see the full entry content with date and body
2. **Given** I'm viewing a full entry, **When** I want to return to the feed, **Then** I can navigate back easily (back button, breadcrumb, or navigation link)
3. **Given** I'm on an entry page, **When** I want to read the next or previous entry, **Then** I can navigate forward/backward without returning to feed (optional enhancement)
4. **Given** I'm reading an entry, **When** I check for metadata, **Then** I see publication date, last updated date (if applicable), and any associated tags

---

## Edge Cases

- What happens when entries have the same timestamp? (Sort by creation order, show clearly)
- What happens when an entry is very long? (Truncate in feed with "read more", full content on individual page)
- What happens when an entry is very short? (Display in full in feed, individual page shows same content)
- What happens when an entry has no date? (Use current date or show "undated" clearly)
- What happens when the feed has 500+ entries? (Implement pagination for performance)
- What happens when I delete an entry in Create mode? (Confirm dialog, soft delete with restore option)
- What happens when I try to create an entry with duplicate slug? (Show validation error)

---

## Requirements

### Functional Requirements

#### Feed Display (Show Mode - Public)

- **FR-001**: System MUST display log entries in single chronological view at /log/
- **FR-002**: System MUST sort entries in reverse chronological order (newest first)
- **FR-003**: System MUST display date with each entry
- **FR-004**: System MUST show entry content preview (excerpt)
- **FR-005**: System MUST make each entry clickable to view full content
- **FR-006**: System MUST paginate entries when feed contains 100+ items
- **FR-007**: System MUST only show public entries (visibility = 'public')

#### Create Mode (Dev-Only - Private)

- **FR-008**: System MUST show floating "+" button in Create mode for new entries
- **FR-009**: System MUST show edit/delete buttons on each entry in Create mode
- **FR-010**: System MUST show draft badge on entries with visibility = 'private'
- **FR-011**: System MUST show ALL entries in Create mode (public + private)
- **FR-012**: System MUST provide entry editor with fields: content, slug, tags, visibility
- **FR-013**: System MUST validate slug uniqueness before saving
- **FR-014**: System MUST support create, update, delete operations on entries
- **FR-015**: System MUST only show Create mode features when NODE_ENV = 'development'

#### Individual Entry Pages

- **FR-016**: System MUST provide dedicated page for each entry with full content
- **FR-017**: System MUST display entry metadata (date, tags if applicable)
- **FR-018**: System MUST provide navigation back to chronological feed
- **FR-019**: System MUST provide optional previous/next entry navigation
- **FR-020**: System MUST support markdown rendering in entry content

### Key Entities

**Storage**: SQLite database with JSON columns for flexible metadata (per ADR-006)

- **Log Entry**: Stored in `log_entries` table with:
  - Core fields: `id`, `content`, `published_at`, `updated_at`, `slug`
  - JSON `data` column containing: `{tags: [], excerpt, visibility: "public"|"private"}`

  Example schema:
  ```sql
  CREATE TABLE log_entries (
    id TEXT PRIMARY KEY,
    content TEXT NOT NULL,
    published_at TEXT NOT NULL,
    updated_at TEXT,
    slug TEXT UNIQUE NOT NULL,
    data JSON
  );

  -- Query chronological feed (Show mode - public only)
  SELECT * FROM log_entries
  WHERE JSON_EXTRACT(data, '$.visibility') = 'public'
  ORDER BY published_at DESC
  LIMIT 50;

  -- Query chronological feed (Create mode - all entries)
  SELECT * FROM log_entries
  ORDER BY published_at DESC
  LIMIT 50;
  ```

---

## Success Criteria

- **SC-001**: Chronological feed displays 50+ entries in correct reverse-chronological order
- **SC-002**: Individual entry pages display full content with proper markdown formatting
- **SC-003**: Navigation between feed and entries is seamless (back/forward, breadcrumbs work)
- **SC-004**: Feed with 100+ entries loads without lag (pagination works)
- **SC-005**: Create mode shows admin UI (+ button, edit/delete, draft badges) only in dev
- **SC-006**: Production build shows only public entries, no admin UI
- **SC-007**: Entry editor validates slugs and prevents duplicates
- **SC-008**: Draft entries visible in Create mode, hidden in production build

---

## Assumptions

- **Data Storage**: SQLite database with JSON columns (per ADR-006). Log entries stored in `log_entries` table.
- **Secondary View**: Log feed is not primary entry point. Workbook and Pins are primary. Log is available but secondary.
- **Manual Publishing**: Entries are manually created through Create mode editor or CLI. No auto-publishing or scheduled posts.
- **Static Site Generation**: Chronological feed pages generated at build time by querying SQLite database (`ORDER BY published_at DESC`) and generating static HTML.
- **Simple Metadata**: Entries use core fields (content, dates, slug) plus JSON `data` column for flexible metadata (tags, excerpt, visibility).
- **Dev-Only Admin**: Create mode (admin overlay) only runs in local development per ADR-003. Production is read-only.
- **No Notes**: This spec covers Log (chronological) only. Notes (filesystem-style) will be a separate feature (spec 006).

---

## Scope Boundaries

### In Scope for MVP
- Chronological feed of log entries at /log/
- Individual entry pages with full content
- Create mode admin overlay (dev-only)
- Entry editor (create, update, delete, publish)
- Draft/public visibility toggle
- Basic pagination if needed
- Markdown rendering

### Out of Scope
- Search across entries
- Comment functionality
- Social sharing
- RSS feeds
- Multi-author support
- Scheduled publishing
- Auto-tagging or categorization
- Entry recommendations
- Notes (filesystem-style view) - separate feature (spec 006)
- Type distinction UI (no longer needed - Log only, no Notes)

---

**Version**: 2.0 Draft | **Status**: Ready for Review | **Last Updated**: October 24, 2025
