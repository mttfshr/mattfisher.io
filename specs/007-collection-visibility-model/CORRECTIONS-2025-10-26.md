# Spec 007 Corrections - 2025-10-26

## Summary

Updated Spec 007 (Collection Visibility Model) to align with authoritative DATABASE-SCHEMA.md. The spec previously described collections as YAML/JSON config files, but the actual implementation uses SQLite database records.

## Key Corrections Made

### 1. Storage Mechanism
- **OLD (Incorrect)**: Collections defined in `collections.yaml` config file
- **NEW (Correct)**: Collections stored as records in SQLite `collections` table

### 2. Visibility Field
- **OLD (Incorrect)**: `visibility` TEXT field with values 'public' or 'private'  
- **NEW (Correct)**: `public` BOOLEAN field with values 0 (private) or 1 (public)
- **Rationale**: Consistency with `items` table, simpler queries, better performance

### 3. Collections are Database Entities
- **OLD (Incorrect)**: "Collections are virtual groupings... not separate database entities"
- **NEW (Correct)**: Collections ARE database entities with full schema (id, name, slug, description, tag_query, data, public, sort_order, timestamps)

### 4. Tag Query Storage
- **OLD (Incorrect)**: Tag queries defined in config file metadata
- **NEW (Correct)**: Tag queries stored in `tag_query` column as JSON AST

### 5. Collection Features Added
- **NEW**: Collections can have their own tags (via `data.tags` array)
- **NEW**: Collections can reference other collections (via `data.related_collections` array)
- **NEW**: Collections have `sort_order` field ('manual', 'date', 'alpha')

## Schema Reference

```sql
CREATE TABLE collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  tag_query TEXT NOT NULL,     -- JSON AST
  data TEXT,                    -- JSON: {tags, related_collections, viewport_state}
  public BOOLEAN DEFAULT 0,     -- 0=private, 1=public
  sort_order TEXT DEFAULT 'manual',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

## Implementation Impact

### Data Loaders
- **Dev mode**: `SELECT * FROM collections` (show all)
- **Production mode**: `SELECT * FROM collections WHERE public = 1` (show only public)

### Collection Management
- No admin UI path required (collections managed via database)
- Direct SQL inserts/updates for creating collections
- Future: Could add UI tools, but core mechanism is database

### Tag Query Evaluation
- Stored as JSON AST in database
- Evaluated in JavaScript/application code
- Supports AND, OR, NOT operators

## Files Updated

1. `/specs/007-collection-visibility-model/spec.md` - Complete rewrite aligning with schema
2. `/docs/collections/index.md` - Fixed indentation bug, updated empty state message

## Validation

✅ Spec now matches DATABASE-SCHEMA.md (authoritative source)
✅ Collections index page renders correctly
✅ Database structure verified with existing data
✅ No config file references remain in spec

## Next Steps

- Implement tag query evaluation engine
- Build individual collection pages (`/collections/[slug]`)
- Test public/private filtering in production builds
- Consider UI tools for collection management (optional)
