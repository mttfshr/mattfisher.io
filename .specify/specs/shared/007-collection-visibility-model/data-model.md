# Data Model: Collection Visibility Model

**Feature**: 007-collection-visibility-model | **Date**: 2025-10-25

## Entity-Relationship Diagram

```
┌─────────────────┐
│   collections   │
├─────────────────┤
│ id (PK)         │
│ name            │
│ slug  (UNIQUE)  │
│ description     │
│ tag_query (JSON)│  ← Boolean expression AST
│ visibility      │  ← 'public' or 'private'
│ sort_order      │
│ viewport_state  │
│ created_at      │
│ updated_at      │
└─────────────────┘
         │
         │ (tag query evaluation)
         │
         ↓
┌─────────────────┐
│      items      │  (from spec 001)
├─────────────────┤
│ id (PK)         │
│ type            │
│ title           │
│ url             │
│ data (JSON)     │  ← Contains tags: ["#music", "#jazz"]
│ created_at      │
│ updated_at      │
└─────────────────┘
```

**Note**: No join table. Collection membership computed at query time by evaluating `tag_query` against `items.data.tags`.

## Entity Definitions

### `collections` Table

**Purpose**: Stores collection metadata and tag-based query rules. Collections are saved searches that define which items belong to them.

**Schema**:
```sql
CREATE TABLE collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  tag_query TEXT NOT NULL,  -- JSON: Boolean expression AST
  visibility TEXT NOT NULL CHECK(visibility IN ('public', 'private')) DEFAULT 'private',
  sort_order TEXT CHECK(sort_order IN ('manual', 'date', 'alpha')) DEFAULT 'manual',
  viewport_state TEXT,  -- JSON: {x: number, y: number, scale: number}
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_collections_visibility ON collections(visibility);
CREATE INDEX idx_collections_slug ON collections(slug);
```

**Fields**:
- `id`: Primary key
- `name`: Display name (e.g., "Jazz Explorations")
- `slug`: URL-safe identifier (e.g., "jazz-explorations") for `/collections/[slug]`
- `description`: Optional long-form description
- `tag_query`: JSON AST representing boolean tag expression (see Tag Query AST Format below)
- `visibility`: `'public'` (Show mode) or `'private'` (Create mode only)
- `sort_order`: How items are sorted in non-spatial views
- `viewport_state`: Pan/zoom state for spatial canvas (JSON)
- `created_at`, `updated_at`: Timestamps

**Validation**:
- `name` must not be empty
- `slug` must match `^[a-z0-9-]+$`
- `tag_query` must be valid AST (see validation function below)

**Example Row**:
```json
{
  "id": 1,
  "name": "Jazz Explorations",
  "slug": "jazz-explorations",
  "description": "Exploring jazz music and artists",
  "tag_query": {
    "operator": "AND",
    "operands": [
      {"type": "tag", "value": "#music"},
      {"type": "tag", "value": "#jazz"}
    ]
  },
  "visibility": "public",
  "sort_order": "date",
  "viewport_state": {"x": 0, "y": 0, "scale": 1.0},
  "created_at": "2025-10-25T10:00:00Z",
  "updated_at": "2025-10-25T10:00:00Z"
}
```

---

## Tag Query AST Format

Collections use boolean tag expressions stored as Abstract Syntax Trees.

**Grammar**:
```
Expression := Tag | AndExpr | OrExpr | NotExpr
Tag        := {"type": "tag", "value": "#tagname"}
AndExpr    := {"operator": "AND", "operands": [Expression, Expression, ...]}
OrExpr     := {"operator": "OR", "operands": [Expression, Expression, ...]}
NotExpr    := {"operator": "NOT", "operand": Expression}
```

**Examples**:

Simple tag:
```json
{"type": "tag", "value": "#music"}
```

AND expression:
```json
{
  "operator": "AND",
  "operands": [
    {"type": "tag", "value": "#music"},
    {"type": "tag", "value": "#jazz"}
  ]
}
```

Complex nested expression `(#music AND NOT #classical) OR (#art AND (#abstract OR #modern))`:
```json
{
  "operator": "OR",
  "operands": [
    {
      "operator": "AND",
      "operands": [
        {"type": "tag", "value": "#music"},
        {"operator": "NOT", "operand": {"type": "tag", "value": "#classical"}}
      ]
    },
    {
      "operator": "AND",
      "operands": [
        {"type": "tag", "value": "#art"},
        {
          "operator": "OR",
          "operands": [
            {"type": "tag", "value": "#abstract"},
            {"type": "tag", "value": "#modern"}
          ]
        }
      ]
    }
  ]
}
```

---

## Tag Query Evaluation

**JavaScript Function**:
```javascript
function evaluateTagQuery(itemTags, ast) {
  // Base case: tag node
  if (ast.type === 'tag') {
    return itemTags.includes(ast.value);
  }

  // AND: all operands must match
  if (ast.operator === 'AND') {
    return ast.operands.every(operand => evaluateTagQuery(itemTags, operand));
  }

  // OR: any operand must match
  if (ast.operator === 'OR') {
    return ast.operands.some(operand => evaluateTagQuery(itemTags, operand));
  }

  // NOT: operand must not match
  if (ast.operator === 'NOT') {
    return !evaluateTagQuery(itemTags, ast.operand);
  }

  throw new Error(`Invalid AST node: ${JSON.stringify(ast)}`);
}
```

**Usage**:
```javascript
const item = {
  id: 42,
  data: JSON.stringify({tags: ['#music', '#jazz', '#synthesis']})
};

const collection = {
  tag_query: JSON.stringify({
    operator: 'AND',
    operands: [
      {type: 'tag', value: '#music'},
      {type: 'tag', value: '#jazz'}
    ]
  })
};

const itemTags = JSON.parse(item.data).tags;
const query = JSON.parse(collection.tag_query);

const matches = evaluateTagQuery(itemTags, query); // true
```

---

## Common Queries

### Get all public collections (for build process)
```sql
SELECT * FROM collections WHERE visibility = 'public';
```

### Get items matching collection's tag query
```javascript
// 1. Fetch collection
const collection = db.prepare('SELECT * FROM collections WHERE id = ?').get(collectionId);

// 2. Fetch all items
const items = db.prepare('SELECT * FROM items').all();

// 3. Filter by tag query
const tagQuery = JSON.parse(collection.tag_query);
const matchingItems = items.filter(item => {
  const itemTags = JSON.parse(item.data).tags || [];
  return evaluateTagQuery(itemTags, tagQuery);
});
```

### Get collections an item belongs to
```javascript
const item = db.prepare('SELECT * FROM items WHERE id = ?').get(itemId);
const itemTags = JSON.parse(item.data).tags || [];

const allCollections = db.prepare('SELECT * FROM collections').all();
const matchingCollections = allCollections.filter(collection => {
  const tagQuery = JSON.parse(collection.tag_query);
  return evaluateTagQuery(itemTags, tagQuery);
});
```

---

## AST Validation

**Validation Function**:
```javascript
function validateTagQueryAST(ast) {
  if (typeof ast !== 'object' || ast === null) {
    return {valid: false, error: 'Query must be an object'};
  }

  // Tag node
  if (ast.type === 'tag') {
    if (!ast.value || typeof ast.value !== 'string' || !ast.value.startsWith('#')) {
      return {valid: false, error: 'Tag value must be a string starting with #'};
    }
    return {valid: true};
  }

  // AND/OR nodes
  if (ast.operator === 'AND' || ast.operator === 'OR') {
    if (!Array.isArray(ast.operands) || ast.operands.length === 0) {
      return {valid: false, error: `${ast.operator} requires non-empty operands array`};
    }
    for (const operand of ast.operands) {
      const result = validateTagQueryAST(operand);
      if (!result.valid) return result;
    }
    return {valid: true};
  }

  // NOT node
  if (ast.operator === 'NOT') {
    if (!ast.operand) {
      return {valid: false, error: 'NOT requires operand field'};
    }
    return validateTagQueryAST(ast.operand);
  }

  return {valid: false, error: `Unknown operator or type: ${JSON.stringify(ast)}`};
}
```

---

## Build-Time Processing

**VitePress Build Hook**:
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

    // Generate static pages
    for (const collection of collections) {
      const tagQuery = JSON.parse(collection.tag_query);

      // Get all items
      const allItems = db.prepare('SELECT * FROM items').all();

      // Filter by tag query
      const items = allItems.filter(item => {
        const itemTags = JSON.parse(item.data).tags || [];
        return evaluateTagQuery(itemTags, tagQuery);
      });

      // Generate page at /collections/[slug].html
      await generateCollectionPage(collection, items);
    }

    db.close();
  }
};
```

**Privacy Enforcement**:
- Private collections: No pages generated
- No URLs exist for private collections
- Visitor accessing private slug → 404

---

## Integration with Spec 001

Collections integrate with Idea-Space Explorer (spec 001):

**Spatial Positions**: Stored in `collection_positions` table (from spec 001)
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
```

**Workflow**:
1. Collection's `tag_query` determines which items belong
2. `collection_positions` stores spatial layout for those items
3. Items can belong to multiple collections with different positions

---

## Summary

- **One table added**: `collections`
- **No join table**: Membership computed via tag matching
- **Tag query AST**: Full boolean expressions with validation
- **Build-time filtering**: VitePress queries SQLite for public collections
- **Integration**: Works with spec 001's spatial canvas via `collection_positions`
