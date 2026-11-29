# Data Model: Workbook View

**Feature**: 012-workbook-view | **Phase**: 1 (Design)

## Overview

Workbook View is a presentation-only feature with **no database changes**. It reuses the existing `items` and `collections` tables from spec 010 (Multi-Type Creative Work) and spec 001 (Idea-Space Explorer).

---

## Entities

### No New Entities

This feature does not introduce any new database tables or schema modifications.

---

## Existing Entities Used

### 1. Items (from spec 010)

**Purpose**: Creative work items displayed in Workbook view

**Table**: `items` (existing, no changes)

**Usage**: Workbook View filters items by:
- `type IN ('video', 'image', 'sound', 'interactive', 'post', 'note')` (excludes `'pin'`)
- `public = 1` (Show mode only)
- Collection membership (via collection tag query evaluation)

**Query Example**:
```sql
-- Get all media items (non-pins) for collection
SELECT items.* FROM items
WHERE items.public = 1
  AND items.type IN ('video', 'image', 'sound', 'interactive', 'post', 'note')
  -- Collection filtering done in application layer via tag query evaluation
ORDER BY items.created_at DESC;
```

**Fields Used**:
- `id`: Item identifier (used in URL `/items/[id]`)
- `type`: Filter out pins, determine media component to render
- `title`: Display in UI chrome
- `data`: Type-specific metadata (vimeo_id, image_url, audio_url, etc.)
- `public`: Enforce visibility (Show mode only)
- `created_at`: Sort order (reverse chronological)

---

### 2. Collections (from spec 001)

**Purpose**: Provide collection context for Workbook navigation

**Table**: `collections` (existing, no changes)

**Usage**: Workbook View uses collections to:
- Determine which items to display (via tag query)
- Provide navigation context (previous/next items within collection)
- Display collection name in UI chrome

**Query Example**:
```sql
-- Get collection by slug (from ?collection=music-work URL param)
SELECT * FROM collections
WHERE slug = ? AND visibility = 'public';
```

**Fields Used**:
- `id`: Collection identifier
- `name`: Display in UI chrome
- `slug`: URL parameter (`?collection=music-work`)
- `tag_query`: JSON AST for filtering items
- `visibility`: Enforce public/private boundary

**Tag Query Evaluation**: Same algorithm as spec 001/007 (evaluate boolean AST against item tags)

---

## URL Structure (No Database Storage)

### URL Parameters

Workbook View relies on URL query parameters for state management (no database storage):

| Parameter | Purpose | Example | Required |
|-----------|---------|---------|----------|
| `collection` | Collection context for navigation | `?collection=music-work` | Yes (for Workbook view) |
| `view` | Display mode (workbook vs explorer) | `?view=workbook` | No (defaults to workbook if collection param present) |

**Full URL Examples**:
```
/items/42?collection=music-work
/items/42?collection=music-work&view=workbook
/items/42?collection=music-work&view=explorer
```

### URL Behavior Matrix

| URL | Workbook Behavior |
|-----|-------------------|
| `/items/42` | Not Workbook view (standard detail page from spec 010) |
| `/items/42?collection=music-work` | **Workbook view** in music-work collection context |
| `/items/42?view=workbook` | Error/redirect (missing collection context) |
| `/items/42?collection=music-work&view=workbook` | **Workbook view** (explicit) |
| `/items/42?collection=music-work&view=explorer` | Idea-Space Explorer view (spec 001) |

---

## Client-Side State (No Database)

### LocalStorage (Optional, Future Enhancement)

Workbook View *may* use browser `localStorage` for user preferences (not in MVP):

```javascript
// Optional: Remember autoplay preference
localStorage.setItem('workbook-autoplay', 'true');

// Optional: Remember last viewed collection
localStorage.setItem('workbook-last-collection', 'music-work');
```

**Not stored in database**: These are client-side preferences only, not exported/imported.

---

## Collection Filtering Logic

### Media-Only Filter

Workbook View filters collection items to exclude pins and log entries:

```javascript
function getWorkbookItems(collectionSlug) {
  // 1. Get collection
  const collection = db.prepare('SELECT * FROM collections WHERE slug = ? AND visibility = "public"').get(collectionSlug);
  if (!collection) return [];

  // 2. Get all public items
  const allItems = db.prepare('SELECT * FROM items WHERE public = 1').all();

  // 3. Filter by collection tag query
  const tagQuery = JSON.parse(collection.tag_query);
  const collectionItems = allItems.filter(item => {
    const itemData = JSON.parse(item.data || '{}');
    const itemTags = itemData.tags || [];
    return evaluateTagQuery(itemTags, tagQuery);
  });

  // 4. Filter media only (exclude pins)
  const mediaItems = collectionItems.filter(item => {
    return ['video', 'image', 'sound', 'interactive', 'post', 'note'].includes(item.type);
  });

  // 5. Sort reverse chronological
  mediaItems.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return mediaItems;
}
```

### Navigation Index

Current item index determines previous/next navigation:

```javascript
function getNavigationContext(itemId, collectionSlug) {
  const mediaItems = getWorkbookItems(collectionSlug);

  const currentIndex = mediaItems.findIndex(item => item.id === parseInt(itemId));

  return {
    total: mediaItems.length,
    currentIndex,
    currentItem: mediaItems[currentIndex],
    previousItem: currentIndex > 0 ? mediaItems[currentIndex - 1] : null,
    nextItem: currentIndex < mediaItems.length - 1 ? mediaItems[currentIndex + 1] : null
  };
}
```

---

## Example Data Flow

### User Flow: Navigate Workbook View

1. **User clicks collection link**: `/collections/music-work`
2. **Collection page loads**, shows grid of items (videos, images, etc.)
3. **User clicks "View as Workbook"** button
4. **Redirects to first media item**: `/items/42?collection=music-work`
5. **WorkbookViewer component**:
   - Reads `?collection=music-work` from URL
   - Queries collection: `SELECT * FROM collections WHERE slug = 'music-work'`
   - Gets media items (filtered by tag query, type, public)
   - Finds current item index (item 42 is #1 of 12)
   - Renders full-screen viewer with item 42
6. **User presses Arrow Right key**
7. **Navigate to next item**: `/items/99?collection=music-work` (item #2 of 12)
8. **WorkbookViewer re-renders** with item 99

### State Transitions

```
[Collection Page]
      ↓ (click "View as Workbook")
[Workbook: Item 1] → [Workbook: Item 2] → [Workbook: Item 3] → ...
      ↑ (URL: ?collection=slug)
      ↓ (click "Exit" or ESC)
[Collection Page]
```

**URL Navigation**:
```
/collections/music-work
  → /items/42?collection=music-work  (Workbook view, item 1/12)
  → /items/99?collection=music-work  (Arrow Right, item 2/12)
  → /items/77?collection=music-work  (Arrow Right, item 3/12)
  → /collections/music-work          (ESC to exit)
```

---

## Data Requirements

### Read-Only Queries

Workbook View performs **read-only queries** only:
- `SELECT * FROM collections WHERE slug = ?`
- `SELECT * FROM items WHERE public = 1`

No `INSERT`, `UPDATE`, or `DELETE` operations.

### Performance Considerations

**Query Optimization**:
- Collection slug lookup: Indexed (`slug UNIQUE`)
- Public items filter: Indexed (`idx_items_public`)
- Type filter: Indexed (`idx_items_type`)

**Typical Query Performance** (500 items, 20 collections):
- Get collection by slug: <5ms
- Get all public items: <50ms (cached in memory for SPA)
- Filter by tag query: <10ms (in-memory JavaScript)
- Filter by type: <5ms (in-memory)
- **Total**: <70ms for initial load

**Caching Strategy** (VitePress build-time):
```javascript
// VitePress data loader caches collection items at build time
export default {
  async load() {
    const collections = await getAllCollections();
    const items = await getAllPublicItems();

    return collections.map(collection => ({
      slug: collection.slug,
      name: collection.name,
      mediaItems: filterMediaItems(items, collection.tag_query)
    }));
  }
};
```

**Client-Side Hydration**:
- Collection data loaded at build time (static JSON)
- No runtime database queries in Show mode
- Navigation index calculated on component mount

---

## Export/Import

**No changes to export/import** (from spec 010):
- Workbook View is presentation-only
- No new data to export
- No import requirements

---

## Summary

- **No database changes**: Uses existing `items` and `collections` tables
- **No new entities**: Pure presentation layer
- **URL-based state**: Collection context via query parameters
- **Client-side filtering**: Media-only filter (excludes pins)
- **Read-only queries**: No writes to database
- **Performance**: <70ms initial load, cached at build time
- **Export/import**: No changes required
