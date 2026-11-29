# Contract: Canvas Operations

**Feature**: 001-idea-space-explorer | **Type**: Service API
**Component**: `ideaSpaceService.js`

## Overview

Handles spatial canvas operations: positioning items, viewport management, drag interactions. Supports FR-001 through FR-005 (spatial canvas requirements).

## Operations

### 1. `positionItem(collectionId, itemId, x, y, zIndex?)`

**Purpose**: Set or update an item's position within a collection.

**Parameters**:
- `collectionId` (integer, required): Target collection ID
- `itemId` (integer, required): Item to position
- `x` (number, required): X coordinate on infinite canvas
- `y` (number, required): Y coordinate on infinite canvas
- `zIndex` (integer, optional): Stacking order (default: 0)

**Returns**: `{success: boolean, position: {x, y, z_index}}`

**Behavior**:
1. Validates `collectionId` and `itemId` exist
2. UPSERT into `collection_positions` table
3. Returns new position or error

**SQL**:
```sql
INSERT INTO collection_positions (collection_id, item_id, x, y, z_index)
VALUES (?, ?, ?, ?, ?)
ON CONFLICT(collection_id, item_id) DO UPDATE SET
  x = excluded.x,
  y = excluded.y,
  z_index = excluded.z_index;
```

**Error Cases**:
- `collectionId` not found → `{error: "Collection not found"}`
- `itemId` not found → `{error: "Item not found"}`

---

### 2. `getCollectionItems(collectionId, viewport?)`

**Purpose**: Fetch all items in a collection with their positions, optionally filtered by viewport bounds.

**Parameters**:
- `collectionId` (integer, required): Collection to query
- `viewport` (object, optional): `{minX, maxX, minY, maxY}` for viewport culling

**Returns**: `{items: Array<ItemWithPosition>}`

**ItemWithPosition Schema**:
```typescript
{
  id: number,
  type: 'pin' | 'workbook' | 'log' | 'note',
  title: string,
  url: string | null,
  data: {tags: string[], notes?: string, thumbnail?: string},
  x: number,
  y: number,
  z_index: number
}
```

**Behavior**:
1. Join `items` with `collection_positions` where `collection_id` matches
2. If `viewport` provided, filter by `x BETWEEN minX AND maxX`, `y BETWEEN minY AND maxY`
3. Order by `z_index` ASC (bottom to top rendering order)

**SQL** (viewport culling):
```sql
SELECT i.*, cp.x, cp.y, cp.z_index
FROM items i
JOIN collection_positions cp ON cp.item_id = i.id
WHERE cp.collection_id = ?
  AND cp.x BETWEEN ? AND ?
  AND cp.y BETWEEN ? AND ?
ORDER BY cp.z_index ASC;
```

**Performance**: <50ms for 2000 items with viewport culling enabled

---

### 3. `updateViewportState(collectionId, {x, y, scale})`

**Purpose**: Save viewport pan/zoom state for a collection.

**Parameters**:
- `collectionId` (integer, required): Collection ID
- `x` (number, required): Viewport center X coordinate
- `y` (number, required): Viewport center Y coordinate
- `scale` (number, required): Zoom level (1.0 = 100%, 2.0 = 200%)

**Returns**: `{success: boolean}`

**Behavior**:
1. Validate `collectionId` exists
2. Update `collections.viewport_state` JSON field
3. Debounced in UI (save after 500ms of no viewport changes)

**SQL**:
```sql
UPDATE collections
SET viewport_state = json_object('x', ?, 'y', ?, 'scale', ?),
    updated_at = datetime('now')
WHERE id = ?;
```

---

### 4. `getViewportState(collectionId)`

**Purpose**: Retrieve saved viewport state for restoring canvas view.

**Parameters**:
- `collectionId` (integer, required): Collection ID

**Returns**: `{x: number, y: number, scale: number} | null`

**Behavior**:
1. Query `collections.viewport_state` for `collectionId`
2. Parse JSON and return
3. Return `null` if not set (default viewport)

**SQL**:
```sql
SELECT viewport_state FROM collections WHERE id = ?;
```

**Default Viewport** (if null): `{x: 0, y: 0, scale: 1.0}`

---

### 5. `bringToFront(collectionId, itemId)`

**Purpose**: Move item to top of stacking order (highest `z_index`).

**Parameters**:
- `collectionId` (integer, required): Collection ID
- `itemId` (integer, required): Item to move to front

**Returns**: `{success: boolean, newZIndex: number}`

**Behavior**:
1. Find current max `z_index` in collection
2. Set item's `z_index` to `max + 1`

**SQL**:
```sql
UPDATE collection_positions
SET z_index = (
  SELECT COALESCE(MAX(z_index), 0) + 1
  FROM collection_positions
  WHERE collection_id = ?
)
WHERE collection_id = ? AND item_id = ?;
```

---

### 6. `autoLayoutItems(collectionId, algorithm = 'grid')`

**Purpose**: Auto-position items that don't have positions yet (initial placement).

**Parameters**:
- `collectionId` (integer, required): Collection ID
- `algorithm` (string, optional): `'grid'` or `'random'` (default: `'grid'`)

**Returns**: `{positioned: number}` (count of items positioned)

**Behavior**:
1. Find items in collection (via tag query) without positions
2. Generate positions using algorithm:
   - `'grid'`: 200px spacing, 10 items per row
   - `'random'`: Random positions within viewport (0-2000, 0-2000)
3. Bulk insert positions

**Grid Algorithm**:
```javascript
const GRID_SIZE = 200;
const ITEMS_PER_ROW = 10;

items.forEach((item, idx) => {
  const row = Math.floor(idx / ITEMS_PER_ROW);
  const col = idx % ITEMS_PER_ROW;
  positions.push({
    item_id: item.id,
    x: col * GRID_SIZE,
    y: row * GRID_SIZE,
    z_index: 0
  });
});
```

**Note**: User can manually reposition after auto-layout (per Principle II: manual arrangement)

---

## Vuex/Pinia State Management

**State**:
```javascript
{
  currentCollectionId: number | null,
  items: Array<ItemWithPosition>,  // Currently loaded collection
  viewport: {x: number, y: number, scale: number},
  selectedItemIds: Set<number>,  // For multi-select
  isDragging: boolean
}
```

**Actions**:
- `loadCollection(collectionId)` → calls `getCollectionItems()` + `getViewportState()`
- `dragItem(itemId, deltaX, deltaY)` → updates local state, debounced `positionItem()`
- `panViewport(deltaX, deltaY)` → updates viewport, debounced `updateViewportState()`
- `zoomViewport(scaleDelta)` → updates viewport.scale

**Optimistic Updates**:
- Drag operations update local state immediately (60fps smooth)
- DB writes debounced to 300ms after drag ends
- On DB write failure, revert local state and show error

---

## Performance Optimizations

**Viewport Culling**:
- Only render items within visible viewport + 20% margin
- Pass `viewport` bounds to `getCollectionItems()`
- Re-query on pan/zoom (debounced 150ms)

**Virtualization**:
- Konva.js Layer caching for static items
- Only drag layer re-renders during interactions

**Debouncing**:
- Viewport state save: 500ms after last pan/zoom
- Item position save: 300ms after drag end
- Search: 300ms after last keystroke

---

## Error Handling

**Network/DB Failures**:
- Retry once after 1s delay
- If fails again, show toast notification
- Preserve local state (don't lose drag changes)

**Invalid Data**:
- Validate `collectionId`, `itemId` before DB operations
- Return structured errors: `{error: string, code: string}`

**Graceful Degradation**:
- If viewport state missing, use default `{0, 0, 1.0}`
- If positions missing for some items, auto-layout on load

---

## Testing Strategy

**Unit Tests** (Vitest):
- `positionItem()` UPSERT logic
- Viewport culling boundary conditions
- Grid auto-layout spacing calculations

**Integration Tests** (Playwright):
- Drag item, verify position saved to DB
- Pan/zoom, verify viewport state persists after page reload
- Drag 50 items simultaneously (stress test)

**Performance Tests**:
- Measure `getCollectionItems()` latency with 2000 items (target: <50ms)
- Measure frame rate during drag with 2000 visible items (target: 60fps)
