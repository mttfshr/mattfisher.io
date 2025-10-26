# Research: Collection-Based Navigation

**Feature**: 013-collection-based-navigation | **Phase**: 0 (Research)

## Overview

This feature has no NEEDS CLARIFICATION items - all technical decisions are straightforward based on existing architecture from specs 001, 007, 010, and 012.

## Research Summary

### Collections Data Source

**Decision**: Use existing collections table from spec 007

**Rationale**:
- Collections table already has `name` field (user-defined, independent of tags)
- `slug` field for URL routing (`/collections/[slug]`)
- `visibility` field for public/private filtering
- `tag_query` field determines collection membership

**No changes needed**: Schema complete from spec 007.

---

### Thumbnail Generation

**Decision**: First item thumbnail as collection thumbnail (build-time generation)

**Rationale**:
- Simple algorithm: Use first public item's thumbnail in collection
- Build-time generation (no runtime overhead)
- Fallback to default placeholder if no items have thumbnails

**Implementation**:
```javascript
function getCollectionThumbnail(collection) {
  const items = getCollectionItems(collection);
  const firstItemWithThumbnail = items.find(item => item.data?.thumbnail || item.data?.image_url);
  return firstItemWithThumbnail?.data?.thumbnail ||
         firstItemWithThumbnail?.data?.image_url ||
         '/default-collection-thumb.jpg';
}
```

---

### Navigation Structure

**Decision**: 3-level hierarchy with breadcrumbs

**Levels**:
1. **Collections Overview**: `/collections` (grid of all collections)
2. **Collection Detail**: `/collections/[slug]` (landing page with view options)
3. **Collection Views**:
   - Workbook: `/items/[id]?collection=[slug]` (from spec 012)
   - Explorer: `/explorer/[slug]` (from spec 001)

**Breadcrumbs**:
- Collections > Collection Name
- Collections > Collection Name > Item Title

---

### Cross-Collection Navigation

**Decision**: "Also in" component showing other collections for current item

**Rationale**:
- Items can belong to multiple collections (via tag matching)
- Show collection badges on item pages
- Click badge to navigate to same item in different collection context

**Query**:
```javascript
function getItemCollections(itemId) {
  const item = getItem(itemId);
  const itemTags = item.data.tags || [];

  return allCollections.filter(collection => {
    const tagQuery = JSON.parse(collection.tag_query);
    return evaluateTagQuery(itemTags, tagQuery);
  });
}
```

---

### Responsive Grid Layout

**Decision**: CSS Grid with responsive columns

**Breakpoints**:
- Desktop (>1024px): 4 columns
- Tablet (768-1024px): 3 columns
- Mobile (480-768px): 2 columns
- Small mobile (<480px): 1 column

**CSS**:
```css
.collections-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 2rem;
}
```

---

### Integration with Spec 006 (New Media Styling)

**Decision**: Adopt spec 006 visual design patterns for collection cards

**Rationale**:
- Consistent visual language across site
- Same typography, spacing, color scheme
- Collection cards follow same component patterns as media cards

**Note**: Spec 006 details not available; will use existing VitePress theme variables and component patterns.

---

## Estimated Implementation Time

- Collections overview page: 4 hours
- Collection card component: 3 hours
- Breadcrumb component: 2 hours
- Cross-collection navigation: 3 hours
- VitePress config updates: 1 hour
- E2E tests: 3 hours
- **Total**: ~16 hours (2 days)
