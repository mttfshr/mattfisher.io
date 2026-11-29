# Contract: Export/Import

**Feature**: 001-idea-space-explorer | **Type**: Service API
**Component**: `exportService.js`

## Overview

Handles workspace export to JSON and import for data portability. Supports FR-036 through FR-040 (export/import requirements) and Constitution Principle I (Portability First).

## Export Operations

### 1. `exportWorkspace()`

**Purpose**: Export complete workspace to human-readable JSON file.

**Parameters**: None (exports all data)

**Returns**: `{json: string, filename: string, size: number}`

**Behavior**:
1. Query all tables: `collections`, `items`, `collection_positions`, `videos`
2. Assemble JSON with schema version and metadata
3. Generate filename: `mattfisher-export-YYYY-MM-DD.json`
4. Trigger browser download

**JSON Schema**:
```json
{
  "version": "1.0.0",
  "exported_at": "2025-10-25T10:30:00Z",
  "collections": [...],
  "items": [...],
  "collection_positions": [...],
  "videos": [...]
}
```

**SQL Queries**:
```sql
-- Collections
SELECT * FROM collections ORDER BY id ASC;

-- Items
SELECT * FROM items ORDER BY id ASC;

-- Positions
SELECT * FROM collection_positions ORDER BY collection_id, item_id ASC;

-- Videos
SELECT * FROM videos ORDER BY id ASC;
```

**File Size Estimate**: ~2MB for 2000 items (JSON is text)

**Performance Target**: <10 seconds for 2000 items (per SC-003)

---

### 2. `exportCollection(collectionId)`

**Purpose**: Export single collection with its items and positions (partial export).

**Parameters**:
- `collectionId` (integer, required): Collection to export

**Returns**: `{json: string, filename: string}`

**Behavior**:
1. Fetch collection metadata
2. Fetch items in collection (via tag query)
3. Fetch positions for those items
4. Assemble JSON (same schema, subset of data)

**Use Case**: Share a single collection with collaborator, backup specific collection

---

## Import Operations

### 3. `importWorkspace(jsonString, mode = 'merge')`

**Purpose**: Import previously exported workspace data.

**Parameters**:
- `jsonString` (string, required): JSON export content
- `mode` (string, optional): `'merge'` (add to existing) or `'replace'` (clear first)

**Returns**: `{success: boolean, imported: {collections, items, positions, videos}, errors: Array}`

**Behavior**:

**Phase 1: Validation**
1. Parse JSON (catch syntax errors)
2. Validate schema version (check `version` field)
3. Validate required fields for each entity type
4. Check foreign key consistency (positions reference valid items/collections)

**Phase 2: Import**
1. If `mode = 'replace'`, prompt confirmation and DELETE all tables
2. Begin SQLite transaction
3. Import entities in dependency order:
   - Items (no dependencies)
   - Collections (no dependencies)
   - Collection positions (depends on items + collections)
   - Videos (soft dependency on items via JSON)
4. Commit transaction
5. Rebuild FTS index

**Validation Rules**:
```javascript
function validateImportData(data) {
  const errors = [];

  // Check version
  if (!data.version || !isCompatibleVersion(data.version)) {
    errors.push({field: 'version', message: `Unsupported version: ${data.version}`});
  }

  // Validate collections
  data.collections.forEach((c, idx) => {
    if (!c.name) errors.push({field: `collections[${idx}].name`, message: 'Required'});
    if (!c.tag_query) errors.push({field: `collections[${idx}].tag_query`, message: 'Required'});
    const validation = validateTagQueryAST(c.tag_query);
    if (!validation.valid) {
      errors.push({field: `collections[${idx}].tag_query`, message: validation.error});
    }
  });

  // Validate items
  data.items.forEach((item, idx) => {
    if (!item.title) errors.push({field: `items[${idx}].title`, message: 'Required'});
    if (!item.type) errors.push({field: `items[${idx}].type`, message: 'Required'});
  });

  // Validate foreign keys in positions
  const itemIds = new Set(data.items.map(i => i.id));
  const collectionIds = new Set(data.collections.map(c => c.id));

  data.collection_positions.forEach((pos, idx) => {
    if (!itemIds.has(pos.item_id)) {
      errors.push({field: `collection_positions[${idx}].item_id`, message: `Item ${pos.item_id} not found`});
    }
    if (!collectionIds.has(pos.collection_id)) {
      errors.push({field: `collection_positions[${idx}].collection_id`, message: `Collection ${pos.collection_id} not found`});
    }
  });

  return errors;
}
```

**Error Handling**:
- Validation errors: Show list of errors with field paths, don't import
- SQL constraint violations: Rollback transaction, show error
- Partial success not allowed (all-or-nothing via transaction)

**Version Compatibility**:
```javascript
function isCompatibleVersion(version) {
  const [major, minor, patch] = version.split('.').map(Number);
  const [currentMajor] = '1.0.0'.split('.').map(Number);

  // Same major version = compatible
  return major === currentMajor;
}
```

---

### 4. `validateImportFile(jsonString)`

**Purpose**: Dry-run validation without importing (preview errors).

**Parameters**:
- `jsonString` (string, required): JSON export content

**Returns**: `{valid: boolean, errors: Array, stats: {collections, items, positions, videos}}`

**Behavior**:
1. Parse and validate (same as import Phase 1)
2. Return validation results + entity counts
3. **Do not** modify database

**Use Case**: UI shows preview before import: "This file contains 150 items, 5 collections. Ready to import?"

---

## Export Format Spec (v1.0.0)

### Top-Level Structure

```json
{
  "version": "1.0.0",
  "exported_at": "2025-10-25T10:30:00Z",
  "collections": [...],
  "items": [...],
  "collection_positions": [...],
  "videos": [...]
}
```

**Fields**:
- `version` (string, required): Schema version (semver format)
- `exported_at` (string, required): ISO 8601 timestamp
- `collections`, `items`, `collection_positions`, `videos` (arrays, required): Entity data

### Collection Schema

```json
{
  "id": 1,
  "name": "Music Research",
  "slug": "music-research",
  "description": "Exploring synthesis and sound design",
  "tag_query": {
    "operator": "AND",
    "operands": [
      {"type": "tag", "value": "#music"},
      {"type": "tag", "value": "#synthesis"}
    ]
  },
  "visibility": "public",
  "sort_order": "manual",
  "viewport_state": {"x": 0, "y": 0, "scale": 1.0},
  "created_at": "2025-10-20T12:00:00Z",
  "updated_at": "2025-10-25T09:00:00Z"
}
```

### Item Schema

```json
{
  "id": 1,
  "type": "pin",
  "title": "Modular Synthesis Basics",
  "url": "https://example.com/synth-guide",
  "data": {
    "tags": ["#music", "#synthesis", "#learning"],
    "notes": "Great intro to patch cables and signal flow.",
    "thumbnail": "https://example.com/thumb.jpg"
  },
  "created_at": "2025-10-15T14:00:00Z",
  "updated_at": "2025-10-20T16:00:00Z"
}
```

### Position Schema

```json
{
  "collection_id": 1,
  "item_id": 1,
  "x": 150.5,
  "y": 200.0,
  "z_index": 0
}
```

### Video Schema

```json
{
  "id": 1,
  "title": "Synthesis Tutorial",
  "vimeo_id": "123456789",
  "visibility": "public",
  "related_ideas": [1, 3, 5],  // Item IDs
  "created_at": "2025-10-18T10:00:00Z",
  "updated_at": "2025-10-25T08:00:00Z"
}
```

---

## UI Workflow

### Export Workflow

1. User clicks "Export Workspace" button
2. System shows progress spinner: "Exporting 2000 items..."
3. `exportWorkspace()` generates JSON (3-10 seconds)
4. Browser triggers download: `mattfisher-export-2025-10-25.json`
5. Success toast: "Workspace exported successfully (2.3 MB)"

### Import Workflow

1. User clicks "Import Workspace" button
2. File picker opens (accept: `.json`)
3. User selects file
4. System calls `validateImportFile()` (preview)
5. Modal shows:
   ```
   Import Preview
   - 150 items
   - 5 collections
   - 218 positions
   - 3 videos

   Mode: [Merge | Replace]

   Warning: "Replace" will delete all existing data!

   [Cancel] [Import]
   ```
6. User clicks "Import"
7. System calls `importWorkspace()` with transaction
8. Progress bar shows import stages (Items → Collections → Positions → Videos)
9. Success toast: "Import complete. 150 items added."

### Error Handling

**Validation Errors**:
```
Import Failed

Errors:
- collections[0].tag_query: Invalid AST structure
- items[42].title: Required field missing
- collection_positions[10].item_id: Item 999 not found

[View Full Error Log] [Cancel]
```

**SQL Errors**:
```
Import Failed

Database error: UNIQUE constraint failed on collections.slug
This file may have been exported from a different workspace.

[Cancel]
```

---

## Testing Strategy

**Unit Tests** (Vitest):
- `validateImportData()` with valid/invalid JSON
- Version compatibility checks
- Foreign key validation logic

**Integration Tests** (Playwright):
- Export workspace, verify JSON structure
- Import exported JSON, verify data reconstructed correctly
- Import with validation errors, verify no data modified (rollback)

**E2E Tests**:
- Export 2000 items, measure time (<10s per SC-003)
- Import 2000 items, measure time (<15s per SC-003)
- Export → clear DB → import, verify exact reconstruction
- Human-readability: Open exported JSON in text editor, verify readable (SC-007)

**Edge Cases**:
- Import file with duplicate IDs (should fail validation)
- Import file with missing required fields (should show errors)
- Import very large file (5000 items) - verify performance
- Export/import with Unicode characters in titles/notes
