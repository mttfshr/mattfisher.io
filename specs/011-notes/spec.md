# Feature Specification: Notes

**Feature ID**: 011
**Feature Name**: Notes
**Status**: ✅ Implementation Complete (Phases 1-5)
**Created**: 2025-10-25
**Last Updated**: 2025-10-29

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md)
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)
- Implementation Roadmap: [/IMPLEMENTATION-ROADMAP.md](../../IMPLEMENTATION-ROADMAP.md)

**Tables Used**: 
- `items` (uses) - Filters by type='note' for knowledge base entries

**Depends On**: 
- Spec 010 (Multi-Type Creative Work) - provides items table and note type

**Depended On By**: None (presentation layer for note entries)

**Architectural Pattern**: 
- Type-driven polymorphism (displays note-type items)
- Hierarchical organization (via tags or JSON metadata)
- Modification-date sorting (updated_at DESC)

**Related ADRs**: 
- ADR-006 (Storage Architecture - notes stored as items)
- ADR-009 (Content Organization - note type in database)

---

## Overview

Notes is a filesystem-style knowledge base where entries are organized hierarchically and sorted by modification date rather than chronological publication. Unlike Log (spec 005) which presents content in reverse chronological order like a blog, Notes presents content like a directory listing with files that evolve over time.

**Core Distinction from Log**:
- **Log**: Chronological feed, published moments in time, rarely updated after publication
- **Notes**: Living documents, frequently updated, organized by topic/hierarchy, sorted by last modified

---

## User Stories

### User Story 1: Filesystem-Style Note Browser (P1)

**As a** site visitor
**I want to** browse notes organized in a filesystem-style hierarchy
**So that** I can navigate topic-based knowledge organized by recency of updates

**Acceptance Criteria**:
- Notes displayed in hierarchical structure (folders and files)
- Each note shows: title, path, last modified date, excerpt
- Notes sorted by `updated_at` DESC (most recently modified first) within each folder
- Visual distinction between folders and individual notes
- Breadcrumb navigation showing current path
- Empty folders show placeholder message
- Responsive grid/list layout
- Support for nested folder structures (e.g., `/tech/vitepress/data-loaders`)

**Technical Details**:
- Route: `/notes/` (root listing)
- Route: `/notes/{path}/` (folder listing, e.g., `/notes/tech/`)
- Database: `notes` table with `path` field for hierarchy
- Query: Filter by path prefix, sort by `updated_at DESC`
- Component: `NoteBrowser.vue` with folder/file tree

### User Story 2: Create Mode (Admin Overlay) (P1)

**As a** developer (local only)
**I want to** create, edit, organize, and delete notes with a visual editor
**So that** I can manage my knowledge base without direct database access

**Acceptance Criteria**:
- Same UI as Show mode with conditional admin features in dev
- Floating "+" button to create new note (Create mode only)
- Each note shows edit/delete/move buttons (Create mode only)
- Visual editor (NoteEditor component) with:
  - Title input (required)
  - Path input with folder picker (e.g., `/tech/vitepress`)
  - Content textarea (markdown)
  - Visibility toggle (public/private)
  - Tags input
  - Excerpt input (optional, auto-generated if empty)
- Draft badge for private notes (Create mode only)
- Delete confirmation dialog
- Move note to different folder (changes path)
- Create folder option (creates note with path prefix)

**Technical Details**:
- Environment: `NODE_ENV === 'development'` only
- Component: `NoteEditor.vue` (PrimeVue Dialog)
- Mutations: `createNote()`, `updateNote()`, `deleteNote()`, `moveNote()`, `publishNote()`
- Path validation: Must match `/^[a-z0-9/-]+$/`
- Auto-create folders from paths (no separate folder table)

### User Story 3: Individual Note Pages (P1)

**As a** site visitor
**I want to** view full note content on dedicated pages
**So that** I can read detailed content with proper markdown rendering

**Acceptance Criteria**:
- Each public note accessible at `/notes/{full-path}` (e.g., `/notes/tech/vitepress/data-loaders`)
- Full markdown content rendered with GFM support
- Display: title, path, last modified date, created date, tags
- Breadcrumb navigation to parent folders
- "Back to Notes" link to parent folder
- Syntax highlighting for code blocks
- Lazy-loaded images
- Private notes return 404 in Show mode (production)

**Technical Details**:
- Route: `/notes/{path}` (matches full note path)
- Component: `NotePage.vue`
- Data loader: `notes/[...path].data.js` (VitePress dynamic route)
- Query: `getNoteByPath(path)` with visibility filter
- Markdown: `marked` with GFM, syntax highlighting via `highlight.js`

---

## Folder Hierarchy Pattern

### Path Structure

Notes use a `path` field to represent filesystem hierarchy:

```
/                       → Root (no path prefix)
/tech                   → Folder "tech"
/tech/vitepress         → Folder "vitepress" inside "tech"
/tech/vitepress/setup   → Note "setup" in "/tech/vitepress/"
/personal               → Folder "personal"
/personal/habits        → Note "habits" in "/personal/"
```

### Database Representation

**No separate folders table** - folders are inferred from paths:

```sql
-- Notes table
CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  path TEXT UNIQUE NOT NULL,  -- Full hierarchical path
  content TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  data JSON  -- {visibility, tags, excerpt}
);

-- Example data
INSERT INTO notes VALUES (
  'tech-vitepress-setup',
  'VitePress Setup Guide',
  '/tech/vitepress/setup',
  'Content here...',
  '2025-01-15T10:00:00Z',
  '2025-10-24T14:30:00Z',
  '{"visibility": "public", "tags": ["vitepress", "guide"], "excerpt": "..."}'
);
```

### Folder Listing Query

```sql
-- List all items in /tech/ folder
SELECT DISTINCT
  CASE
    -- Extract next path segment after /tech/
    WHEN path LIKE '/tech/%/%'
    THEN SUBSTR(path, 7, INSTR(SUBSTR(path, 7), '/') - 1)
    ELSE SUBSTR(path, 7)
  END AS name,
  CASE
    WHEN path LIKE '/tech/%/%' THEN 'folder'
    ELSE 'file'
  END AS type,
  MAX(updated_at) AS updated_at  -- Folder shows newest item's date
FROM notes
WHERE path LIKE '/tech/%'
  AND JSON_EXTRACT(data, '$.visibility') = 'public'
GROUP BY name
ORDER BY type DESC, updated_at DESC;  -- Folders first, then by date
```

**Result**:
```
name        | type   | updated_at
------------|--------|-------------------
vitepress   | folder | 2025-10-24T14:30:00Z
basics      | file   | 2025-09-10T09:00:00Z
```

---

## Non-Functional Requirements

### Performance
- **Page Load**: < 2s for note pages (p95)
- **Browser Render**: < 1s for folder listings with 100+ notes
- **Database Query**: < 100ms for folder listing queries

### Accessibility
- **WCAG 2.1 Level AA** compliance
- Semantic HTML with proper headings hierarchy
- Keyboard navigation for folder tree
- Screen reader support for folder/file distinction
- Focus indicators on interactive elements

### Browser Support
- **Modern browsers**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile**: iOS Safari 14+, Chrome Android 90+

### Security
- **Private notes**: Never appear in production builds (visibility filter)
- **Path validation**: Prevent directory traversal attacks
- **Create mode**: Only available in `NODE_ENV === 'development'`

---

## Dependencies

### Required Features
- **None** - Independent feature

### Optional Integrations
- **003 Idea Space Explorer**: Could link to notes from idea cards (future)
- **002 Social Bookmark Sync**: Could reference bookmarks in notes (future)

---

## Technical Constraints

### Database Schema
```sql
CREATE TABLE notes (
  id TEXT PRIMARY KEY,           -- Unique identifier (slug from path)
  title TEXT NOT NULL,           -- Human-readable title
  path TEXT UNIQUE NOT NULL,     -- Full hierarchical path (e.g., /tech/vitepress/setup)
  content TEXT NOT NULL,         -- Markdown content
  created_at TEXT NOT NULL,      -- ISO 8601 timestamp
  updated_at TEXT NOT NULL,      -- ISO 8601 timestamp (for sorting)
  data JSON                      -- {visibility, tags, excerpt}
);

CREATE INDEX idx_notes_path ON notes(path);
CREATE INDEX idx_notes_updated_at ON notes(updated_at DESC);
```

### Environment Detection
```javascript
// docs/.vitepress/utils/env.js
export const isCreateMode = () => {
  return import.meta.env.DEV || process.env.NODE_ENV === 'development';
};
```

**Show Mode**: Production build, public notes only, no admin UI
**Create Mode**: Dev server, all notes (public + private), full admin overlay

---

## Out of Scope (Future Considerations)

1. **Full-text search** - Deferred to future enhancement
2. **Tag filtering** - Deferred to post-MVP
3. **Note linking** (wiki-style `[[links]]`) - Deferred to future enhancement
4. **Version history** - Not planned for MVP
5. **Collaborative editing** - Not applicable (single-author site)
6. **Note templates** - Deferred to post-MVP
7. **Automatic folder creation from paths** - MVP only validates paths, doesn't create folders
8. **Drag-and-drop reordering** - Deferred to post-MVP
9. **Keyboard shortcuts** (Cmd+K, Cmd+N, etc.) - Deferred to post-MVP

---

## Success Metrics

### Phase 1: MVP Launch
- **Adoption**: 10+ notes created and published within first month
- **Engagement**: Notes pages account for 20%+ of site pageviews
- **Quality**: Average note length > 500 words (indicates substantive content)
- **Maintenance**: Notes updated at least weekly (living documents)

### Phase 2: Growth (3 months)
- **Scale**: 50+ notes across 5+ folders
- **Organization**: Average folder depth of 2-3 levels
- **Traffic**: Notes section driving 30%+ of organic search traffic
- **Retention**: Notes updated monthly (ongoing knowledge base maintenance)

---

## Constitution Alignment

### Principle 1: Clarity and Accessibility
- **Filesystem metaphor**: Familiar mental model for organizing knowledge
- **Breadcrumb navigation**: Clear location awareness
- **Last modified dates**: Transparent recency signals

### Principle 2: Iterative Creation
- **Living documents**: Notes designed to be updated and evolved
- **Draft mode**: Safe space to work on notes before publishing
- **Version-aware**: `updated_at` field tracks evolution over time

### Principle 3: Constraints as Craft
- **Simple hierarchy**: Flat path structure (no complex ACLs)
- **Markdown-only**: No rich text editor complexity
- **Static generation**: No server-side runtime dependencies

### Principle 4: Respect for Attention
- **Modified date sorting**: Most relevant (recently updated) content surfaces first
- **Excerpts**: Preview before clicking through
- **No notifications**: Quiet knowledge base, discovery-driven

### Principle 5: Local-First Development
- **Create mode**: Full admin UI only in dev environment
- **SQLite**: Local database, no cloud dependencies
- **Static build**: Production site is just HTML/CSS/JS

---

## Open Questions

1. **Path length limits**: Maximum folder depth? (Suggest: 5 levels)
2. **Title vs. path slug**: Should path include title slug or be separate? (Suggest: path includes slug)
3. **Empty folder handling**: Show empty folders or hide until notes exist? (Suggest: hide empty)
4. **Default folder**: Should new notes default to root `/` or prompt for folder? (Suggest: prompt)
5. **Move vs. copy**: Should moving notes preserve old path with redirect? (Suggest: no, just move)

---

**Status**: Specification complete, ready for planning phase ✅
