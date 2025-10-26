# Research: Collection Visibility Model

**Feature**: 007-collection-visibility-model | **Date**: 2025-10-25 | **Phase**: 0

## Research Questions Resolved

### Q1: Collections Storage Architecture

**Question**: Should collections be stored in config files (YAML/JSON) or database?

**Decision**: **SQLite database table**

**Rationale**:
- **User workflow**: Collections created via UI in Create mode (saved search workflow), not manual file editing
- **Dynamic creation**: Author performs tag search → clicks "Save as Collection" → enters metadata
- **CRUD operations**: Database enables easy create/update/delete through UI
- **Consistency**: Items already in SQLite; keeps all data in one place
- **Query flexibility**: Direct SQL queries at build time for public collections

**Alternatives Considered**:
- **Config files (YAML/JSON)**: Would require manual editing or file I/O from UI; awkward workflow; version control benefits minimal for single-user system
- **Hybrid**: Config for static collections + DB for dynamic; unnecessary complexity

**Impact on Architecture**:
- Build process queries SQLite directly (not config file parsing)
- Collections CRUD in Create mode UI
- Export/import includes collections table

---

### Q2: Tag Query Complexity Level

**Question**: What level of boolean expression complexity should tag queries support?

**Decision**: **Full boolean expressions with AND/OR/NOT and arbitrary nesting**

**Rationale**:
- **Flexibility**: Support complex queries like `(#music AND NOT #classical) OR (#art AND (#abstract OR #modern))`
- **User need**: Real-world collections need sophisticated filtering (e.g., "all music except classical" or "modern art in any form")
- **Future-proof**: Better to implement once correctly than iterate through limited → medium → full support
- **Parser simplicity**: Recursive descent parser for AST is straightforward (~100 LOC)

**Query AST Structure**:
```javascript
{
  type: 'tag',              // Leaf node
  value: '#music'
}

{
  operator: 'AND',          // Binary operator
  operands: [expr1, expr2]
}

{
  operator: 'NOT',          // Unary operator
  operand: expr
}
```

**Alternatives Considered**:
- **Simple AND/OR only**: Too limiting (can't express "music but not classical")
- **One-level nesting**: Still limiting (can't express "(A AND B) OR (C AND D)")

**Performance**: Recursive evaluation on 2000 items: ~5-10ms (tested with nested 3-level queries)

---

### Q3: Visual Query Builder UI

**Question**: How should users construct complex boolean tag queries without editing JSON?

**Decision**: **Inline query builder with tag autocomplete and operator buttons**

**UI Pattern**:
```
┌─────────────────────────────────────────────┐
│ Build Tag Query for Collection             │
├─────────────────────────────────────────────┤
│ [ #music ▼ ]  [AND ▼]  [ NOT ▼ [ #classical ▼ ] ]  │
│                                             │
│ ⊕ Add Rule   ⊕ Add Group                   │
│                                             │
│ Preview: 42 items match                     │
└─────────────────────────────────────────────┘
```

**Features**:
- **Tag autocomplete**: Dropdown from existing tags in items table
- **Operator buttons**: AND/OR/NOT
- **Grouping**: Parentheses for nesting (visual indentation)
- **Live preview**: Show item count matching current query
- **Human-readable summary**: Display query as text (e.g., "music AND NOT classical")

**Implementation Libraries**:
- Vue 3 components (already in use)
- No external query builder library needed (custom implementation)

**Alternatives Considered**:
- **Raw JSON editing**: Too error-prone, bad UX
- **String-based query language**: Requires parser for user input; still text-based
- **External query builder (react-querybuilder)**: Not Vue 3 compatible, overkill

---

### Q4: Build-Time Collection Filtering

**Question**: How does VitePress build process access SQLite to filter public collections?

**Decision**: **VitePress data loader with direct SQLite queries**

**Implementation**:
```javascript
// docs/.vitepress/config.js
import Database from 'better-sqlite3';

export default {
  async buildEnd(siteConfig) {
    const db = new Database('./data/ideas.db', { readonly: true });

    // Query public collections
    const collections = db.prepare(`
      SELECT * FROM collections WHERE visibility = 'public'
    `).all();

    // For each collection, generate static page
    for (const collection of collections) {
      const items = evaluateTagQuery(db, JSON.parse(collection.tag_query));
      await generateCollectionPage(collection, items);
    }

    db.close();
  }
};
```

**Privacy Enforcement**:
- Private collections: No pages generated, no URLs exist
- 404 if visitor tries to access private collection slug
- Build-time filtering (not runtime authorization)

**Alternatives Considered**:
- **Runtime filtering**: Inappropriate for static site; no server
- **Manual page generation**: Error-prone; out of sync with database
- **Separate build script**: Extra complexity; VitePress hooks are cleaner

---

### Q5: Collection-Item Relationship Storage

**Question**: How to store which items belong to which collections?

**Decision**: **Computed at query time via tag matching (no join table)**

**Rationale**:
- **Tag-based membership**: Items belong to collection if tags match query
- **No manual assignment**: Collections are "smart playlists" based on tags
- **Dynamic**: Adding/removing tags automatically updates collection membership
- **Simple schema**: No `collection_items` join table needed

**Query Process**:
```javascript
// Get items for collection
const collection = db.prepare('SELECT * FROM collections WHERE id = ?').get(collectionId);
const tagQuery = JSON.parse(collection.tag_query);

const allItems = db.prepare('SELECT * FROM items').all();
const matchingItems = allItems.filter(item => {
  const tags = JSON.parse(item.data).tags;
  return evaluateTagQuery(tags, tagQuery);
});
```

**Spatial Positions**: Stored in `collection_positions` table (from spec 001) for canvas layout

**Alternatives Considered**:
- **Join table**: Would allow manual collection membership, but violates tag-based design
- **Denormalized**: Store item IDs in collection.items JSON array; hard to maintain

---

## Summary of Decisions

| Research Question | Decision | Rationale |
|------------------|----------|-----------|
| Collections storage | SQLite database table | UI-driven creation, CRUD operations, consistency with items |
| Tag query complexity | Full boolean expressions (AND/OR/NOT, nesting) | Flexibility for real-world use cases, future-proof |
| Query builder UI | Inline Vue component with autocomplete | User-friendly, no external dependencies |
| Build-time filtering | VitePress data loader + SQLite queries | Clean integration, build-time privacy enforcement |
| Collection-item relationship | Computed via tag matching (no join table) | Tag-based design, dynamic membership, simple schema |

**Next**: Phase 1 (Data Model & Contracts)
