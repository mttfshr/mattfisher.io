# ADR-009: Content Organization in Database Architecture

**Date**: October 26, 2025  
**Status**: Accepted  
**Supersedes**: ADR-004 (Content Folder Structure & Mapping)  
**Context**: Foundation architecture established database-first approach, making folder-based organization obsolete.  
**Related ADRs**: ADR-006 (Storage Architecture), ADR-007 (Foundation Architecture)

---

## Context and Problem Statement

ADR-004 described content organization based on VitePress folders (`log/`, `notes/`, `pins/`, `workbook/`). However, with the acceptance of:
- **ADR-006**: SQLite + JSON storage for structured data
- **ADR-007**: Foundation architecture with canonical DATABASE-SCHEMA.md

The folder-based model is obsolete. Content now lives in a database, not folders.

### What Changed

**Before (ADR-004)**:
```
docs/
├── log/              # Microblog posts
├── notes/            # Long-form writings
├── pins/             # Bookmarked content
└── workbook/         # Creative work (videos, projects)
```

**Now (ADR-006 + ADR-007)**:
```
data/
└── mattfisher.db     # Single SQLite database

items table:
- type: video, image, sound, interactive, post, note, pin, log
- All content as rows with JSON metadata
```

---

## Decision

Content is organized in **database tables** with **type-driven polymorphism**, not folder structure.

### Content Types (8 Total)

| Type | Description | Example Use | Public/Private |
|------|-------------|-------------|----------------|
| **video** | Creative video work (Vimeo) | Performance videos, tutorials | Both |
| **image** | Photography, artwork | Studio photos, album art | Both |
| **sound** | Audio recordings | Field recordings, music | Both |
| **interactive** | p5.js, WebGL projects | Generative art, tools | Both |
| **post** | Polished long-form writing | Essays, tutorials | Both |
| **note** | Rough notes, thinking | Private planning, ideas | Both |
| **pin** | Bookmarked external content | Spotify albums, articles | Both |
| **log** | Microblog chronological entries | Daily updates | Public only |

All types stored in single `items` table with type-specific metadata in JSON `data` column.

### Database Schema (Canonical)

See [DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md) for complete schema.

**Core Structure**:
```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY,
  type TEXT CHECK(type IN ('video', 'image', 'sound', 'interactive', 
                           'post', 'note', 'pin', 'log')),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  data TEXT NOT NULL,  -- JSON: type-specific metadata
  public BOOLEAN DEFAULT 0,
  created_at TEXT,
  updated_at TEXT
);
```

**Key Points**:
- Single table for all content types
- `type` field determines content category
- `data` JSON column contains type-specific fields
- `public` flag controls visibility in Show mode
- `slug` enables SEO-friendly URLs

---

## Rationale

### 1. Type-Driven Polymorphism

**Architectural Pattern** (from SYSTEM-ARCHITECTURE.md):
- Single table with type enum + JSON data
- Cleaner than 8 separate tables
- Query all content: `SELECT * FROM items`
- Filter by type: `WHERE type = 'video'`
- Consistent CRUD operations across all types

### 2. Flexible Metadata per Type

**JSON `data` Column Examples**:

```json
// video type
{
  "vimeo_id": "123456789",
  "duration": 180,
  "thumbnail": "https://...",
  "tags": ["music", "live"],
  "description": "Performance video..."
}

// pin type
{
  "source_url": "https://open.spotify.com/album/...",
  "source": "spotify",
  "artist": "Artist Name",
  "year": 2023,
  "tags": ["jazz"],
  "supportLinks": [...]
}

// post type
{
  "content": "# Essay Title\n\nBody text...",
  "publish_date": "2025-10-26",
  "excerpt": "Brief summary...",
  "tags": ["writing"]
}
```

Each type has appropriate fields in JSON, avoiding sparse columns.

### 3. Build-Time Views Replace Folders

**VitePress Build Process**:
1. Query database at build time
2. Filter by type and public flag
3. Generate static pages organized by view

**Views** (not folders):
- **Portfolio View**: `SELECT * FROM items WHERE type IN ('video', 'image', 'sound', 'interactive') AND public = 1`
- **Writing View**: `SELECT * FROM items WHERE type IN ('post', 'note') AND public = 1`
- **Microblog Feed**: `SELECT * FROM items WHERE type = 'log' AND public = 1 ORDER BY created_at DESC`
- **Pins by Tag**: `SELECT * FROM items WHERE type = 'pin' AND json_extract(data, '$.tags') LIKE '%music%'`

### 4. No Folder Constraints

**Advantages**:
- Content not locked to folder hierarchy
- Same item can appear in multiple views
- Reorganize views without moving files
- Search across all content types easily
- Tags/collections organize content, not folders

---

## How Content is Organized

### Create Mode (Local Development)

**Database CRUD**:
- Insert: `INSERT INTO items (type, title, slug, data, public) VALUES (?, ?, ?, json(?), ?)`
- Update: `UPDATE items SET data = json(?), updated_at = datetime('now') WHERE id = ?`
- Delete: `DELETE FROM items WHERE id = ?`

**Spatial Canvas** (Spec 001):
- Items positioned in collections via `collection_positions` table
- Position independent of type or folder

**UI Editing**:
- Vue components provide CRUD forms
- Type-specific editors (video form, pin form, etc.)
- Database updates immediately

### Show Mode (Production Build)

**Build-Time Queries**:
```javascript
// VitePress data loader
export default {
  async load() {
    const db = new Database('data/mattfisher.db');
    
    // Get all public videos
    const videos = db.prepare(`
      SELECT * FROM items 
      WHERE type = 'video' AND public = 1
      ORDER BY created_at DESC
    `).all();
    
    return { videos };
  }
}
```

**Static Pages Generated**:
- `/portfolio/` - All public creative work (video, image, sound, interactive)
- `/writing/` - All public posts and notes
- `/microblog/` - Chronological log entries
- `/items/[slug]` - Individual item pages by slug

**No Folders in Production**:
- Production `dist/` has routes, not content folders
- Content queried from database at build time
- Static HTML generated per view/page

---

## Migration from ADR-004

### What ADR-004 Got Right ✅

- Multiple views of same content (Gallery, Microblog, etc.)
- Progressive disclosure (explore via preferred interface)
- Build-time organization (VitePress processes content)
- Clear content type purposes

### What Changed ❌

| ADR-004 Concept | ADR-009 Replacement |
|-----------------|---------------------|
| `log/` folder | `items WHERE type = 'log'` |
| `notes/` folder | `items WHERE type = 'note'` |
| `pins/` folder | `items WHERE type = 'pin'` |
| `workbook/` folder | `items WHERE type IN ('video', 'image', 'sound', 'interactive')` |
| Markdown files | Database rows |
| YAML frontmatter | JSON `data` column |
| Folder hierarchy | Type field + tags + collections |

### Migration Path

**Phase 1**: Create database schema (already done via seed.js)

**Phase 2**: Parse existing markdown content
```javascript
// Example: Migrate log entries
const logFiles = fs.readdirSync('docs/log/');
logFiles.forEach(file => {
  const content = fs.readFileSync(`docs/log/${file}`);
  const {data, content: body} = matter(content);
  
  db.prepare(`
    INSERT INTO items (type, title, slug, data, public)
    VALUES ('log', ?, ?, json(?), 1)
  `).run(
    data.title || body.substring(0, 50),
    slugify(data.title || file),
    JSON.stringify({
      content: body,
      publish_date: data.date,
      tags: data.tags || []
    })
  );
});
```

**Phase 3**: Update VitePress to query database instead of reading folders

**Phase 4**: Archive old markdown folders (keep for backup, don't delete)

---

## Consequences

### Positive ✅

**Unified Data Model**:
- All content in one place (items table)
- Consistent querying across types
- Easy to add new types (just add to enum)

**Flexible Organization**:
- Same item in multiple views
- Tags and collections organize content
- Not constrained by folder structure

**Powerful Queries**:
```sql
-- All public creative work
SELECT * FROM items 
WHERE type IN ('video', 'image', 'sound', 'interactive') 
  AND public = 1;

-- All content tagged "music"
SELECT * FROM items 
WHERE json_extract(data, '$.tags') LIKE '%music%';

-- Recent updates across all types
SELECT * FROM items 
WHERE updated_at > date('now', '-7 days') 
ORDER BY updated_at DESC;
```

**Type Safety**:
- Database enforces type enum
- Invalid types rejected at insert
- Clear boundaries between types

### Negative ⚠️

**Learning Curve**:
- Need to learn SQL for queries
- JSON extraction syntax more verbose
- Database tools vs text editor

**Migration Work**:
- Convert existing markdown to database
- Update VitePress data loaders
- Test all views work correctly

**Binary Format**:
- Database not human-readable (but export to JSON is easy)
- Git diffs show JSON exports, not raw database

### Mitigation

- **SQL Learning**: Use prepared statements in examples, provide query patterns
- **Migration**: Create scripts to automate conversion
- **Human-Readable**: Export database to JSON for version control
- **GUI Tools**: DB Browser for SQLite makes database browsable

---

## Content Type Guidelines

### When to Use Each Type

**video, image, sound, interactive**: Finished creative work
- Original creations
- Portfolio pieces  
- Usually public (Show mode)

**post**: Polished writing
- Essays, tutorials, guides
- Edited and refined
- Usually public

**note**: Rough thinking
- Personal notes, ideas
- Work in progress
- Often private (Create mode only)

**pin**: Bookmarked content
- External links (Spotify, YouTube, articles)
- Research and inspiration
- Can be public (curated) or private

**log**: Microblog entries
- Short updates (tweets, status)
- Chronological feed
- Always public

### Type Selection Decision Tree

```
Is it original creative work you made?
├─ Video? → type: video
├─ Image? → type: image
├─ Audio? → type: sound
└─ Interactive (p5.js, etc.)? → type: interactive

Is it writing?
├─ Polished essay? → type: post
├─ Rough notes? → type: note
└─ Short update? → type: log

Is it a bookmark/link?
└─ → type: pin
```

---

## Related Specs

**Spec 010**: Multi-Type Creative Work (owns `items` table definition)  
**Spec 001**: Idea-Space Explorer (spatial organization of items)  
**Spec 005**: Microblog Chronological View (displays `log` type items)  
**Spec 011**: Notes (displays `note` type items)  
**Spec 002**: Social Bookmark Sync (creates `pin` type items)

All specs query the `items` table filtered by type.

---

## Implementation Notes

### Adding New Content (Create Mode)

```javascript
// Insert new video
const insertItem = db.prepare(`
  INSERT INTO items (type, title, slug, data, public, created_at)
  VALUES (?, ?, ?, json(?), ?, datetime('now'))
`);

insertItem.run(
  'video',
  'Performance at The Echo',
  'performance-at-the-echo',
  JSON.stringify({
    vimeo_id: '123456789',
    duration: 342,
    tags: ['music', 'live'],
    description: 'Live performance...'
  }),
  1  // public
);
```

### Querying Content (Show Mode)

```javascript
// VitePress data loader for portfolio page
export default {
  async load() {
    const db = new Database('data/mattfisher.db');
    
    const portfolioItems = db.prepare(`
      SELECT 
        id, type, title, slug, 
        json_extract(data, '$.tags') as tags,
        created_at
      FROM items
      WHERE type IN ('video', 'image', 'sound', 'interactive')
        AND public = 1
      ORDER BY created_at DESC
    `).all();
    
    return { portfolioItems };
  }
}
```

---

## References

- **DATABASE-SCHEMA.md**: Canonical schema definition
- **SYSTEM-ARCHITECTURE.md**: Type-driven polymorphism pattern
- **ADR-006**: Storage Architecture (SQLite decision)
- **ADR-007**: Foundation Architecture (holistic system view)

---

## Summary

Content organization moved from folder-based (ADR-004) to database-based (ADR-009). All content types stored in single `items` table with type field and JSON metadata. Build-time queries generate views. This aligns with foundation architecture and enables flexible, powerful content organization.

**Key Change**: Folders → Database rows  
**Key Benefit**: Unified data model with flexible querying  
**Migration**: Parse markdown → insert into database → update VitePress loaders
