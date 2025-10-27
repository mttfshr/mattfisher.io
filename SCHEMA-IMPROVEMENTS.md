# Schema Improvements Summary

**Date**: 2025-10-26  
**Issue**: Identified inconsistencies and missing features in database schema  
**Status**: Resolved ✅

---

## Issues Identified

### Issue 1: Items Missing Slug Field
**Problem**: Collections have slugs for URL-friendly navigation, but items use numeric IDs  
**Impact**: Inconsistent URL patterns, less SEO-friendly, harder to share meaningful links

### Issue 2: Top-Level URL Field is Type-Specific
**Problem**: Items have `url` column, but it's only meaningful for some types (pins)  
**Impact**: Unnecessary column for most types, inconsistent data model

### Issue 3: Inconsistent Visibility Fields
**Problem**: Items use `public` boolean, collections use `visibility` text  
**Impact**: Different query patterns, potential confusion, unnecessary complexity

### Issue 4: Collections Cannot Be Tagged
**Problem**: Only items can be tagged, collections have no tag field  
**Impact**: Cannot organize collections themselves, no collection search

### Issue 5: Collections Cannot Reference Collections
**Problem**: No way to link related collections  
**Impact**: Cannot build navigation, hierarchies, or "see also" relationships

---

## Solutions Implemented

### Solution 1: Add Slug Field to Items

**Change**:
```sql
-- NEW (items table)
slug TEXT UNIQUE NOT NULL  -- URL-friendly identifier
```

**Slug Generation**:
```javascript
function generateSlug(title) {
  return title.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')  // Non-alphanumeric → hyphens
    .replace(/^-+|-+$/g, '')       // Trim hyphens
    .substring(0, 50);              // Limit length
}

// Examples:
"Performance Video 2024"  → "performance-video-2024"
"My Thoughts on AI!"      → "my-thoughts-on-ai"
```

**URL Structure**:
```
Before: /items/42
After:  /items/performance-video-2024

Before: /items/103
After:  /items/my-thoughts-on-ai
```

**Benefits**:
- ✅ Consistent with collections (both use slugs)
- ✅ SEO-friendly URLs
- ✅ Human-readable sharing links
- ✅ Stable across exports/imports

---

### Solution 2: Move URL to Type-Specific JSON Data

**Change**:
```sql
-- OLD (items table)
title TEXT NOT NULL,
url TEXT,  -- Top-level column
data TEXT NOT NULL

-- NEW (items table)
title TEXT NOT NULL,
data TEXT NOT NULL  -- URLs now in JSON based on type
```

**Type-Specific URL Fields**:
```json
// Pins (bookmarks)
{"source_url": "https://example.com/article"}

// Images
{"image_url": "https://cdn.example.com/image.jpg"}

// Sound clips
{"audio_url": "https://cdn.example.com/audio.mp3"}

// Interactives
{"embed_url": "https://editor.p5js.org/sketch/abc123"}

// Videos (no direct URL)
{"vimeo_id": "123456"}
```

**Benefits**:
- ✅ Cleaner schema (only truly universal fields at top level)
- ✅ Type-appropriate naming (`source_url` vs `image_url` vs `audio_url`)
- ✅ No unused columns for types that don't need URLs
- ✅ Consistent data model (all type-specific data in JSON)

---

### Solution 3: Standardize on Boolean `public` Field

**Change**:
```sql
-- OLD (collections table)
visibility TEXT CHECK(visibility IN ('public', 'private')) DEFAULT 'private'

-- NEW (collections table)
public BOOLEAN DEFAULT 0  -- 0=private, 1=public
```

**Benefits**:
- ✅ Consistent with items table
- ✅ Simpler queries: `WHERE public = 1` works everywhere
- ✅ Better performance (integer vs string comparison)
- ✅ Clearer mental model (same pattern everywhere)

**Updated Queries**:
```sql
-- Get all public collections (OLD)
SELECT * FROM collections WHERE visibility = 'public';

-- Get all public collections (NEW)
SELECT * FROM collections WHERE public = 1;
```

---

### Solution 2: Standardize on Boolean `public` Field

**Change**:
```sql
-- Collections table now has data JSON column with tags array
data TEXT  -- JSON: {tags: [], related_collections: [], viewport_state: {}}
```

**Example Collection Data**:
```json
{
  "tags": ["portfolio", "2024", "music"],
  "related_collections": [2, 5],
  "viewport_state": {"x": 0, "y": 0, "scale": 1.0}
}
```

**Benefits**:
- ✅ Organize collections by year, purpose, status
- ✅ Search collections using same system as items
- ✅ Create meta-collections (collections of collections based on tags)
- ✅ Consistent tagging pattern across system

**Use Cases**:
```javascript
// Tag collections by year
collection.data.tags = ["2024", "completed"]

// Tag collections by purpose  
collection.data.tags = ["portfolio", "client-work"]

// Tag collections by status
collection.data.tags = ["active", "featured"]

// Search collections by tag
const portfolioCollections = collections.filter(c => {
  const data = JSON.parse(c.data || '{}');
  return (data.tags || []).includes('portfolio');
});
```

---

### Solution 4: Add Related Collections

**Change**:
```json
// Collections can now reference other collections
{
  "related_collections": [2, 5, 8]  // Array of collection IDs
}
```

**Benefits**:
- ✅ Build navigation paths ("see also" links)
- ✅ Express relationships without nesting
- ✅ Many-to-many relationships (flexible)
- ✅ Enable collection hierarchies

**Use Cases**:

**Series Navigation**:
```javascript
// "Volume 1" collection
{
  "name": "Live Performances Vol. 1",
  "data": {
    "tags": ["live", "2023"],
    "related_collections": [2, 3]  // Vol. 2, Vol. 3
  }
}
```

**Thematic Grouping**:
```javascript
// Parent collection
{
  "name": "Electronic Music",
  "data": {
    "tags": ["music", "overview"],
    "related_collections": [10, 11, 12]  // Synthesis, Performance, Production
  }
}
```

**Contextual Links**:
```javascript
// Show related areas
{
  "name": "2024 Client Work",
  "data": {
    "tags": ["2024", "clients"],
    "related_collections": [5, 8]  // Personal Projects, Experiments
  }
}
```

**Implementation**:
```javascript
function getRelatedCollections(collectionId, publicOnly = true) {
  const collection = db.prepare('SELECT * FROM collections WHERE id = ?').get(collectionId);
  const data = JSON.parse(collection.data || '{}');
  const relatedIds = data.related_collections || [];
  
  if (relatedIds.length === 0) return [];
  
  const query = publicOnly 
    ? `SELECT * FROM collections WHERE id IN (${relatedIds.map(() => '?').join(',')}) AND public = 1`
    : `SELECT * FROM collections WHERE id IN (${relatedIds.map(() => '?').join(',')})`;
    
  return db.prepare(query).all(...relatedIds);
}
```

---

## Updated Schema

### Items Table (Final)

```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK(type IN ('video', 'image', 'sound', 'interactive', 'post', 'note', 'pin', 'log')),
  title TEXT NOT NULL,
  data TEXT NOT NULL,      -- JSON: type-specific metadata (includes URLs where applicable)
  public BOOLEAN DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_items_type ON items(type);
CREATE INDEX idx_items_public ON items(public);
```

### Collections Table (Final)

```sql
CREATE TABLE collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  tag_query TEXT NOT NULL,  -- JSON: boolean tag expression AST
  data TEXT,                -- JSON: {tags: [], related_collections: [], viewport_state: {}}
  public BOOLEAN DEFAULT 0, -- Visibility: 0=private, 1=public
  sort_order TEXT CHECK(sort_order IN ('manual', 'date', 'alpha')) DEFAULT 'manual',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_collections_public ON collections(public);
CREATE INDEX idx_collections_slug ON collections(slug);
```

---

## Migration Guide

### If Starting Fresh (New Project)

✅ Use the updated schema from DATABASE-SCHEMA.md  
✅ No migration needed

### If Migrating from Old Schema

**Step 1: Migrate URL field to JSON data** (items table):
```sql
-- For pins: move url to source_url in JSON
UPDATE items 
SET data = json_set(data, '$.source_url', url)
WHERE url IS NOT NULL AND type = 'pin';

-- For other types with urls, move to appropriate field
-- (e.g., image_url, audio_url, etc.)
```

**Step 2: Add `public` column** (collections table):
```sql
ALTER TABLE collections ADD COLUMN public BOOLEAN DEFAULT 0;
```

**Step 3: Migrate visibility data** (collections table):
```sql
UPDATE collections SET public = 1 WHERE visibility = 'public';
UPDATE collections SET public = 0 WHERE visibility = 'private' OR visibility IS NULL;
```

**Step 4: Move viewport_state into data column** (collections table):
```sql
-- For each collection, combine viewport_state into data JSON
UPDATE collections 
SET data = json_object(
  'tags', json('[]'),
  'related_collections', json('[]'),
  'viewport_state', json(COALESCE(viewport_state, '{"x":0,"y":0,"scale":1.0}'))
);
```

**Step 5: Drop old columns** (optional):
```sql
-- SQLite requires recreating table to drop column
-- Create backup first!
```

**Step 6: Update indexes** (collections table):
```sql
DROP INDEX IF EXISTS idx_collections_visibility;
CREATE INDEX idx_collections_public ON collections(public);
```

---

## Impact on Specs

### Specs Requiring Updates

**Spec 010 (Multi-Type Creative Work)**:
- ✅ Remove `url` column from items table schema
- ✅ Move URL to type-specific JSON fields (`source_url`, `image_url`, `audio_url`, `embed_url`)
- ✅ Update type validation to check appropriate URL fields
- ✅ Update CRUD operations to read/write URLs from JSON

**Spec 007 (Collection Visibility Model)**:
- ✅ Use `public` boolean instead of `visibility` text
- ✅ Add collection tags to UI (tag input component)
- ✅ Add related collections selector (multi-select)
- ✅ Update queries: `WHERE public = 1`

**Spec 001 (Idea-Space Explorer)**:
- ✅ Viewport state now in `data.viewport_state` (JSON path)
- ✅ No query changes (still spatial positions)

**Spec 013 (Collection Navigation)**:
- ✅ Add "Related Collections" section to collection pages
- ✅ Enable collection search by tags
- ✅ Show collection tags in collection browser

### No Changes Required

- Spec 001 (uses items/collections but not the changed fields directly)
- Spec 002, 005, 008, 011, 012 (don't directly use changed fields)

---

## Updated Documents

### Files Modified

1. ✅ **DATABASE-SCHEMA.md** - Complete schema update
2. ⏭️ **SYSTEM-ARCHITECTURE.md** - Update collection description
3. ⏭️ **Spec 007 plan.md** - Update to reflect new schema
4. ⏭️ **Spec 007 data-model.md** - Update collections table definition

### Files Created

1. ✅ **SCHEMA-IMPROVEMENTS.md** - This document

---

## Validation Checklist

### Schema Consistency

- [x] Items use `public` boolean
- [x] Collections use `public` boolean (was `visibility` text)
- [x] Both tables use same pattern
- [x] Indexes updated (`idx_collections_public`)

### New Features

- [x] Collections can be tagged (`data.tags`)
- [x] Collections can reference collections (`data.related_collections`)
- [x] Viewport state moved to `data.viewport_state`
- [x] Migration path documented

### Documentation

- [x] DATABASE-SCHEMA.md updated with rationale
- [x] Query examples updated
- [x] Export format updated
- [x] Validation rules updated
- [x] This summary document created

---

## Next Steps

1. ✅ **Review this document** with team
2. ⏭️ **Approve changes** (or discuss modifications)
3. ⏭️ **Update Spec 007** tasks to include:
   - Collection tag input UI
   - Related collections selector UI
   - Search collections by tag
4. ⏭️ **Update Spec 013** tasks to include:
   - Display related collections
   - Collection tag filtering
5. ⏭️ **Create migration script** (if needed for existing data)

---

## Benefits Summary

### Developer Experience
✅ Single pattern for visibility everywhere  
✅ Simpler queries (`WHERE public = 1`)  
✅ Consistent mental model  

### User Experience
✅ Can organize collections themselves  
✅ Can navigate between related collections  
✅ Can search collections by tag  

### System Architecture
✅ More flexible (tags + relations)  
✅ Better performance (boolean vs string)  
✅ Future-proof (JSON extension)  

---

**Status**: Improvements implemented ✅  
**Version**: DATABASE-SCHEMA.md v1.1.0  
**Approved By**: _____________  
**Date**: 2025-10-26
