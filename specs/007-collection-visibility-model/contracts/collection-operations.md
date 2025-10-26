# Contract: Collection Operations

**Feature**: 007-collection-visibility-model | **Component**: `collectionService.js`

## Overview

Handles collection CRUD operations, tag query evaluation, and saved search workflow. Integrates with spec 001's spatial canvas.

## Operations

### 1. `createCollection({name, slug, description, tagQuery, visibility})`

**Purpose**: Create new collection from saved tag search.

**Parameters**:
- `name` (string, required): Display name
- `slug` (string, required): URL-safe identifier (validated: `^[a-z0-9-]+$`)
- `description` (string, optional): Long-form description
- `tagQuery` (object, required): Boolean expression AST
- `visibility` (string, optional): `'public'` or `'private'` (default: `'private'`)

**Returns**: `{id: number, ...collection}`

**SQL**:
```sql
INSERT INTO collections (name, slug, description, tag_query, visibility, sort_order)
VALUES (?, ?, ?, ?, ?, 'manual')
RETURNING *;
```

**Validation**:
- Slug must be unique
- Tag query must be valid AST (see `validateTagQueryAST()`)

**Error Cases**:
- Duplicate slug → `{error: "Slug must be unique"}`
- Invalid AST → `{error: "Invalid tag query", details: ...}`

---

### 2. `getItemsByTagQuery(tagQuery)`

**Purpose**: Evaluate tag query against all items.

**Parameters**:
- `tagQuery` (object, required): Boolean expression AST

**Returns**: `{items: Array<Item>}`

**Implementation**:
```javascript
function getItemsByTagQuery(tagQuery) {
  const allItems = db.prepare('SELECT * FROM items').all();

  return allItems.filter(item => {
    const itemTags = JSON.parse(item.data).tags || [];
    return evaluateTagQuery(itemTags, tagQuery);
  });
}

function evaluateTagQuery(itemTags, ast) {
  if (ast.type === 'tag') return itemTags.includes(ast.value);
  if (ast.operator === 'AND') return ast.operands.every(op => evaluateTagQuery(itemTags, op));
  if (ast.operator === 'OR') return ast.operands.some(op => evaluateTagQuery(itemTags, op));
  if (ast.operator === 'NOT') return !evaluateTagQuery(itemTags, ast.operand);
}
```

**Performance**: <50ms for 2000 items with nested queries

---

### 3. `getPublicCollections()`

**Purpose**: Get all public collections (for build process).

**Returns**: `{collections: Array<Collection>}`

**SQL**:
```sql
SELECT * FROM collections WHERE visibility = 'public' ORDER BY name ASC;
```

**Use Case**: VitePress build hook queries this to generate static pages

---

### 4. `updateCollection(id, updates)`

**Purpose**: Update collection metadata or tag query.

**Parameters**:
- `id` (integer, required): Collection ID
- `updates` (object, required): Fields to update

**Returns**: `{success: boolean, collection: object}`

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

**Side Effects**: If `tag_query` changes, collection membership changes (items matching new query)

---

### 5. `validateTagQueryAST(ast)`

**Purpose**: Validate tag query structure before saving.

**Parameters**:
- `ast` (object, required): Tag query AST

**Returns**: `{valid: boolean, error?: string}`

**Implementation**: See data-model.md for full validation logic

**Validation Rules**:
- Tag nodes must have `value` starting with `#`
- AND/OR must have non-empty `operands` array
- NOT must have `operand` field
- Recursive validation of nested expressions

---

## Visual Query Builder UI

**Component**: `TagQueryBuilder.vue`

**Props**:
- `modelValue` (object): Current tag query AST
- `availableTags` (array): List of existing tags for autocomplete

**Emits**:
- `update:modelValue` (object): Updated tag query AST

**Features**:
- Tag autocomplete dropdown
- Operator buttons (AND/OR/NOT)
- Group nesting with visual indentation
- Live preview: "X items match"
- Human-readable query summary

**Example Usage**:
```vue
<TagQueryBuilder
  v-model="collection.tagQuery"
  :available-tags="allTags"
  @update:model-value="updatePreview"
/>
```

---

## Build-Time Integration

**VitePress Hook**:
```javascript
// docs/.vitepress/config.js
export default {
  async buildEnd() {
    const db = new Database('./data/ideas.db', { readonly: true });
    const collections = db.prepare(`
      SELECT * FROM collections WHERE visibility = 'public'
    `).all();

    for (const collection of collections) {
      const items = getItemsByTagQuery(JSON.parse(collection.tag_query));
      await generateCollectionPage(collection, items);
    }

    db.close();
  }
};
```

---

## Error Handling

**Invalid Tag Query**:
- Validation fails → return error before INSERT
- UI shows error message with field path

**Build Failures**:
- Invalid AST in database → skip collection, log warning
- Empty collection (0 items) → generate empty page with message

---

## Testing

**Unit Tests**:
- `evaluateTagQuery()` with nested AND/OR/NOT expressions
- `validateTagQueryAST()` with valid and invalid structures
- Edge cases: empty tags array, malformed AST

**Integration Tests**:
- Create collection → verify items match tag query
- Update tag query → verify membership recalculates
- Build process → verify only public collections generate pages

**E2E Tests**:
- Visual query builder: construct query, verify AST
- Saved search workflow: search → save → verify collection created
- Public/private toggle: verify Show mode filtering
