# Feature Specification: Collection Visibility Model

**Feature Branch**: `007-collection-visibility-model`
**Created**: 2025-10-21
**Updated**: 2025-10-26
**Status**: ✅ Production Ready (Phases 1-8 Complete)
**Implementation Status**:
- ✅ Phase 1: Collections table and schema
- ✅ Phase 2: Tag query evaluation engine
- ✅ Phase 3: Collection management UI
- ✅ Phase 4: Public collection display
- ✅ Phase 5: Dev/prod parity
- ✅ Phase 6: Visual query builder
- ✅ Phase 7: Spatial integration (via Spec 001)
- ✅ Phase 8: Build process and static generation
- 📋 Phase 9: Polish & documentation (optional)
**Input**: User description: "I want to clarify context for 001. the idea space explorer is intended as a visual device for both me and the site visitor. The spatialized presentation of ideas is an important one. The boundary between public and private isn't about presentation style, it's probably more about items that have been tagged/organized into themes or collections that have been made public, like pinterest board visibility. I think let's not call the spaces Studio and Gallery, since that implies Gallery items are more finished and Studio ones are less interesting. I think it's more about presenting collections of items. The idea space explorer and some other type of collection presentation should both be available whether I am working in dev mode to assemble, think, and write or whether it is a read only presentation in the built website"

---

## System Context

**Foundation Documents**:
- Database Schema: [/DATABASE-SCHEMA.md](../../DATABASE-SCHEMA.md) ⭐ **AUTHORITATIVE**
- System Architecture: [/SYSTEM-ARCHITECTURE.md](../../SYSTEM-ARCHITECTURE.md)
- Implementation Roadmap: [/IMPLEMENTATION-ROADMAP.md](../../IMPLEMENTATION-ROADMAP.md)

**Tables Used**: 
- `collections` (creates/owns) - Database table with tag-based grouping definitions
- `items` (reads from) - Content that belongs to collections via tag queries
- `collection_positions` (future) - Spatial coordinates for items within collections

**Depends On**: 
- Spec 010 (Multi-Type Creative Work) - uses items table for collection membership

**Depended On By**:
- Spec 001 (Idea-Space Explorer) - positions items within collections
- Spec 012 (Workbook View) - displays collections
- Spec 013 (Collection-Based Navigation) - navigates between collections

**Architectural Pattern**: 
- Tag-based collections (saved searches with boolean tag queries stored in database)
- Build-time privacy (filter WHERE public = 1 at build time)
- Database-first (collections are SQLite records, not config files)

**Related ADRs**: 
- ADR-006 (Storage Architecture - SQLite + JSON)
- ADR-007 (Foundation Architecture - establishes Tier 0)
- ADR-009 (Content Organization - database-first approach)

---

## Clarifications

### Session 2025-10-26 - Schema Alignment

**CORRECTED UNDERSTANDING**: Collections are database entities (SQLite `collections` table), NOT config files.

**Key Points**:
- Q: How are collections stored? → A: SQLite `collections` table with fields: id, name, slug, description, tag_query (JSON AST), data (JSON), public (boolean), sort_order, timestamps
- Q: How is visibility controlled? → A: `public` boolean field (0=private, 1=public), consistent with items table
- Q: Where are tag queries stored? → A: In `tag_query` column as JSON AST (e.g., `{"type": "tag", "value": "music"}`)
- Q: How are collections managed? → A: Direct database manipulation (SQL inserts/updates) or through application code - no config files
- Q: Can collections be tagged? → A: Yes, collections have their own `data.tags` array for meta-organization
- Q: Can collections reference other collections? → A: Yes, via `data.related_collections` array of collection IDs

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Author Creates and Organizes Collections (Priority: P1)

As the site author, I can create collections as database records with tag-based queries, organize items into thematic groupings, and control which collections are visible to the public, similar to how Pinterest boards can be private or public.

**Why this priority**: The collection-based organization model is fundamental to how content is curated and published. Without this, there's no mechanism to organize or control visibility of ideas.

**Independent Test**: Can be fully tested in dev mode by creating collection records in the database, defining tag queries, and toggling the `public` field. Delivers the core content organization capability.

**Acceptance Scenarios**:

1. **Given** I am working in dev mode, **When** I create a new collection record in the database with a tag query, **Then** the collection persists and displays items matching its tag query in the spatial explorer view
2. **Given** I have created a collection, **When** items are tagged with themes that match the collection's tag query, **Then** those items automatically appear in the collection in both explorer and alternative presentation views
3. **Given** I have multiple collections, **When** I set a collection's `public` field to 1 (like making a Pinterest board public), **Then** that collection becomes visible in the production build while collections with `public = 0` remain hidden
4. **Given** I am organizing ideas, **When** I use the spatial explorer in dev mode, **Then** I can see the same spatial presentation interface that visitors will see for public collections

---

### User Story 2 - Visitors Explore Public Collections Spatially (Priority: P2)

Site visitors can navigate and explore public collections using the spatial explorer interface, discovering ideas through their spatial arrangement and thematic organization.

**Why this priority**: The spatialized presentation is the distinctive interaction model that makes idea exploration engaging and valuable for visitors. It's the primary public-facing feature.

**Independent Test**: Can be tested by viewing published collections in the production site, navigating through the spatial interface, and confirming that only public collections (public = 1) are accessible. Delivers visitor value independently of authoring features.

**Acceptance Scenarios**:

1. **Given** a visitor arrives at the site, **When** they access the idea space explorer, **Then** they see only collections where `public = 1` with the same spatial presentation used in dev mode
2. **Given** a visitor is viewing a public collection, **When** they navigate through the spatial interface, **Then** they can explore ideas through their spatial relationships and discover thematic connections
3. **Given** multiple public collections exist, **When** a visitor explores, **Then** they can distinguish between different collections without terminology suggesting quality differences (no "Studio" vs "Gallery" language)
4. **Given** a visitor explores a public collection, **When** viewing items, **Then** the presentation maintains spatial context and doesn't shift to a different presentation style based on public/private status

---

### User Story 3 - Dual-Mode Presentation Access (Priority: P3)

Both the spatial explorer and alternative collection presentation views are available in dev mode (for authoring and thinking) and production mode (for visitor consumption), maintaining consistency across contexts.

**Why this priority**: Having the same presentation tools in both modes ensures the author can preview exactly what visitors will experience and use the same tools for personal thinking and public presentation.

**Independent Test**: Can be tested by switching between dev and production modes and confirming that both spatial explorer and alternative presentation views work identically in each context. Delivers authoring-preview consistency.

**Acceptance Scenarios**:

1. **Given** I am in dev mode, **When** I view my collections, **Then** I have access to both the spatial explorer and other collection presentation styles for all collections regardless of `public` status
2. **Given** a visitor is viewing public collections in production, **When** they explore, **Then** they have access to the same presentation options (spatial explorer and alternative views) that I use in dev mode
3. **Given** I am working with private collections in dev mode, **When** I switch presentation styles, **Then** the same content is viewable through different lenses (spatial, list, grid, etc.) without losing organizational context
4. **Given** a public collection is published, **When** visitors view it, **Then** the presentation fidelity matches what I see in dev mode preview

---

### Edge Cases

- **Public collections with cross-references**: If a public collection's items reference other items (via `data.related_work` array), those referenced items appear if they match the collection's tag query OR are explicitly public, otherwise references may point to non-existent pages in production
- **Empty tag queries**: Collections with tag query ASTs that match zero items display as empty collections in both dev and production
- **Private collection URLs**: No URLs exist for private collections - build process generates pages only for collections where `public = 1`
- **Dynamic collection membership**: When items' tags change, they automatically join/leave collections whose tag queries they match/don't match - this is reflected on next build
- **Removed items**: When items are deleted or made private (`public = 0`), production rebuild reflects changes - existing visitor bookmarks may 404
- **Collection tags and related collections**: Collections themselves can be tagged and can reference other collections, enabling meta-organization (collections of collections)
- **Spatial adaptation**: How does the spatial explorer adapt when a collection has only 1-2 items versus dozens of items? (Handled by Spec 001)

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST store collections as records in SQLite `collections` table with fields: id, name, slug, description, tag_query (JSON), data (JSON), public (boolean), sort_order, timestamps
- **FR-002**: Collections MUST have a `public` boolean field (0=private, 1=public) that controls whether they appear in production builds, consistent with items table
- **FR-003**: Collections MUST define membership via `tag_query` column containing JSON AST for boolean tag expressions (AND, OR, NOT operators)
- **FR-004**: Items MUST store tags in JSON `data.tags` array to enable tag-based collection membership evaluation
- **FR-005**: Tag query evaluation MUST support operators (AND, OR, NOT) to define complex collection rules (e.g., items with #music AND #jazz)
- **FR-006**: Build process MUST query collections table for `public = 1` records, evaluate tag queries against items, and generate static pages only for public collections
- **FR-007**: Dev mode MUST display all collections (public and private) by querying `SELECT * FROM collections`
- **FR-008**: Production mode MUST display only public collections - pages generated only where `public = 1` (private collections have no URLs)
- **FR-009**: Spatial explorer presentation MUST be available for viewing collections in both dev mode and production mode
- **FR-010**: Alternative collection presentation styles MUST be available in both dev mode and production mode alongside spatial explorer
- **FR-011**: Spatial presentation MUST NOT use terminology that implies quality or finish levels (avoid "Studio" vs "Gallery" language)
- **FR-012**: The same collection MUST be viewable through multiple presentation lenses (spatial, alternative formats) by evaluating the same tag query
- **FR-013**: Author MUST be able to preview public collections in dev mode exactly as visitors will see them in production
- **FR-014**: Collections CAN have their own tags (stored in `data.tags` JSON array) for meta-organization and searchability
- **FR-015**: Collections CAN reference other collections (stored in `data.related_collections` array) for hierarchical navigation and "see also" relationships

### Key Entities

**Storage**: Collections stored as SQLite records in `collections` table, items stored in SQLite with tags (per ADR-006)

**Collection** (Database Record):
```sql
CREATE TABLE collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,                    -- Display name
  slug TEXT UNIQUE NOT NULL,             -- URL-safe identifier
  description TEXT,                       -- Optional markdown description
  tag_query TEXT NOT NULL,               -- JSON AST for tag matching
  data TEXT,                             -- JSON: {tags, related_collections, viewport_state}
  public BOOLEAN DEFAULT 0,              -- 0=private, 1=public
  sort_order TEXT DEFAULT 'manual',      -- 'manual', 'date', 'alpha'
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

**Tag Query AST Format** (stored in `tag_query` column):
```javascript
// Simple tag match
{
  "type": "tag",
  "value": "music"
}

// AND expression
{
  "operator": "AND",
  "operands": [
    {"type": "tag", "value": "music"},
    {"type": "tag", "value": "experimental"}
  ]
}

// Complex nested query
{
  "operator": "OR",
  "operands": [
    {
      "operator": "AND",
      "operands": [
        {"type": "tag", "value": "music"},
        {"operator": "NOT", "operand": {"type": "tag", "value": "classical"}}
      ]
    },
    {"type": "tag", "value": "ambient"}
  ]
}
```

**Collection Data JSON** (stored in `data` column):
```javascript
{
  "tags": ["portfolio", "2024"],           // Tags for the collection itself
  "related_collections": [2, 5, 8],       // IDs of related collections
  "viewport_state": {                      // Canvas view state (for Spec 001)
    "x": 0,
    "y": 0,
    "scale": 1.0
  }
}
```

**Item** (from items table):
- Individual content piece with `data.tags` array
- Can appear in multiple collections if tags match multiple tag queries
- Has own `public` field - items must be public AND match tag query to appear in public collection


**Build Process Flow**:
1. VitePress data loader queries: `SELECT * FROM collections WHERE public = 1`
2. For each public collection, evaluate `tag_query` AST against all public items
3. Generate static page at `/collections/{slug}` with matched items
4. Private collections (`public = 0`) - no pages generated, no URLs exist

**Dev vs Production**:
- **Dev mode**: Data loader returns all collections (`SELECT * FROM collections`) - author sees everything
- **Production mode**: Data loader filters (`WHERE public = 1`) - visitors see only public collections

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Author can create a collection database record and define tag query in under 5 minutes per collection
- **SC-002**: Visitors can distinguish between different public collections without confusion about content quality or finish status
- **SC-003**: The spatial explorer presentation is visually and functionally identical between dev mode preview and production visitor experience
- **SC-004**: Collection membership is automatically maintained - when item tags change, collection membership updates on next build without manual intervention
- **SC-005**: Private collections remain inaccessible to visitors even when directly linked (no leakage of private content URLs or data)
- **SC-006**: Collections can be organized hierarchically using `data.related_collections` references
- **SC-007**: Collections themselves can be searched and filtered using their `data.tags` arrays

## Assumptions

- **Database-first**: Collections are SQLite records, not config files
- **Tag-based membership**: Items belong to collections by matching tag queries evaluated at build/runtime
- **Items storage**: Items stored in SQLite with tags in JSON `data.tags` array (per ADR-006)
- **Build-time filtering**: Static site generator queries `WHERE public = 1`, evaluates tag queries, generates pages for public collections only
- **Tag query evaluation**: Happens in JavaScript/application code (not SQL) for flexibility with complex boolean expressions
- The spatial explorer visualization is already defined or will be specified in Spec 001
- Items can be organized spatially through `collection_positions` table (defined in Spec 001)
- Dev mode and production mode are distinct build/deployment contexts with different visibility filtering
- Collections can contain items regardless of those items' individual completion or polish status
- Alternative presentation views beyond spatial explorer are desirable but the specific types aren't mandated here

## Dependencies

- **SQLite database** with:
  - `collections` table (this spec creates/owns)
  - `items` table with `data.tags` JSON array (from Spec 010)
  - `collection_positions` table for spatial coords (from Spec 001, future)
- **VitePress data loaders** that query collections and evaluate tag queries
- **Build process** that filters `WHERE public = 1` for production builds
- **Tag query evaluation engine** to execute boolean expressions (AND, OR, NOT operators)
- **Spatial explorer UI component** (visualization layer from Spec 001)


## Out of Scope

- Specific design or interaction patterns for the spatial explorer visualization (covered in Spec 001)
- UI for creating/editing collection records (database manipulation via SQL or future admin tools)
- Collaboration features (multiple authors, shared collections, commenting)
- Versioning or history tracking for collections
- Analytics or visitor tracking within collections
- Search or filtering capabilities within collections (separate feature)
- Social sharing or embedding of individual collections
- Granular item-level visibility control (visibility is collection-based - items must be public AND match tag query)
- Real-time collection updates (static site requires rebuild to reflect changes)

---

## Implementation Notes

### Collection Management

**Creating Collections** (current approach):
```sql
-- Direct SQL insertion
INSERT INTO collections (name, slug, description, tag_query, public, data)
VALUES (
  'Jazz Explorations',
  'jazz-explorations',
  'A collection of jazz music and performances',
  '{"operator": "AND", "operands": [{"type": "tag", "value": "music"}, {"type": "tag", "value": "jazz"}]}',
  1,
  '{"tags": ["music", "portfolio"], "related_collections": [], "viewport_state": {"x": 0, "y": 0, "scale": 1.0}}'
);
```

**Future**: Admin UI or CLI tools could wrap this for easier management, but core mechanism is database records.

### Tag Query Evaluation

Example implementation:
```javascript
function evaluateTagQuery(itemTags, queryAST) {
  if (queryAST.type === 'tag') {
    return itemTags.includes(queryAST.value);
  }
  
  if (queryAST.operator === 'AND') {
    return queryAST.operands.every(op => evaluateTagQuery(itemTags, op));
  }
  
  if (queryAST.operator === 'OR') {
    return queryAST.operands.some(op => evaluateTagQuery(itemTags, op));
  }
  
  if (queryAST.operator === 'NOT') {
    return !evaluateTagQuery(itemTags, queryAST.operand);
  }
  
  return false;
}

// Usage
const collection = db.prepare('SELECT * FROM collections WHERE slug = ?').get('jazz');
const tagQuery = JSON.parse(collection.tag_query);
const items = db.prepare('SELECT * FROM items WHERE public = 1').all();

const matchingItems = items.filter(item => {
  const itemData = JSON.parse(item.data);
  const itemTags = itemData.tags || [];
  return evaluateTagQuery(itemTags, tagQuery);
});
```

### Migration from Old Schema

If migrating from specs that referenced config files:
1. Create collections table via migration
2. Convert any YAML/JSON config to database inserts
3. Ensure `public` boolean used (not `visibility` text)
4. Update data loaders to query database instead of reading config files

---

**Last Updated**: 2025-10-26  
**Status**: Aligned with DATABASE-SCHEMA.md (authoritative source)
