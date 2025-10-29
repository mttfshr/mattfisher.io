# Implementation Plan: Idea-Space Explorer

**Feature**: Spatial canvas for idea organization within collections
**Status**: Phase 3 - Canvas UI Implementation
**Updated**: 2025-10-28

---

## Technical Stack

### Core Technologies
- **Framework**: VitePress (static site generator)
- **UI Library**: Vue 3 (Composition API)
- **Database**: SQLite with better-sqlite3
- **Canvas Library**: **Konva.js** (with vue-konva bindings)

### Canvas Library Decision

**Chosen**: Konva.js with vue-konva

**Rationale**:
1. **Performance**: Layer caching system enables 60fps with 2000+ items
2. **Vue Integration**: Clean Vue 3 component bindings via vue-konva
3. **Built-in Features**: Drag/drop, hit detection, transformations out of the box
4. **Size**: 87KB minified (reasonable for functionality)
5. **Viewport Culling**: Layer system facilitates efficient culling

**Alternatives Considered**:
- **Fabric.js**: More mature but heavier (185KB), more design-tool oriented
- **Raw Canvas API**: Maximum control but requires extensive custom code for interactions

---

## Architecture

### File Structure

```
docs/
├── .vitepress/
│   ├── services/
│   │   ├── spatialService.js      [✓] Phase 2 complete
│   │   ├── collectionService.js   [✓] From spec 007
│   │   ├── searchService.js       [ ] Phase 6
│   │   └── exportService.js       [ ] Phase 7
│   ├── components/
│   │   ├── spatial/
│   │   │   ├── IdeaSpaceCanvas.vue      [ ] Phase 3 - main canvas
│   │   │   ├── IdeaThumbnail.vue        [ ] Phase 3 - draggable items
│   │   │   ├── CanvasControls.vue       [ ] Phase 3 - pan/zoom UI
│   │   │   ├── IdeaSpaceViewer.vue      [ ] Phase 5 - read-only
│   │   │   ├── SearchBar.vue            [ ] Phase 6
│   │   │   ├── SearchResults.vue        [ ] Phase 6
│   │   │   └── ExportImport.vue         [ ] Phase 7
│   │   └── collections/
│   │       ├── CollectionManager.vue    [✓] From spec 007
│   │       └── TagQueryBuilder.vue      [✓] From spec 007
│   └── utils/
│       └── canvas.js                    [ ] Phase 8 - extracted utilities
├── collections/                         [✓] From spec 007
└── items/                              [✓] From spec 010
```

### Database Schema

**Tables Created by This Spec**:

```sql
-- Spatial positions (one per item per collection)
CREATE TABLE collection_positions (
  collection_id INTEGER NOT NULL,
  item_id INTEGER NOT NULL,
  x REAL NOT NULL,
  y REAL NOT NULL,
  z_index INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (collection_id, item_id),
  FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

-- Full-text search index
CREATE VIRTUAL TABLE items_fts USING fts5(
  title,
  tags,
  notes,
  content=items,
  content_rowid=id
);
```

**Tables Used from Other Specs**:
- `items` - from spec 010 (all content types)
- `collections` - from spec 007 (tag-based groupings)

---

## Phase 3 Implementation Details

### Components

#### 1. IdeaThumbnail.vue
**Purpose**: Draggable item representation on canvas

**Props**:
- `item` - item data (id, title, type, thumbnail)
- `x`, `y` - position coordinates
- `zIndex` - stacking order
- `selected` - boolean for selection state

**Emits**:
- `dragend` - when drag completes (new x, y)
- `click` - when item clicked (for z-index management)

**Features**:
- Render item thumbnail or icon based on type
- Visual distinction between own work and pins (subtle styling)
- Hover state showing title
- Drag handles

#### 2. CanvasControls.vue
**Purpose**: UI controls for pan/zoom operations

**Features**:
- Zoom in/out buttons
- Reset view button
- Zoom slider (10% - 200%)
- Pan controls (optional, primarily using mouse/trackpad)
- Current zoom level display

**Styling**: Fixed position overlay (top-right corner)

#### 3. IdeaSpaceCanvas.vue
**Purpose**: Main infinite canvas component

**State**:
- `items` - array of items in current collection
- `positions` - map of itemId -> {x, y, zIndex}
- `viewportState` - {x, y, scale}
- `selectedCollection` - current collection ID

**Core Methods**:
- `loadCollection(collectionId)` - fetch items and positions
- `handleDragEnd(itemId, x, y)` - save position with debouncing (300ms)
- `handleItemClick(itemId)` - bring to front (z-index++)
- `handlePan(deltaX, deltaY)` - update viewport
- `handleZoom(delta, centerX, centerY)` - update scale
- `saveViewport()` - persist viewport state (500ms debounce)
- `autoLayout()` - grid layout for initial positioning

**Performance Optimizations**:
- Layer caching: static layer for non-dragged items
- Viewport culling: only render items within viewport + 20% margin
- Debounced DB writes: 300ms for positions, 500ms for viewport
- Optimistic updates: immediate UI response, async DB save

---

## Integration Points

### With Spec 007 (Collections)
- Import `collectionService.js` for:
  - `getAllCollections()` - populate collection selector
  - `getItemsByTagQuery()` - fetch collection items
- Use existing `CollectionManager.vue` for CRUD
- Link to collection settings from canvas UI

### With Spec 010 (Items)
- Use items table for all content
- Reuse item type icons/thumbnails
- Link to admin overlay for item creation

---

## Performance Targets

- **SC-002**: 60fps with 2000+ items during pan/zoom/drag
- **Strategies**:
  - Konva layer caching (static vs dynamic layers)
  - Viewport culling (only render visible + margin)
  - Debounced DB writes
  - Throttled event handlers (16ms for 60fps)

---

## Dependencies

### NPM Packages to Install
```bash
npm install konva vue-konva --save
```

### Already Installed
- Vue 3
- VitePress
- better-sqlite3

---

## Testing Strategy

### Phase 3 Tests
1. **Drag & Drop**: Drag item, verify position persists after refresh
2. **Pan & Zoom**: Test smooth 60fps navigation
3. **Z-Index**: Click item, verify it moves to front
4. **Auto-Layout**: Verify grid placement for new items
5. **Persistence**: Close/reopen, verify positions and viewport state
6. **Performance**: Load 2000 items, measure FPS during interaction

### Tools
- Vitest for unit tests (services)
- Playwright for E2E tests (UI interactions)
- Browser DevTools Performance profiler

---

## Next Steps

1. ✅ Document canvas library decision (this file)
2. Install Konva.js and vue-konva
3. Create IdeaThumbnail.vue
4. Create CanvasControls.vue
5. Create IdeaSpaceCanvas.vue
6. Implement core interactions (drag, pan, zoom)
7. Integrate with spatialService
8. Performance optimization and testing

---

## Notes

- Focus on MVP: basic drag/drop and persistence first
- Defer advanced features (search, export) to later phases
- Follow VitePress structure: all code in `docs/.vitepress/`
- Reuse existing components from specs 007 & 010
- Test incrementally after each component
