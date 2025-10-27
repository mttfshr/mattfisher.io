# Schema Change Summary - URL Field

**Date**: 2025-10-26 (Update 2)  
**Issue**: Top-level `url` column is type-specific, not universal  
**Resolution**: Moved to JSON data with type-appropriate naming

---

## The Issue

```sql
-- BEFORE (inconsistent)
CREATE TABLE items (
  id INTEGER PRIMARY KEY,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT,  -- ← Only meaningful for some types!
  data TEXT NOT NULL,
  ...
);
```

**Problems**:
1. **Unused column** for most types (video, image, sound, post, note, log)
2. **Type-specific** data at top level (breaks the pattern)
3. **Generic naming** ("url") doesn't clarify purpose
4. **Inconsistent** with other type-specific fields (which are in JSON)

---

## The Solution

```sql
-- AFTER (consistent)
CREATE TABLE items (
  id INTEGER PRIMARY KEY,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  data TEXT NOT NULL,  -- ← All type-specific data here
  ...
);
```

**Type-Specific URL Fields in JSON**:

| Type | URL Field | Purpose |
|------|-----------|---------|
| **pin** | `source_url` | The bookmarked URL |
| **image** | `image_url` | Image file location |
| **sound** | `audio_url` | Audio file location |
| **interactive** | `embed_url` | iframe embed URL |
| **video** | _(no direct URL)_ | Uses `vimeo_id` instead |
| **post/note/log** | _(no URL)_ | Pure text content |

---

## Example Data

### Pin (Bookmark)
```json
{
  "type": "pin",
  "title": "Interesting Article",
  "data": {
    "source_url": "https://example.com/article",
    "source": "web",
    "tags": ["research"]
  }
}
```

### Image
```json
{
  "type": "image",
  "title": "Sunset Photo",
  "data": {
    "image_url": "https://cdn.example.com/sunset.jpg",
    "width": 1920,
    "height": 1080,
    "tags": ["photography"]
  }
}
```

### Video (No Direct URL)
```json
{
  "type": "video",
  "title": "Performance",
  "data": {
    "vimeo_id": "123456",
    "duration": 180,
    "tags": ["music"]
  }
}
```

---

## Benefits

✅ **Cleaner schema** - Only universal fields at top level  
✅ **Type-appropriate naming** - `source_url` vs `image_url` vs `audio_url`  
✅ **No unused columns** - Each type only has fields it needs  
✅ **Consistent pattern** - All type-specific data in JSON  
✅ **Future-proof** - Easy to add new URL types

---

## Total Schema Improvements

### All 4 Improvements

1. ✅ **URL field moved to JSON** (items table)
2. ✅ **Consistent `public` boolean** (items & collections)
3. ✅ **Collection tags** (organize collections)
4. ✅ **Related collections** (link collections together)

---

**Status**: Complete ✅  
**Documents Updated**: DATABASE-SCHEMA.md, SCHEMA-IMPROVEMENTS.md  
**Version**: DATABASE-SCHEMA.md v1.2.0
