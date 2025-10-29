# Enhanced Interaction Features - Spec 001

**Date**: 2025-10-28
**Status**: Requirements Captured, Ready for Implementation
**Phase**: 3B - Enhanced Canvas Interactions

---

## Overview

This document captures new requirements for advanced canvas interactions that were clarified during Phase 4 implementation. These features enhance the spatial canvas with per-item customization and rich detail views.

---

## New Requirements

### 1. Individual Thumbnail Resizing (FR-006, FR-007)

**User Need**: Different items have different importance or detail levels. Users need to make some thumbnails larger to emphasize them or show more detail, while keeping others smaller.

**Behavior**:
- Each thumbnail has resize handles (visible on hover) in one or more corners
- User can drag corner handle to resize thumbnail
- Size is constrained: 100px minimum, 300px maximum
- Size persists per item **per collection** (same item can be different sizes in different collections)
- Resize is smooth with visual feedback

**Database Schema**:
```sql
-- Add size column to collection_positions table
ALTER TABLE collection_positions
ADD COLUMN size INTEGER DEFAULT 150;
```

**Storage**: Size is stored in `collection_positions.size` column alongside x, y, z_index

---

### 2. Re-center View (FR-008)

**User Need**: After panning around a large canvas, users need an easy way to return focus to their items.

**Behavior**:
- Button in canvas controls (⊕ icon)
- Calculates average/center position of all items in current collection
- Smoothly animates viewport to center on that point
- Maintains current zoom level

**Implementation**: ✅ Already implemented in Phase 3B

---

### 3. Canvas Panning (FR-004 clarification)

**User Need**: Navigate large canvas by dragging the background.

**Behavior**:
- Click and drag canvas background (not on items) to pan
- Smooth, responsive panning
- Works with any input device (mouse, trackpad)

**Implementation**: ✅ Already implemented in Phase 3B (using Konva draggable stage)

---

### 4. Item Detail Overlay (FR-009, FR-010, FR-011)

**User Need**: When clicking an item, users need to see:
- What collections it belongs to
- How to navigate to those collections
- How to access the source (for pins) or detail page (for own work)

**Behavior**:

#### Trigger
- Click on thumbnail (replaces current "bring to front" behavior)
- Thumbnail expands/highlights
- Overlay appears showing item details

#### Overlay Content

**For All Items**:
- Item title
- Item type (with icon)
- Tags list
- **Collection Membership Section**:
  - Heading: "In Collections"
  - List of collection names
  - Each collection name is clickable link
  - Clicking navigates to that collection's canvas view
  - Current collection highlighted/indicated

**For Pins** (type = 'pin'):
- External link button: "Visit Source →"
- Icon: 🔗 or external link icon
- Opens item source URL in new tab

**For Own Work** (type = 'video', 'image', 'sound', 'interactive', 'post', 'note', 'log'):
- "View Details" button with expand icon (⤢)
- Navigates to item's detail page

#### Dismissal
- Click outside overlay area
- Press ESC key
- Click close button (× in corner)
- Overlay fades out smoothly

---

## Database Schema Changes

### Migration: Add Size Column

**File**: `scripts/migrations/001-collection-positions-size.sql`

```sql
-- Add size column to collection_positions
-- Spec: 001-idea-space-explorer
-- Phase: 3B - Enhanced Interactions

ALTER TABLE collection_positions
ADD COLUMN size INTEGER DEFAULT 150;

-- Size constraints:
-- - 100 = minimum size (small)
-- - 150 = default size (medium)
-- - 300 = maximum size (large)

-- Update existing records to have default size
UPDATE collection_positions
SET size = 150
WHERE size IS NULL;
```

---

## Service Layer Changes

### spatialService.js Updates

**1. Update savePosition() signature**:

```javascript
/**
 * Save or update position AND size for an item within a collection
 *
 * @param {number} collectionId
 * @param {number} itemId
 * @param {number} x
 * @param {number} y
 * @param {number} [zIndex=0]
 * @param {number} [size=150] - Thumbnail size in pixels (100-300)
 * @returns {Object} - {success: boolean, ...}
 */
export function savePosition(collectionId, itemId, x, y, zIndex = 0, size = 150) {
  const db = getDb();

  try {
    const stmt = db.prepare(`
      REPLACE INTO collection_positions (collection_id, item_id, x, y, z_index, size)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(collectionId, itemId, x, y, zIndex, size);

    return {
      success: true,
      collectionId,
      itemId,
      x,
      y,
      zIndex,
      size
    };
  } catch (error) {
    // ... error handling with retry
  } finally {
    db.close();
  }
}
```

**2. Update getPositions() return**:

```javascript
/**
 * Get all positions for items in a collection
 *
 * @param {number} collectionId
 * @returns {Array<Object>} - Array of {itemId, x, y, zIndex, size}
 */
export function getPositions(collectionId) {
  const db = getDb();

  try {
    const stmt = db.prepare(`
      SELECT
        item_id as itemId,
        x,
        y,
        z_index as zIndex,
        size
      FROM collection_positions
      WHERE collection_id = ?
      ORDER BY z_index ASC
    `);

    return stmt.all(collectionId);
  } catch (error) {
    console.error('Error getting positions:', error);
    return [];
  } finally {
    db.close();
  }
}
```

**3. New function: getCollectionsForItem()**:

```javascript
/**
 * Get all collections that contain a specific item
 * Used for the detail overlay "In Collections" section
 *
 * @param {number} itemId
 * @returns {Array<Object>} - Array of {id, name, slug}
 */
export function getCollectionsForItem(itemId) {
  const db = getDb();

  try {
    const stmt = db.prepare(`
      SELECT DISTINCT c.id, c.name, c.slug
      FROM collections c
      INNER JOIN collection_positions cp ON c.id = cp.collection_id
      WHERE cp.item_id = ?
      ORDER BY c.name ASC
    `);

    return stmt.all(itemId);
  } catch (error) {
    console.error('Error getting collections for item:', error);
    return [];
  } finally {
    db.close();
  }
}
```

---

## Component Architecture

### New Component: ItemDetailOverlay.vue

**Location**: `docs/.vitepress/components/spatial/ItemDetailOverlay.vue`

**Props**:
- `item` - Full item object
- `currentCollectionId` - ID of current collection (for highlighting)
- `visible` - Boolean to show/hide overlay

**Emits**:
- `close` - When overlay should be dismissed
- `navigate-to-collection` - When user clicks a collection name (passes collectionId)
- `view-details` - When user clicks "View Details" (for own work)
- `visit-source` - When user clicks "Visit Source" (for pins)

**Features**:
- Semi-transparent backdrop
- Centered modal/overlay
- Smooth fade-in animation
- Click-outside-to-close
- ESC key listener
- Accessible (focus trap, ARIA labels)

---

### Updated Component: IdeaThumbnail.vue

**New Props**:
- `size` - Current size (from database, not global default)
- `resizable` - Boolean, enable/disable resize handles

**New Emits**:
- `resize-end` - When user finishes resizing (passes new size)
- `click` - Updated to show overlay instead of z-index change

**New Features**:
- Corner resize handle (bottom-right corner recommended)
- Handle visible on hover
- Resize constrained to 100-300px range
- Visual feedback during resize
- Proportional scaling of all internal elements

---

### Updated Component: IdeaSpaceCanvas.vue

**New State**:
- `itemDetailOverlay` - Object with {visible, item, collections}

**New Methods**:
- `handleItemClick(itemId)` - Show detail overlay instead of z-index change
- `handleItemResize(itemId, newSize)` - Save new size to database
- `handleNavigateToCollection(collectionId)` - Switch to different collection
- `fetchItemCollections(itemId)` - Get all collections for item
- `handleCloseOverlay()` - Dismiss detail overlay

**Updated Methods**:
- Load sizes from positions data
- Pass size to IdeaThumbnail component
- Handle resize events

---

## API Endpoints

**New Endpoint**: `GET /api/items/{itemId}/collections`

Returns all collections containing the specified item:

```json
[
  {
    "id": 1,
    "name": "Music Projects",
    "slug": "music-projects"
  },
  {
    "id": 5,
    "name": "Live Performances",
    "slug": "live-performances"
  }
]
```

---

## UX Flow Examples

### Example 1: Resizing a Thumbnail

1. User hovers over thumbnail
2. Resize handle appears in bottom-right corner (small square icon)
3. User clicks and drags handle
4. Thumbnail resizes proportionally as user drags
5. Size is constrained between 100-300px
6. User releases mouse
7. New size saves to database automatically (debounced)
8. Size persists on page refresh

### Example 2: Viewing Item Details

1. User clicks on thumbnail
2. Thumbnail highlights/expands slightly
3. Overlay fades in centered on screen
4. Overlay shows:
   - Title: "Live at The Mint - Jazz Trio"
   - Type: 🎬 Video
   - Tags: #live, #jazz, #performance
   - **In Collections**:
     - ⭐ Music Projects (current - highlighted)
     - Live Performances (click to navigate)
     - 2023 Archive (click to navigate)
   - Button: "View Details ⤢"
5. User clicks "Live Performances"
6. Canvas switches to that collection
7. Item is visible (and selected/highlighted) in new collection
8. Overlay closes

### Example 3: Visiting Pin Source

1. User clicks on a pin thumbnail
2. Overlay shows pin details
3. Pin-specific UI shows:
   - External link icon
   - "Visit Source →" button
4. User clicks button
5. Source URL opens in new browser tab
6. Overlay remains open (or closes based on preference)

---

## Implementation Priority

### Phase 3B - Part 1 (High Priority)
1. ✅ Re-center button (already done)
2. ✅ Canvas panning (already done)
3. Database migration for size column
4. Update spatialService for size support
5. Add resize handles to thumbnails
6. Implement resize interaction
7. Persist sizes to database

### Phase 3B - Part 2 (Medium Priority)
8. Create ItemDetailOverlay component
9. Update click behavior (show overlay)
10. Display item metadata in overlay
11. Query and show collection membership
12. Implement collection navigation

### Phase 3B - Part 3 (Lower Priority)
13. Add external link for pins
14. Add view details for own work
15. Implement all dismissal methods
16. Polish animations and transitions

---

## Testing Checklist

- [ ] Resize thumbnail from 150px to 200px, verify size persists after refresh
- [ ] Resize thumbnail in collection A to 200px, verify it's 150px (default) in collection B
- [ ] Click thumbnail, verify overlay appears with correct data
- [ ] Click collection name in overlay, verify canvas switches to that collection
- [ ] Click outside overlay, verify it closes
- [ ] Press ESC key, verify overlay closes
- [ ] For pin: verify external link opens in new tab
- [ ] For own work: verify "View Details" navigates correctly
- [ ] Verify current collection is highlighted in membership list
- [ ] Verify resize handles appear on hover
- [ ] Verify resize is constrained to 100-300px range
- [ ] Re-center button centers on all items correctly
- [ ] Canvas panning works smoothly

---

## Success Criteria

- **Resize Interaction**: Users can resize any thumbnail in <3 seconds, size persists
- **Detail Overlay**: Overlay appears in <500ms, shows all required information
- **Collection Navigation**: Clicking collection name switches view in <1 second
- **Performance**: Resizing and overlay don't impact 60fps target with 2000+ items
- **Usability**: Users can find and use all features without documentation

---

## Notes

**Design Decisions**:
- Resize handles only on hover to reduce visual clutter
- Size stored per collection for maximum flexibility
- Overlay modal rather than inline expansion for cleaner UX
- Click behavior changed from "bring to front" to "show details" (more useful)
- Z-index management can still happen via drag (implied by position change)

**Future Enhancements** (Post-MVP):
- Batch resize (select multiple, resize all)
- Size presets (small/medium/large buttons)
- Aspect ratio options (square vs rectangular thumbnails)
- Thumbnail content preview in overlay
- Related items suggestions in overlay

---

**Status**: Ready for implementation. All requirements captured and documented.
