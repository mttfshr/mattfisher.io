# ADR 006: Storage Architecture (REVISED)

**Status**: Accepted
**Date**: 2025-10-22 (Revised from 2025-10-21)
**Deciders**: Matt Fisher
**Related Specs**: 001 (Idea Space Explorer), 009 (Artist Support Links), all future specs
**Blocks**: Implementation planning for all data-dependent features

## Context and Problem Statement

After surveying the actual content in the repository, we discovered that the initial framing of this ADR was incorrect.

**Initial assumption**: Choice between markdown/JSON files vs database
**Actual situation**: We already have structured relational data stored in markdown/YAML as a serialization format

### What We Actually Have

**Three content patterns**:

1. **Structured Data** (2099+ Pinterest pins, 47+ videos, collections, tags)
   - Currently: Markdown files with YAML frontmatter or inline hashtags
   - Reality: This is relational data (pins ↔ collections ↔ tags, many-to-many)
   - Usage: Derived from platform exports (Spotify, Pinterest, Vimeo)
   - Editing: Never manually edited after creation, managed via UI/scripts

2. **Authored Documents** (log entries, notes)
   - Currently: Markdown files with minimal frontmatter
   - Reality: These are actual documents (human-written, edited over time)
   - Usage: Personal writing, long-form thoughts
   - Editing: Frequently edited, tinkered with in text editor

3. **Problem**: Mixing both types in markdown is making frontmatter **less human-readable**
   - Video frontmatter: 13 lines of YAML, 3 lines of markdown
   - The serialization format is fighting the data model

### User Requirements (from clarifying questions)

1. ❌ **Don't want to manually edit** structured data (pins, video metadata)
2. ✅ **Do want to manually edit** authored content (log, notes)
3. ❌ **Don't need granular Git diffs** per field
4. ✅ **Want UI for editing** structured data
5. ✅ **Want AI/ML features eventually** (semantic search: "find similar pins")
6. ⚠️ **Maybe want to leverage Git more** (as source of truth)

## The Honest Reframing

**This is not "files vs database"**.

This is: **"What's the right storage for structured relational data that needs to be portable, queryable, and UI-editable?"**

The markdown is just a **serialization format** that's becoming inadequate as the data grows more structured.

## Decision Drivers

### Must Have (Non-Negotiable)
1. **Separate storage** for structured data vs authored documents
2. **Portability**: Can export full dataset in open format (Constitution Principle I)
3. **Git-friendly**: Changes can be version controlled (at least via export)
4. **UI-editable**: Structured data edited via UI, not files
5. **Query power**: Handle many-to-many (pins ↔ collections ↔ tags)
6. **Relationship metadata**: Pin position per-collection (X/Y coordinates)

### Should Have (Important)
7. **Human-readable exports**: JSON not binary (where reasonable)
8. **Simple setup**: Minimal dependencies, no server if possible
9. **Fast queries**: Handle 2000+ pins, complex relationship traversals
10. **Future-proof**: Can add AI/ML later (embeddings, semantic search)

### Nice to Have (Desirable)
11. **Visual editing tools**: GUI for database browsing
12. **Familiar technology**: Lower learning curve
13. **Single file storage**: Like current markdown (easy to backup)

## Recommended Architecture: Split by Content Type

### For Structured Data: **SQLite + JSON Columns**

**What**: Relational database with JSON flexibility
**Why**: Best balance of simplicity, power, and portability

```
data/
└── mattfisher.db         # Single SQLite file

Schema:
┌─────────────────────────────────────────────┐
│ pins                                        │
├─────────────┬───────────────────────────────┤
│ id          │ TEXT PRIMARY KEY              │
│ title       │ TEXT                          │
│ url         │ TEXT                          │
│ source      │ TEXT (spotify/pinterest/...)  │
│ data        │ JSON (flexible metadata)      │
│ created_at  │ TEXT (ISO-8601)              │
└─────────────┴───────────────────────────────┘

┌─────────────────────────────────────────────┐
│ collections                                 │
├─────────────┬───────────────────────────────┤
│ id          │ TEXT PRIMARY KEY              │
│ name        │ TEXT                          │
│ visibility  │ TEXT (public/private)         │
│ data        │ JSON (description, metadata)  │
└─────────────┴───────────────────────────────┘

┌─────────────────────────────────────────────┐
│ collection_pins (relationship table)        │
├─────────────┬───────────────────────────────┤
│ collection  │ TEXT REFERENCES collections   │
│ pin_id      │ TEXT REFERENCES pins          │
│ position    │ JSON ({x: 100, y: 200})      │
│ added_at    │ TEXT (ISO-8601)              │
│ PRIMARY KEY │ (collection_id, pin_id)      │
└─────────────┴───────────────────────────────┘

┌─────────────────────────────────────────────┐
│ tags                                        │
├─────────────┬───────────────────────────────┤
│ name        │ TEXT PRIMARY KEY              │
└─────────────┴───────────────────────────────┘

┌─────────────────────────────────────────────┐
│ pin_tags (relationship table)               │
├─────────────┬───────────────────────────────┤
│ pin_id      │ TEXT REFERENCES pins          │
│ tag_name    │ TEXT REFERENCES tags          │
│ PRIMARY KEY │ (pin_id, tag_name)           │
└─────────────┴───────────────────────────────┘

┌─────────────────────────────────────────────┐
│ videos                                      │
├─────────────┬───────────────────────────────┤
│ id          │ TEXT PRIMARY KEY              │
│ title       │ TEXT                          │
│ vimeo_id    │ TEXT                          │
│ duration    │ INTEGER                       │
│ public      │ BOOLEAN                       │
│ data        │ JSON (provider, tags, etc)    │
│ created_at  │ TEXT                          │
└─────────────┴───────────────────────────────┘
```

**JSON Column Examples**:
```json
// pins.data column
{
  "artist": "Asake",
  "year": 2023,
  "popularity": "medium",
  "supportLinks": [
    {
      "platform": "Bandcamp",
      "url": "https://artist.bandcamp.com",
      "linkType": "purchase"
    }
  ]
}

// collection_pins.position column
{
  "x": 150,
  "y": 300,
  "z": 0
}
```

**Query Examples**:
```sql
-- Find all pins by artist "Asake"
SELECT * FROM pins
WHERE json_extract(data, '$.artist') = 'Asake';

-- Find pins in collection "jazz" with Bandcamp support link
SELECT p.*,
       json_extract(cp.position, '$.x') as x,
       json_extract(cp.position, '$.y') as y
FROM pins p
JOIN collection_pins cp ON p.id = cp.pin_id
JOIN collections c ON cp.collection_id = c.id
WHERE c.name = 'jazz'
  AND EXISTS(
    SELECT 1 FROM json_each(p.data, '$.supportLinks')
    WHERE json_extract(value, '$.platform') = 'Bandcamp'
  );

-- Export all pins as JSON (single query)
SELECT json_group_array(
  json_object(
    'id', id,
    'title', title,
    'url', url,
    'source', source,
    'data', json(data),
    'created_at', created_at
  )
) FROM pins;
```

**Implementation**: `better-sqlite3` npm package
```javascript
import Database from 'better-sqlite3';

const db = new Database('data/mattfisher.db');

// Create pin with JSON data
const insert = db.prepare(`
  INSERT INTO pins (id, title, url, source, data, created_at)
  VALUES (?, ?, ?, ?, json(?), ?)
`);

insert.run(
  'pin-001',
  'Amazing Jazz Album',
  'https://spotify.com/album/xyz',
  'spotify',
  JSON.stringify({
    artist: 'Asake',
    year: 2023,
    tags: ['jazz', 'music'],
    supportLinks: [{platform: 'Bandcamp', url: '...'}]
  }),
  new Date().toISOString()
);

// Query with JSON extraction
const findJazz = db.prepare(`
  SELECT * FROM pins p
  JOIN pin_tags pt ON p.id = pt.pin_id
  WHERE pt.tag_name = 'jazz'
`);

const jazzPins = findJazz.all();
```

**Pros**:
- ✅ **Simple setup**: Single file, zero server, `npm install better-sqlite3`
- ✅ **Powerful queries**: SQL for relationships, JSON functions for flexible data
- ✅ **Relationship metadata**: Position per collection in JOIN table
- ✅ **Flexible schema**: JSON columns for varying metadata (artist, year, etc.)
- ✅ **Portable**: Built-in JSON export (one SQL query dumps everything)
- ✅ **Performant**: Indexes on JSON fields, handles 10k+ pins easily
- ✅ **GUI tools**: DB Browser for SQLite, TablePlus (free), Beekeeper Studio
- ✅ **Future-proof**: Can add vector columns later for AI/ML (SQLite VSS extension)
- ✅ **Git-friendly**: Export JSON to Git for version control
- ✅ **Industry standard**: SQLite is everywhere (browsers, mobile, embedded)

**Cons**:
- ⚠️ **Learning curve**: Need to learn SQL (but widely known, lots of resources)
- ⚠️ **JSON queries verbose**: `json_extract()` syntax is longer than native JS
- ⚠️ **Binary format**: DB file not human-readable (but export is trivial)
- ⚠️ **Migration needed**: Convert existing markdown to database schema

**Constitution Alignment**:
- ✅ **Principle I (Portability)**: JSON export is built-in, one query dumps all data
- ✅ **Principle II (Exploration)**: Manual UI editing, no automation
- ✅ **Principle III (Public/Private)**: Visibility flag in collections table
- ✅ **Principle IV (Simple Data Model)**: Clear schema, normalized tables
- ✅ **Principle V (Spatial Metaphor)**: Position stored in collection_pins

---

### For Authored Documents: **Keep Markdown**

**What**: Markdown files with minimal frontmatter
**Why**: These are actual documents, not structured data

```
docs/
├── log/
│   └── entries.md        # Microblog posts (keep as-is)
├── notes/
│   ├── what-is-this.md   # Long-form writing (keep as-is)
│   └── ...
```

**No change needed** - this works well for human-authored content.

**Editing**: Text editor, Git commits for version control

---

### Export Strategy (Satisfies Portability)

**Dev Mode**: Work directly with SQLite database
**Build Time**: Export database to JSON, commit to Git
**Version Control**: JSON exports tracked in Git (not binary DB)

```bash
# Export script
npm run export:database

# Generates:
exports/
├── pins.json            # All pins with metadata
├── collections.json     # All collections
├── videos.json         # All videos
└── relationships.json  # collection_pins, pin_tags
```

**Git workflow**:
```bash
# Make changes in database via UI
# Export to JSON
npm run export:database

# Commit JSON exports
git add exports/
git commit -m "Add new jazz collection with 50 pins"

# JSON diffs show what changed
git diff exports/pins.json
```

**Constitution Compliance**: Exported JSON is human-readable open format.

---

## Alternative Options Considered

### Option B: CouchDB (Pure JSON Document Store)

**What**: Document database that stores JSON files on disk

**Pros**:
- ✅ JSON-native (human-readable on disk)
- ✅ Built-in web UI (Fauxton)
- ✅ No schema needed

**Cons**:
- ❌ **Server required** (not single-file like SQLite)
- ❌ **Relationships manual** (arrays of IDs, no foreign keys)
- ❌ **Complex queries harder** (MapReduce not as intuitive as SQL)
- ❌ **More setup** (install CouchDB server)

**When to choose**: If you strongly prefer JSON-native storage and don't mind running a server.

---

### Option C: ArangoDB (Multi-Model)

**What**: Graph + Document database in one

**Pros**:
- ✅ **Perfect data model fit**: Graph for relationships, document for content
- ✅ **Relationship metadata first-class**: Position on graph edges
- ✅ **Built-in web UI**: Excellent graph visualization
- ✅ **AQL query language**: Works for both graph and document queries

**Cons**:
- ❌ **Complex setup**: Requires Java, heavier than SQLite
- ❌ **Learning curve**: AQL + graph concepts unfamiliar
- ❌ **Overkill**: More power than you likely need
- ❌ **Binary format**: Requires export for portability

**When to choose**: If relationship traversal queries dominate and you want visual graph editing.

---

### Option D: Pure JSON Files (Structured)

**What**: Individual JSON files per entity, indexed at runtime

```
data/
├── pins/
│   ├── pin-001.json
│   ├── pin-002.json
├── collections/
│   ├── coll-001.json
```

**Pros**:
- ✅ **Human-readable**: Can inspect any file
- ✅ **Git-friendly**: Granular diffs per entity
- ✅ **Zero dependencies**: No database needed

**Cons**:
- ❌ **No relationships**: Manual ID management, no integrity
- ❌ **Slow at scale**: Loading 2000+ files into memory
- ❌ **No indexes**: Every query is linear scan
- ❌ **No UI tools**: Need to build everything custom

**When to choose**: If you have <100 items and prioritize simplicity over query power.

---

### Option E: Markdown + Search Index (Status Quo Enhanced)

**What**: Keep current markdown, add Lunr.js/Pagefind index at build time

**Pros**:
- ✅ **Minimal change**: Keep current structure
- ✅ **Git-friendly**: Already working
- ✅ **Human-readable**: Markdown + inline tags

**Cons**:
- ❌ **Frontmatter still unwieldy**: Doesn't solve the core problem
- ❌ **No UI editing**: Still manual file editing
- ❌ **Weak queries**: Search index can't do complex relationships
- ❌ **No relationship metadata**: Position per collection impossible
- ❌ **Performance degrades**: Parsing 2000+ markdown files on every dev start

**When to choose**: If you want to avoid any database, willing to accept limitations.

---

## Comparison Matrix

| Criterion | SQLite + JSON | CouchDB | ArangoDB | JSON Files | Markdown + Index |
|-----------|--------------|---------|----------|----------|------------------|
| **Setup Complexity** | 🟢 Low (1 file) | 🟡 Medium (server) | 🔴 High (Java) | 🟢 Minimal | 🟢 Minimal |
| **Query Power** | 🟢 Excellent | 🟡 Good | 🟢 Excellent | 🔴 Weak | 🔴 Weak |
| **Relationships** | 🟢 Foreign keys | 🔴 Manual | 🟢 Graph edges | 🔴 Manual | 🔴 Manual |
| **Position-per-Collection** | 🟢 JOIN table | 🟡 Nested JSON | 🟢 Edge properties | 🔴 Hard | 🔴 Hard |
| **JSON Export** | 🟢 Built-in | 🟢 Native | 🟡 Export needed | 🟢 Already JSON | 🟡 Parse MD |
| **Human-Readable** | 🔴 Binary (export OK) | 🟢 JSON on disk | 🔴 Binary | 🟢 JSON files | 🟢 Markdown |
| **UI Tools** | 🟢 Many free GUIs | 🟢 Fauxton (built-in) | 🟢 Web UI (built-in) | 🔴 Build custom | 🔴 Text editor |
| **Performance (2k pins)** | 🟢 Excellent | 🟢 Good | 🟢 Excellent | 🔴 Slow | 🔴 Slow |
| **Git-Friendly** | 🟡 Via export | 🟢 JSON files | 🟡 Via export | 🟢 Native | 🟢 Native |
| **AI/ML Ready** | 🟢 VSS extension | 🔴 Limited | 🟢 Vector support | 🔴 No | 🔴 No |
| **Learning Curve** | 🟡 SQL (familiar) | 🟡 MapReduce | 🔴 AQL + graphs | 🟢 Minimal | 🟢 Minimal |
| **Constitution I** | 🟢 JSON export | 🟢 Native JSON | 🟡 Export needed | 🟢 Native JSON | 🟢 Markdown |

## Recommendation

**Primary**: **SQLite + JSON Columns** (Option A)

**Why**:
1. Best balance of simplicity (single file) and power (SQL + JSON)
2. Handles relationships properly (foreign keys, JOINs)
3. Stores position-per-collection cleanly (relationship table)
4. JSON export built-in (satisfies Constitution Principle I)
5. Excellent tooling (DB Browser, TablePlus, many free GUIs)
6. Future-proof (add vector columns for AI/ML later)
7. Industry standard (SQLite is everywhere, won't go away)

**Alternative**: **CouchDB** if you strongly prefer JSON-native storage and don't mind running a server.

**Don't choose**:
- Markdown + Index (doesn't solve core problem: frontmatter is unwieldy)
- Pure JSON files (too slow at scale, no query power)
- ArangoDB (overkill for current needs, complex setup)

---

## Implementation Plan

### Phase 1: Database Setup (1 day)
1. Install `better-sqlite3`
2. Create schema (pins, collections, tags, relationship tables)
3. Create indexes on commonly queried JSON fields
4. Write export script (database → JSON files)

### Phase 2: Migration (2-3 days)
1. Parse existing markdown/YAML files
2. Extract structured data (pins, videos, collections, tags)
3. Import into SQLite with proper relationships
4. Verify data integrity (all relationships preserved)

### Phase 3: Dev UI (3-5 days)
1. Create Vue components for CRUD operations
2. Pin editor (title, URL, tags, support links)
3. Collection manager (create, add/remove pins, set visibility)
4. Spatial canvas (drag pins, save positions to collection_pins table)

### Phase 4: Build Integration (1 day)
1. Update VitePress build to query SQLite
2. Export JSON before build
3. Commit JSON exports to Git

### Phase 5: Verify (1 day)
1. Test all queries from specs (001, 009)
2. Verify export/import round-trips losslessly
3. Test spatial position per collection
4. Performance test with 2000+ pins

**Total Estimate**: 1-2 weeks

---

## Migration Strategy

### Converting Existing Content

**Pins** (from `docs/pins/spotify.md`, `pinterest-pins.md`):
```javascript
// Parse markdown line:
// - [Title](url) #tag1:val #tag2:val #collection:name

const parsePinLine = (line) => {
  const [, title, url] = line.match(/\[(.+?)\]\((.+?)\)/);
  const tags = line.match(/#(\w+):(\w+)/g).map(tag => {
    const [key, val] = tag.slice(1).split(':');
    return {key, val};
  });

  return {
    id: generateId(url),
    title,
    url,
    source: tags.find(t => t.key === 'source')?.val,
    data: {
      artist: tags.find(t => t.key === 'artist')?.val,
      year: tags.find(t => t.key === 'year')?.val,
      // ... other metadata
    }
  };
};

// Insert into SQLite
db.prepare(`
  INSERT INTO pins (id, title, url, source, data)
  VALUES (?, ?, ?, ?, json(?))
`).run(pin.id, pin.title, pin.url, pin.source, JSON.stringify(pin.data));
```

**Videos** (from `docs/workbook/videos/*.md`):
```javascript
// Parse YAML frontmatter
const matter = require('gray-matter');
const {data} = matter.read('docs/workbook/videos/video-001.md');

// Insert into SQLite
db.prepare(`
  INSERT INTO videos (id, title, vimeo_id, duration, public, data)
  VALUES (?, ?, ?, ?, ?, json(?))
`).run(
  data.vimeoId,
  data.title,
  data.vimeoId,
  data.duration,
  data.public,
  JSON.stringify({
    provider: data.media?.provider,
    tags: data.tags,
    date: data.date
  })
);
```

**No data loss**: All metadata preserved in JSON columns.

---

## Open Questions

1. **Dev UI vs Desktop GUI**: Build custom Vue UI or use DB Browser for SQLite?
   - **Recommendation**: Start with DB Browser (free, works immediately), build custom UI later if needed

2. **Export frequency**: Export on every save or on-demand?
   - **Recommendation**: On-demand (via `npm run export:database`), commit when ready

3. **Schema migrations**: How to handle schema changes?
   - **Recommendation**: SQLite has `ALTER TABLE` for adding columns, JSON columns are schema-flexible

4. **Vector embeddings**: When to add AI/ML features?
   - **Recommendation**: Add later via SQLite VSS extension when needed (doesn't require migration)

---

## Next Steps

1. **Review this revised ADR** and confirm SQLite + JSON approach
2. **Answer open questions** (Dev UI, export frequency)
3. **Update ADR status** to "Accepted" when decision finalized
4. **Begin Phase 1** (database setup) when ready
5. **Unblock spec planning**: Update spec 001 and 009 with SQLite architecture

---

## Status

**Current Status**: Accepted (2025-10-22)

**Decision**: SQLite + JSON columns for structured data, keep markdown for authored documents

**Rationale**: Best balance of simplicity (single file, zero server), power (SQL relationships + JSON flexibility), and portability (built-in JSON export)

**Next Steps**:
1. Create implementation spike/prototype (test SQLite + JSON with sample data)
2. Update spec 001 plan to use SQLite schema instead of JSON files
3. Update spec 009 plan to use SQLite queries
4. Begin Phase 1 implementation when ready

## Summary of Changes

**2025-10-21**: Initial ADR created, incorrectly assumed choice was "files vs database"

**2025-10-22**: Major revision based on actual content survey:
- Discovered heterogeneous content (structured data + authored documents)
- Realized markdown is serialization format for relational data
- Reframed as "storage by content type" not "files vs database"
- Added SQLite + JSON columns as primary recommendation
- User confirmed: wants UI editing, doesn't manually edit structured data
- Split architecture: SQLite for structured data, markdown for authored documents

**Key Insight**: The problem isn't "database or not" - it's admitting that structured relational data shouldn't be stored in markdown frontmatter. SQLite + JSON columns gives database power with JSON flexibility and simple setup.
