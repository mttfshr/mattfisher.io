# Data Model: Collection-Based Navigation

**Feature**: 013-collection-based-navigation | **Phase**: 1 (Design)

## Overview

Collection-Based Navigation is a presentation-only feature with **no database changes**. It reuses the existing `collections` table from spec 007.

---

## Existing Entities Used

### Collections (from spec 007)

**Table**: `collections` (existing, no changes)

**Fields Used**:
- `id`: Collection identifier
- `name`: User-defined collection name (displayed in nav)
- `slug`: URL-friendly identifier (`/collections/[slug]`)
- `tag_query`: JSON AST for filtering items
- `visibility`: 'public' or 'private'
- `data`: JSON metadata (may include custom thumbnail URL in future)

**Query Example**:
```sql
-- Get all public collections for Show mode
SELECT * FROM collections
WHERE visibility = 'public'
ORDER BY name ASC;

-- Get all collections for Create mode
SELECT * FROM collections
ORDER BY name ASC;
```

---

### Items (from spec 010)

**Used For**: Collection membership determination, thumbnail extraction

**Query Example**:
```sql
-- Get items for collection (via tag query evaluation in application layer)
SELECT * FROM items
WHERE public = 1
ORDER BY created_at DESC;
```

---

## Navigation State (URL-Based)

### URL Patterns

| Page | URL | Purpose |
|------|-----|---------|
| Collections Overview | `/collections` | Grid of all collections |
| Collection Detail | `/collections/[slug]` | Landing page with view options |
| Workbook View | `/items/[id]?collection=[slug]` | Full-screen media viewer (spec 012) |
| Explorer View | `/explorer/[slug]` | Idea-space canvas (spec 001) |

### Breadcrumb State

Breadcrumbs derive from URL path (no separate storage):

```javascript
function getBreadcrumbs(route) {
  const path = route.path;

  if (path === '/collections') {
    return [{ label: 'Collections', href: '/collections' }];
  }

  if (path.startsWith('/collections/')) {
    const slug = route.params.slug;
    const collection = getCollection(slug);

    return [
      { label: 'Collections', href: '/collections' },
      { label: collection.name, href: `/collections/${slug}` }
    ];
  }

  if (path.startsWith('/items/') && route.query.collection) {
    const itemId = route.params.id;
    const collectionSlug = route.query.collection;
    const item = getItem(itemId);
    const collection = getCollection(collectionSlug);

    return [
      { label: 'Collections', href: '/collections' },
      { label: collection.name, href: `/collections/${collectionSlug}` },
      { label: item.title, href: `/items/${itemId}?collection=${collectionSlug}` }
    ];
  }

  return [];
}
```

---

## Collection Card Data

### Card Metadata (Generated at Build Time)

```javascript
{
  id: 1,
  name: "Music Work",
  slug: "music-work",
  thumbnail: "https://i.vimeocdn.com/video/123_640.jpg", // First item thumbnail
  itemCount: 42, // Total items in collection
  mediaCount: 38, // Media items only (excludes pins)
  visibility: "public"
}
```

### Thumbnail Selection Algorithm

```javascript
function getCollectionCardData(collection) {
  const items = getCollectionItems(collection);

  // Get first item with thumbnail
  const thumbnailItem = items.find(item => {
    return item.data?.thumbnail || item.data?.image_url;
  });

  const thumbnail = thumbnailItem?.data?.thumbnail ||
                   thumbnailItem?.data?.image_url ||
                   '/default-collection-thumb.jpg';

  const mediaItems = items.filter(item => {
    return ['video', 'image', 'sound', 'interactive', 'post', 'note'].includes(item.type);
  });

  return {
    id: collection.id,
    name: collection.name,
    slug: collection.slug,
    thumbnail,
    itemCount: items.length,
    mediaCount: mediaItems.length,
    visibility: collection.visibility
  };
}
```

---

## Cross-Collection Navigation Data

### Item Collections List

```javascript
{
  itemId: 42,
  itemTitle: "Performance Video",
  collections: [
    { id: 1, name: "Music Work", slug: "music-work" },
    { id: 3, name: "Live Performances", slug: "live-performances" },
    { id: 7, name: "2024 Archive", slug: "2024-archive" }
  ]
}
```

### Query Logic

```javascript
function getItemCollections(itemId) {
  const item = getItem(itemId);
  const itemTags = item.data?.tags || [];

  const allCollections = getAllCollections();

  return allCollections.filter(collection => {
    const tagQuery = JSON.parse(collection.tag_query);
    return evaluateTagQuery(itemTags, tagQuery);
  }).map(collection => ({
    id: collection.id,
    name: collection.name,
    slug: collection.slug
  }));
}
```

---

## VitePress Data Loader

### Build-Time Collection Data

```javascript
// docs/.vitepress/config.js
export default {
  async load() {
    const db = new Database('workspace.db');

    const collections = db.prepare('SELECT * FROM collections WHERE visibility = "public"').all();
    const items = db.prepare('SELECT * FROM items WHERE public = 1').all();

    return collections.map(collection => {
      const collectionItems = filterItemsByTagQuery(items, collection.tag_query);

      return {
        ...collection,
        cardData: getCollectionCardData(collection, collectionItems)
      };
    });
  }
};
```

---

## Performance Considerations

### Build-Time Pre-computation

- **Collection cards**: Generated at build time (no runtime overhead)
- **Thumbnails**: Resolved at build time
- **Item counts**: Calculated at build time
- **Cross-collection lists**: Computed at build time for all items

### Client-Side Caching

- Collections list loaded once (VitePress data loader)
- Navigation state derived from URL (no separate state management)
- Breadcrumbs computed on-the-fly from route (lightweight)

---

## Export/Import

**No changes**: Collection-Based Navigation is presentation-only. Existing export/import from spec 007 unchanged.

---

## Summary

- **No database changes**: Uses existing collections table
- **No new entities**: Pure presentation layer
- **URL-based state**: Navigation context in URL
- **Build-time generation**: Collection cards, thumbnails, counts
- **Performance**: <500ms page loads, pre-computed data
- **Export/import**: No changes required
