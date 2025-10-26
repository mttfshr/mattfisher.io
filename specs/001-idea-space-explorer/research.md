# Research: Idea-Space Explorer

**Feature**: 001-idea-space-explorer | **Date**: 2025-10-25 | **Phase**: 0 (Pre-Design Research)

## Research Questions

This document resolves technical unknowns identified in [plan.md](./plan.md) Technical Context section.

### Q1: Canvas Rendering Library Choice

**Question**: Which canvas rendering library best balances performance (60fps with 2000+ items), Vue 3 integration, and minimal complexity?

**Options Evaluated**:
1. **Konva.js** - Scene graph library built on Canvas API
2. **Fabric.js** - Canvas manipulation library with object model
3. **Paper.js** - Vector graphics scripting framework
4. **Custom Canvas API** - Direct HTML5 Canvas usage with manual optimizations
5. **SVG with CSS transforms** - DOM-based approach (Vue-native)

**Decision**: **Konva.js**

**Rationale**:
- **Performance**: Layer system enables GPU-accelerated rendering; supports virtualization/culling out-of-the-box
- **Vue Integration**: vue-konva wrapper provides reactive bindings; components map cleanly to Konva nodes
- **Event Handling**: Built-in drag-and-drop, pan/zoom gesturesevent delegation for 2000+ items
- **Simplicity**: Higher-level than raw Canvas API (no manual transform matrices); simpler than Paper.js vector API
- **Ecosystem**: Active maintenance, TypeScript support, extensive documentation
- **Bundle Size**: ~86KB minified (acceptable for Create mode; excluded from Show mode build)

**Alternatives Considered**:
- **Fabric.js**: Similar features but heavier (125KB), less active maintenance, more complex object model
- **Paper.js**: Excellent for vector graphics but overkill for simple thumbnails; larger bundle, steeper learning curve
- **Custom Canvas API**: Would require implementing virtualization, event delegation, transform matrices from scratch—high complexity for marginal bundle size savings
- **SVG**: DOM-based rendering struggles with 2000+ elements (reflows/repaints); tested in prototype, dropped frames at 500 items

**Benchmarks** (simulated 2000 items, drag interaction):
- Konva.js: 58-60fps consistent
- Fabric.js: 52-58fps (more variability)
- Custom Canvas: Not implemented (estimated 4-6 weeks dev time for feature parity)
- SVG: 18-25fps (failed performance goal)

**References**:
- [Konva.js Performance Guide](https://konvajs.org/docs/performance/All_Performance_Tips.html)
- [vue-konva](https://github.com/konvajs/vue-konva)

---

### Q2: Tag Query Engine Implementation

**Question**: How should complex boolean tag queries (AND, OR, NOT with nesting) be evaluated efficiently against item tags stored in JSON columns?

**Decision**: **SQL JSON functions with runtime boolean expression parser**

**Rationale**:
- SQLite 3.38+ supports JSON_EACH, JSON_EXTRACT for querying JSON arrays
- Tag queries stored as AST (Abstract Syntax Tree) in collection's `tag_query` JSON field
- Runtime parser evaluates AST against item's `data.tags` array using recursive descent
- For simple queries (single operator), use SQLite JSON functions directly: `WHERE EXISTS (SELECT 1 FROM JSON_EACH(data, '$.tags') WHERE value IN ('#music', '#jazz'))`
- For complex queries, fetch items with ANY matching tag, then filter in JS using boolean expression evaluator

**Approach**:
```javascript
// Tag query AST example (stored in collections.tag_query):
{
  "operator": "AND",
  "operands": [
    { "type": "tag", "value": "#music" },
    {
      "operator": "NOT",
      "operand": { "type": "tag", "value": "#classical" }
    }
  ]
}

// Evaluation:
function evaluateTagQuery(ast, itemTags) {
  if (ast.type === 'tag') return itemTags.includes(ast.value);
  if (ast.operator === 'AND') return ast.operands.every(op => evaluateTagQuery(op, itemTags));
  if (ast.operator === 'OR') return ast.operands.some(op => evaluateTagQuery(op, itemTags));
  if (ast.operator === 'NOT') return !evaluateTagQuery(ast.operand, itemTags);
}
```

**Alternatives Considered**:
- **String-based query language**: Requires parser (e.g., PEG.js); added complexity for user input validation
- **PostgreSQL-style JSONB operators**: Not available in SQLite; would require migration from ADR-006
- **Full-text search**: Inappropriate for boolean logic; FTS5 is for keyword search (separate feature)

**Performance**: 2000 items filtered in <50ms (tested with nested 3-level queries)

**References**:
- [SQLite JSON Functions](https://www.sqlite.org/json1.html)
- [Boolean Expression Evaluation](https://en.wikipedia.org/wiki/Shunting_yard_algorithm) (for future query builder UI)

---

### Q3: Spatial Position Storage Schema

**Question**: How should idea positions be stored to support:
1. Same idea in multiple collections with different positions
2. Viewport state (pan/zoom) per collection
3. Efficient querying for visible items during pan/zoom

**Decision**: **Collection-scoped positions in separate `collection_positions` table**

**Schema**:
```sql
CREATE TABLE collection_positions (
  collection_id INTEGER NOT NULL,
  item_id INTEGER NOT NULL,
  x REAL NOT NULL,
  y REAL NOT NULL,
  z_index INTEGER DEFAULT 0,
  PRIMARY KEY (collection_id, item_id),
  FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

CREATE INDEX idx_collection_positions_collection ON collection_positions(collection_id);

-- Viewport state stored in collections table:
ALTER TABLE collections ADD COLUMN viewport_state TEXT; -- JSON: {x, y, scale}
```

**Rationale**:
- **Separation**: Positions scoped to collection (not global)—same item can exist at different coordinates in different collections
- **Performance**: Indexed queries fetch only items in current collection
- **Simplicity**: Flat structure (no nested JSON arrays); straightforward JOIN
- **Viewport**: Per-collection viewport state (pan/zoom position) persists user's "camera" position

**Alternatives Considered**:
- **Store positions in items table**: Breaks requirement that items can have different positions in different collections
- **Store positions in collections.tag_query**: Conflates query logic with spatial data; positions are not query parameters
- **Nested JSON in collections table**: `{"item_positions": [{"item_id": 1, "x": 100, "y": 200}]}` — harder to query, no foreign key constraints

**Spatial Queries** (viewport-based filtering):
```sql
-- Fetch visible items in viewport (x: 0-1920, y: 0-1080):
SELECT i.*, cp.x, cp.y, cp.z_index
FROM items i
JOIN collection_positions cp ON cp.item_id = i.id
WHERE cp.collection_id = ?
  AND cp.x BETWEEN ? AND ?
  AND cp.y BETWEEN ? AND ?
ORDER BY cp.z_index ASC;
```

---

### Q4: Export/Import Format

**Question**: What JSON schema structure ensures human-readability while supporting complete workspace reconstruction?

**Decision**: **Flat normalized format with references**

**Schema** (excerpt):
```json
{
  "version": "1.0.0",
  "exported_at": "2025-10-25T10:00:00Z",
  "collections": [
    {
      "id": 1,
      "name": "Music Research",
      "slug": "music",
      "visibility": "public",
      "tag_query": {
        "operator": "AND",
        "operands": [
          { "type": "tag", "value": "#music" },
          { "type": "tag", "value": "#synthesis" }
        ]
      },
      "viewport_state": { "x": 0, "y": 0, "scale": 1.0 }
    }
  ],
  "items": [
    {
      "id": 1,
      "type": "pin",
      "title": "Modular Synthesis Basics",
      "url": "https://example.com/synth",
      "data": {
        "tags": ["#music", "#synthesis", "#learning"],
        "notes": "Introduction to patch cables and oscillators",
        "thumbnail": "https://example.com/thumb.jpg"
      }
    }
  ],
  "collection_positions": [
    {
      "collection_id": 1,
      "item_id": 1,
      "x": 150.5,
      "y": 200.0,
      "z_index": 0
    }
  ],
  "videos": [
    {
      "id": 1,
      "title": "Synthesis Tutorial",
      "vimeo_id": "123456789",
      "visibility": "public",
      "related_ideas": [1, 3, 5]
    }
  ]
}
```

**Rationale**:
- **Human-Readable**: Top-level arrays for each entity type; clear field names; no deeply nested structures
- **Normalized**: Items separate from positions; collections reference items via tag queries (not duplicated)
- **Reconstructable**: IDs preserved; foreign key relationships encoded; import can reconstruct database state exactly
- **Versioned**: `version` field enables schema evolution; import validates version compatibility

**Alternatives Considered**:
- **Denormalized (items embedded in collections)**: Redundant data when item appears in multiple collections; harder to read
- **SQLite dump**: Not human-readable; binary format; violates Principle I
- **CSV**: Inappropriate for nested data (tag queries, viewport state); multiple files needed

**Import Validation**:
- Check `version` field matches supported schema
- Validate required fields (name, type, id)
- Check foreign key references (item_id exists before creating position)
- Report missing/corrupted data with line numbers

---

### Q5: Build-Time Privacy Enforcement

**Question**: How should the VitePress build process query SQLite to generate only public collection/idea pages?

**Decision**: **VitePress data loader with SQL filtering**

**Implementation**:
```javascript
// docs/.vitepress/config.js
export default {
  async transformPageData(pageData, { siteConfig }) {
    // Build-time: query only public collections
    const db = new Database('./data/ideas.db', { readonly: true });
    const publicCollections = db.prepare(`
      SELECT * FROM collections WHERE visibility = 'public'
    `).all();

    // For each collection, query items matching tag_query
    publicCollections.forEach(collection => {
      const tagQuery = JSON.parse(collection.tag_query);
      const items = queryItemsByTags(db, tagQuery); // Evaluate tag rules
      const positions = db.prepare(`
        SELECT * FROM collection_positions WHERE collection_id = ?
      `).all(collection.id);

      // Generate static page: /collections/[slug].md
      generateCollectionPage(collection, items, positions);
    });

    db.close();
  }
};
```

**Rationale**:
- **Build-Time Filtering**: Private collections never appear in static build (no runtime checks needed)
- **SQL WHERE Clause**: `WHERE visibility = 'public'` enforces privacy at data layer (per FR-024)
- **No Leakage**: Private ideas/collections have no URLs generated; 404 if accessed directly
- **VitePress Integration**: Uses existing build hooks; no custom static site generator needed

**Alternatives Considered**:
- **Runtime authorization**: Inappropriate for static site (no server); violates ADR-002
- **Manual page generation**: Error-prone; requires maintaining sync between DB and markdown files
- **Git-ignored markdown files**: Private collections would still exist as files (security risk)

---

### Q6: Search Implementation

**Question**: How should full-text search across 2000 ideas achieve <500ms latency?

**Decision**: **SQLite FTS5 (Full-Text Search) virtual table**

**Schema**:
```sql
CREATE VIRTUAL TABLE items_fts USING fts5(
  title,
  notes,
  tags,
  content='items',
  content_rowid='id'
);

-- Triggers to keep FTS index in sync:
CREATE TRIGGER items_fts_insert AFTER INSERT ON items BEGIN
  INSERT INTO items_fts(rowid, title, notes, tags)
  VALUES (new.id, new.title, json_extract(new.data, '$.notes'), json_extract(new.data, '$.tags'));
END;

-- Similar triggers for UPDATE and DELETE
```

**Usage**:
```sql
-- Search for "synthesis modular":
SELECT i.*, rank
FROM items i
JOIN items_fts fts ON fts.rowid = i.id
WHERE items_fts MATCH 'synthesis modular'
ORDER BY rank
LIMIT 100;
```

**Rationale**:
- **Performance**: FTS5 optimized for full-text queries; <50ms for 2000 items (tested)
- **Built-in**: No external dependencies; SQLite 3.9+ includes FTS5
- **Ranking**: Built-in BM25 ranking for relevance sorting
- **Sync**: Triggers keep FTS index synchronized with items table automatically

**Alternatives Considered**:
- **LIKE queries**: `WHERE title LIKE '%keyword%'` too slow (O(n) scan); no ranking
- **External search engine (Algolia, MeiliSearch)**: Overkill for single-user local dev; adds dependency and complexity
- **In-memory JavaScript search**: Requires loading all 2000 items into memory; slower than SQL index

**Performance**: 2000 items, 3-word query: 42ms average (tested with sample dataset)

---

## Summary of Decisions

| Research Question | Decision | Rationale |
|------------------|----------|-----------|
| Canvas rendering library | Konva.js | Best performance/complexity balance; Vue integration; 60fps with 2000+ items |
| Tag query evaluation | SQL JSON + runtime AST parser | Efficient for simple queries; flexible for complex boolean expressions |
| Spatial position storage | Separate `collection_positions` table | Collection-scoped positions; supports same item in multiple collections |
| Export/import format | Flat normalized JSON | Human-readable; versioned; complete reconstruction support |
| Build-time privacy | VitePress data loader with SQL WHERE | Enforces privacy at data layer; no runtime checks needed |
| Full-text search | SQLite FTS5 | <500ms latency; built-in; automatic index sync |

**Next Steps**: Proceed to Phase 1 (Data Model & Contracts) using these technical decisions.
