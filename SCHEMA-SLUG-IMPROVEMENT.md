# Schema Change Summary - Item Slugs

**Date**: 2025-10-26 (Update 3)  
**Issue**: Items use numeric IDs for URLs, collections use slugs  
**Resolution**: Added slug field to items for consistency

---

## The Issue

**Inconsistent URL Patterns**:
```
Collections: /collections/music           ← Human-readable slug
Items:       /items/42                    ← Numeric ID
```

**Problems**:
1. **Inconsistent** - Collections have slugs, items don't
2. **Not SEO-friendly** - `/items/42` vs `/items/performance-video-2024`
3. **Less shareable** - Numeric IDs don't convey meaning
4. **Harder to remember** - "What was that item number again?"

---

## The Solution

```sql
-- Items table now has slug field
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,  -- ← New field
  data TEXT NOT NULL,
  public BOOLEAN DEFAULT 0,
  ...
);

CREATE INDEX idx_items_slug ON items(slug);
```

**Consistent URL Patterns**:
```
Collections: /collections/music
Collections: /collections/experimental-work

Items:       /items/performance-video-2024
Items:       /items/my-thoughts-on-ai
```

---

## Slug Generation

### Auto-Generate from Title

```javascript
function generateSlug(title, existingSlugs = []) {
  // 1. Lowercase
  // 2. Replace non-alphanumeric with hyphens
  // 3. Trim hyphens from edges
  // 4. Limit to 50 characters
  let slug = title.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 50);
  
  // Handle duplicates by appending counter
  let finalSlug = slug;
  let counter = 2;
  while (existingSlugs.includes(finalSlug)) {
    finalSlug = `${slug}-${counter}`;
    counter++;
  }
  
  return finalSlug;
}
```

### Examples

| Title | Generated Slug |
|-------|----------------|
| "Performance Video 2024" | `performance-video-2024` |
| "My Thoughts on AI!" | `my-thoughts-on-ai` |
| "3D Visualization: WebGL" | `3d-visualization-webgl` |
| "Test" (duplicate) | `test-2` |

---

## Benefits

✅ **Consistency** - Same pattern as collections  
✅ **SEO-friendly** - Descriptive URLs rank better  
✅ **Human-readable** - Easy to understand and share  
✅ **Memorable** - Easier to reference in conversations  
✅ **Stable** - Can preserve slugs across exports/imports  

---

## Implementation Details

### Creation Flow

1. User enters title: "Performance Video 2024"
2. System auto-generates slug: `performance-video-2024`
3. User can manually edit slug if desired
4. System validates uniqueness before saving

### Validation

```javascript
// Slug validation rules
const slugPattern = /^[a-z0-9-]+$/;

function validateSlug(slug) {
  if (!slug || slug.trim() === '') {
    return { valid: false, error: 'Slug is required' };
  }
  
  if (!slugPattern.test(slug)) {
    return { valid: false, error: 'Slug must be lowercase alphanumeric with hyphens' };
  }
  
  if (slug.length > 100) {
    return { valid: false, error: 'Slug must be 100 characters or less' };
  }
  
  // Check uniqueness (database query)
  const exists = db.prepare('SELECT 1 FROM items WHERE slug = ? AND id != ?').get(slug, itemId);
  if (exists) {
    return { valid: false, error: 'Slug must be unique' };
  }
  
  return { valid: true };
}
```

### URL Routing

**VitePress Dynamic Routes**:
```javascript
// docs/items/[slug].paths.js
export default {
  async paths() {
    const items = await getAllPublicItems();
    return items.map(item => ({
      params: { slug: item.slug }
    }));
  }
};

// docs/items/[slug].md - Page component
<script setup>
import { useData } from 'vitepress';
const { params } = useData();
const slug = params.slug;  // e.g., "performance-video-2024"
</script>
```

---

## Migration Path

### For New Projects

✅ Use the updated schema - slugs required from the start

### For Existing Projects

**Step 1: Add slug column**:
```sql
ALTER TABLE items ADD COLUMN slug TEXT;
```

**Step 2: Generate slugs** (application code):
```javascript
const items = db.prepare('SELECT id, title FROM items').all();
const usedSlugs = new Set();

for (const item of items) {
  const slug = generateSlug(item.title, Array.from(usedSlugs));
  db.prepare('UPDATE items SET slug = ? WHERE id = ?').run(slug, item.id);
  usedSlugs.add(slug);
}
```

**Step 3: Add UNIQUE constraint**:
```sql
CREATE UNIQUE INDEX idx_items_slug ON items(slug);
```

**Step 4: Add NOT NULL constraint** (SQLite requires table recreation):
```sql
-- Backup first!
-- Then recreate table with slug NOT NULL
```

---

## Impact on System

### Specs Requiring Updates

**Spec 010 (Multi-Type Creative Work)**:
- ✅ Add slug field to items table
- ✅ Auto-generate slugs on item creation
- ✅ Allow manual slug editing in UI
- ✅ Validate slug uniqueness

**Spec 008 (Item Sharing)**:
- ✅ Update canonical URLs: `/items/[id]` → `/items/[slug]`
- ✅ Open Graph meta tags use slug URLs
- ✅ Bluesky posts use slug URLs

**Spec 012 (Workbook View)**:
- ✅ Update item navigation to use slugs
- ✅ Update URL query params if needed

**All Specs with Item Links**:
- ✅ Update internal links to use slugs instead of IDs

### Backwards Compatibility

**Option 1: Support both ID and slug**:
```javascript
// Route by slug (preferred)
/items/performance-video-2024

// Also support ID (redirect to slug)
/items/42 → redirect to /items/performance-video-2024
```

**Option 2: Slug only** (simpler, recommended):
```javascript
// Only route by slug
/items/performance-video-2024  ✓
/items/42  → 404
```

---

## Summary

### All 5 Schema Improvements

1. ✅ **Item slugs** - URL-friendly navigation for items
2. ✅ **URL to JSON** - Type-specific URLs in appropriate JSON fields
3. ✅ **Consistent `public` boolean** - Items & collections use same pattern
4. ✅ **Collection tags** - Organize collections themselves
5. ✅ **Related collections** - Link collections together

### Final Items Schema

```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,  -- ← New!
  data TEXT NOT NULL,
  public BOOLEAN DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

**Core Fields**: All universal across all types  
**Type-Specific**: All in JSON data column  
**Navigation**: Both items and collections use slugs  

---

**Status**: Complete ✅  
**Documents Updated**: DATABASE-SCHEMA.md, SCHEMA-IMPROVEMENTS.md  
**Version**: DATABASE-SCHEMA.md v1.3.0
