# Contract: Collection Management

**Feature**: 001-idea-space-explorer | **Type**: Service API
**Component**: `collectionService.js`

## Overview

Handles collection CRUD operations and tag-based filtering. Supports FR-012 through FR-020 (collection management requirements).

## Operations

### 1. `createCollection({name, slug, description, tagQuery, visibility})`

**Purpose**: Create a new collection with tag-based membership rules.

**Parameters**:
- `name` (string, required): Display name (e.g., "Music Research")
- `slug` (string, required): URL-safe identifier (e.g., "music-research")
- `description` (string, optional): Long-form description
- `tagQuery` (object, required): Tag query AST (see data-model.md)
- `visibility` (string, optional): `'public'` or `'private'` (default: `'private'`)

**Returns**: `{id: number, ...collection}`

**Behavior**:
1. Validate `slug` format (`^[a-z0-9-]+$`)
2. Check `slug` uniqueness
3. Validate `tagQuery` is valid AST
4. INSERT into `collections` table
5. Return created collection

**SQL**:
```sql
INSERT INTO collections (name, slug, description, tag_query, visibility, sort_order, viewport_state)
VALUES (?, ?, ?, ?, ?, 'manual', NULL)
RETURNING *;
```

**Validation Rules**:
- `name` must not be empty
- `slug` must match `^[a-z0-9-]+$`, must be unique
- `tagQuery` must conform to AST schema (see `validateTagQueryAST()` below)

**Error Cases**:
- Slug already exists → `{error: "Slug must be unique", code: "DUPLICATE_SLUG"}`
- Invalid slug format → `{error: "Slug must be lowercase alphanumeric with hyphens", code: "INVALID_SLUG"}`
- Invalid tag query → `{error: "Invalid tag query structure", code: "INVALID_TAG_QUERY"}`

---

### 2. `updateCollection(id, updates)`

**Purpose**: Update collection metadata or tag rules.

**Parameters**:
- `id` (integer, required): Collection ID
- `updates` (object, required): Fields to update (`name`, `description`, `tagQuery`, `visibility`, etc.)

**Returns**: `{success: boolean, collection: object}`

**Behavior**:
1. Validate collection exists
2. Validate updated fields (slug format, tag query AST)
3. UPDATE collection
4. If `tagQuery` changed, trigger membership recalculation (see `recalculateMembership()`)

**SQL**:
```sql
UPDATE collections
SET name = COALESCE(?, name),
    description = COALESCE(?, description),
    tag_query = COALESCE(?, tag_query),
    visibility = COALESCE(?, visibility),
    updated_at = datetime('now')
WHERE id = ?
RETURNING *;
```

**Side Effects**:
- If `tagQuery` changes, `recalculateMembership()` adds/removes items from collection

---

### 3. `deleteCollection(id)`

**Purpose**: Delete collection and all its positions (CASCADE).

**Parameters**:
- `id` (integer, required): Collection ID

**Returns**: `{success: boolean, deletedPositions: number}`

**Behavior**:
1. Validate collection exists
2. DELETE collection (CASCADE deletes `collection_positions`)
3. Return count of deleted positions

**SQL**:
```sql
DELETE FROM collections WHERE id = ? RETURNING id;
```

**Confirmation**: UI should show confirmation dialog: "Delete collection '{name}'? This will remove all spatial positions but NOT delete items."

---

### 4. `getCollectionsByVisibility(visibility?)`

**Purpose**: Fetch collections, optionally filtered by visibility.

**Parameters**:
- `visibility` (string, optional): `'public'` or `'private'` (omit for all)

**Returns**: `{collections: Array<Collection>}`

**Behavior**:
1. SELECT from `collections` with optional WHERE clause
2. Order by `updated_at DESC` (most recently modified first)

**SQL** (all collections):
```sql
SELECT * FROM collections ORDER BY updated_at DESC;
```

**SQL** (public only, for build-time filtering):
```sql
SELECT * FROM collections WHERE visibility = 'public' ORDER BY name ASC;
```

---

### 5. `getItemsByTagQuery(tagQuery)`

**Purpose**: Evaluate tag query AST against all items and return matches.

**Parameters**:
- `tagQuery` (object, required): Tag query AST

**Returns**: `{items: Array<Item>}`

**Behavior**:
1. Fetch all items from DB (or items with ANY tag from query for optimization)
2. For each item, parse `data.tags` JSON array
3. Evaluate `matchesTagQuery(tags, tagQuery)` (see data-model.md)
4. Return filtered items

**JavaScript**:
```javascript
function getItemsByTagQuery(tagQuery) {
  // Optimization: extract all unique tags from query AST
  const requiredTags = extractTagsFromAST(tagQuery);

  // SQL: fetch items with ANY of these tags (pre-filter)
  const items = db.prepare(`
    SELECT i.*
    FROM items i, json_each(i.data, '$.tags') tags
    WHERE tags.value IN (${requiredTags.map(() => '?').join(',')})
  `).all(...requiredTags);

  // JS: evaluate full boolean expression
  return items.filter(item => {
    const tags = JSON.parse(item.data).tags;
    return matchesTagQuery(tags, tagQuery);
  });
}
```

**Performance**: 2000 items filtered in <50ms (tested in research phase)

---

### 6. `recalculateMembership(collectionId)`

**Purpose**: Recompute which items belong to collection based on current tag query.

**Parameters**:
- `collectionId` (integer, required): Collection to recalculate

**Returns**: `{added: number, removed: number}`

**Behavior**:
1. Fetch collection's `tagQuery`
2. Get current items in collection (from `collection_positions`)
3. Get items matching tag query (from `getItemsByTagQuery()`)
4. Compute diff: items to add, items to remove
5. Add new items with auto-layout positions (grid)
6. Remove items no longer matching (DELETE positions)

**SQL** (remove items):
```sql
DELETE FROM collection_positions
WHERE collection_id = ? AND item_id NOT IN (?, ?, ...);
```

**SQL** (add items):
```sql
INSERT INTO collection_positions (collection_id, item_id, x, y, z_index)
VALUES (?, ?, ?, ?, 0), ...
ON CONFLICT DO NOTHING;  -- Skip if already positioned
```

**Auto-layout**: New items positioned using grid layout (see canvas-operations.md `autoLayoutItems()`)

---

### 7. `validateTagQueryAST(ast)`

**Purpose**: Validate tag query AST structure before saving to database.

**Parameters**:
- `ast` (object, required): Tag query AST to validate

**Returns**: `{valid: boolean, error?: string}`

**Validation Rules**:
1. Must be object (not string, array, null)
2. If `type: 'tag'`, must have `value` field starting with `#`
3. If `operator: 'AND'` or `operator: 'OR'`, must have `operands` array (length >= 1)
4. If `operator: 'NOT'`, must have `operand` field (single Expression)
5. Recursively validate nested expressions

**JavaScript**:
```javascript
function validateTagQueryAST(ast) {
  if (typeof ast !== 'object' || ast === null) {
    return {valid: false, error: "Query must be an object"};
  }

  if (ast.type === 'tag') {
    if (!ast.value || !ast.value.startsWith('#')) {
      return {valid: false, error: "Tag value must start with #"};
    }
    return {valid: true};
  }

  if (ast.operator === 'AND' || ast.operator === 'OR') {
    if (!Array.isArray(ast.operands) || ast.operands.length === 0) {
      return {valid: false, error: `${ast.operator} requires non-empty operands array`};
    }
    for (const op of ast.operands) {
      const result = validateTagQueryAST(op);
      if (!result.valid) return result;
    }
    return {valid: true};
  }

  if (ast.operator === 'NOT') {
    if (!ast.operand) {
      return {valid: false, error: "NOT requires operand field"};
    }
    return validateTagQueryAST(ast.operand);
  }

  return {valid: false, error: `Unknown operator or type: ${JSON.stringify(ast)}`};
}
```

---

## Visual Query Builder UI

**Purpose**: Allow users to construct tag queries visually instead of editing JSON.

**Components**:
- **Tag Input**: Autocomplete from existing tags in DB
- **Operator Buttons**: AND, OR, NOT
- **Group Nesting**: Parentheses UI for nested expressions
- **Preview**: Show matching item count in real-time

**Example UI Flow**:
1. User clicks "+ Add Rule"
2. Selects tag from dropdown: `#music`
3. Clicks "AND" to add another condition
4. Selects tag: `#jazz`
5. UI shows: `#music AND #jazz` (human-readable)
6. Behind the scenes, builds AST:
   ```json
   {
     "operator": "AND",
     "operands": [
       {"type": "tag", "value": "#music"},
       {"type": "tag", "value": "#jazz"}
     ]
   }
   ```
7. Preview shows "12 items match" in real-time

---

## Testing Strategy

**Unit Tests** (Vitest):
- `validateTagQueryAST()` with valid and invalid ASTs
- `matchesTagQuery()` with nested AND/OR/NOT expressions
- `recalculateMembership()` diff calculation

**Integration Tests** (Playwright):
- Create collection with tag rules, verify items auto-populate
- Update tag query, verify membership recalculates correctly
- Delete collection, verify positions CASCADE delete

**E2E Tests**:
- Visual query builder: construct nested query, verify AST generated correctly
- Tag query preview: verify item count updates in real-time as query changes
