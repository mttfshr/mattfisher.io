 id = 1;"
```

---

## Migration Examples

### Example 1: Video from Markdown

**Input** (`docs/videos/performance-2024.md`):
```markdown
---
title: Performance 2024
vimeo_id: 123456789
duration: 180
thumbnail: https://i.vimeocdn.com/video/123_640.jpg
tags: performance, live, experimental
date: 2024-10-15
public: true
---

A live performance captured in 2024.
```

**Output** (database):
```json
{
  "type": "video",
  "title": "Performance 2024",
  "slug": "performance-2024",
  "data": {
    "vimeo_id": "123456789",
    "duration": 180,
    "thumbnail": "https://i.vimeocdn.com/video/123_640.jpg",
    "tags": ["performance", "live", "experimental"],
    "description": "A live performance captured in 2024."
  },
  "public": 1,
  "created_at": "2024-10-15T00:00:00.000Z"
}
```

---

### Example 2: Post from Markdown

**Input** (`docs/posts/my-article.md`):
```markdown
---
title: Thoughts on Creative Process
date: 2025-10-20
tags: writing, process
excerpt: Brief reflections on methodology
---

# Creative Process

Some detailed thoughts about creative methodology...
```

**Output** (database):
```json
{
  "type": "post",
  "title": "Thoughts on Creative Process",
  "slug": "thoughts-on-creative-process",
  "data": {
    "content": "# Creative Process\n\nSome detailed thoughts...",
    "publish_date": "2025-10-20",
    "excerpt": "Brief reflections on methodology",
    "tags": ["writing", "process"]
  },
  "public": 1
}
```

---

### Example 3: Bulk Import from JSON

**Input** (`data/export.json`):
```json
[
  {
    "type": "pin",
    "title": "Interesting Article",
    "url": "https://example.com/article",
    "tags": ["research", "reading"],
    "created": "2025-10-15"
  }
]
```

**Script**:
```javascript
import Database from 'better-sqlite3';
import fs from 'fs';
import { generateSlug } from '../docs/.vitepress/utils/slug.js';

const db = new Database('data/mattfisher.db');
const items = JSON.parse(fs.readFileSync('data/export.json', 'utf-8'));

const insertStmt = db.prepare(`
  INSERT INTO items (type, title, slug, data, public, created_at)
  VALUES (?, ?, ?, json(?), ?, ?)
`);

const existingSlugs = db.prepare('SELECT slug FROM items').all().map(r => r.slug);

for (const item of items) {
  const slug = generateSlug(item.title, existingSlugs);
  existingSlugs.push(slug);
  
  const data = {
    source_url: item.url,
    tags: item.tags,
    source: 'web'
  };
  
  insertStmt.run(
    item.type,
    item.title,
    slug,
    JSON.stringify(data),
    1,
    item.created
  );
}

console.log(`Imported ${items.length} items`);
db.close();
```

---

## Validation After Migration

### Check Data Integrity

```javascript
import Database from 'better-sqlite3';
import { validators } from '../docs/.vitepress/services/validators.js';

const db = new Database('data/mattfisher.db');
const items = db.prepare('SELECT * FROM items').all();

let errors = 0;

for (const item of items) {
  const data = JSON.parse(item.data);
  const result = validators.validateItem(item.type, data);
  
  if (!result.valid) {
    console.error(`❌ Item ${item.id} (${item.title}):`, result.errors);
    errors++;
  }
}

console.log(`\n✅ Validated ${items.length} items`);
if (errors > 0) {
  console.error(`⚠️  Found ${errors} items with validation errors`);
} else {
  console.log('✅ All items valid!');
}

db.close();
```

---

## Rollback Procedure

If migration fails or produces incorrect results:

### Option 1: Restore from Backup

```bash
# Restore database backup
cp data/mattfisher-backup-YYYYMMDD.db data/mattfisher.db

# Restore markdown files
tar -xzf content-backup-YYYYMMDD.tar.gz
```

### Option 2: Clear Items Table

```bash
sqlite3 data/mattfisher.db "DELETE FROM items;"
sqlite3 data/mattfisher.db "DELETE FROM sqlite_sequence WHERE name='items';"
```

Then re-run migration with fixes.

---

## Common Issues

### Issue 1: Duplicate Slugs

**Problem**: Multiple items with same title generate duplicate slugs.

**Solution**: Slug generator automatically appends `-2`, `-3`, etc.

```javascript
const slug = generateSlug(title, existingSlugs);
```

### Issue 2: Missing Required Fields

**Problem**: Source content lacks required fields for type.

**Solution**: Provide defaults or skip items:

```javascript
if (!frontmatter.vimeo_id) {
  console.warn(`Skipping video without vimeo_id: ${title}`);
  continue;
}
```

### Issue 3: Invalid JSON in Data

**Problem**: Special characters break JSON parsing.

**Solution**: Properly escape when stringifying:

```javascript
const data = JSON.stringify(dataObject); // Handles escaping automatically
```

### Issue 4: Date Format Inconsistencies

**Problem**: Various date formats in source data.

**Solution**: Normalize to ISO 8601:

```javascript
function normalizeDate(dateString) {
  const date = new Date(dateString);
  return date.toISOString();
}
```

---

## Post-Migration Checklist

- [ ] All markdown files migrated
- [ ] Item counts match expected numbers
- [ ] All slugs are unique
- [ ] All items pass validation
- [ ] Public/private flags correct
- [ ] Tags properly parsed
- [ ] Created dates preserved
- [ ] Type-specific fields populated
- [ ] Test Show mode build works
- [ ] Test Create mode admin overlay
- [ ] Backup original files
- [ ] Update documentation

---

## Verification Queries

```sql
-- Count items by type
SELECT type, COUNT(*) as count FROM items GROUP BY type;

-- Check for duplicate slugs
SELECT slug, COUNT(*) as count FROM items GROUP BY slug HAVING count > 1;

-- Find items missing required fields
SELECT id, type, title FROM items 
WHERE type = 'video' 
AND json_extract(data, '$.vimeo_id') IS NULL;

-- Check public/private distribution
SELECT public, COUNT(*) as count FROM items GROUP BY public;

-- Sample data check
SELECT id, type, title, slug, 
       json_extract(data, '$.tags') as tags
FROM items LIMIT 10;
```

---

## Ongoing Maintenance

### Adding New Items

After migration, add new items via:

1. **Admin Overlay** (Create mode): Use the UI buttons
2. **itemsService**: Direct service calls
3. **Seed scripts**: Batch additions

### Updating Migrated Items

```javascript
import { itemsService } from '../docs/.vitepress/services/items.js';

// Update by ID
itemsService.update(42, {
  title: 'Updated Title',
  public: true,
  data: { /* updated data */ }
});

// Update by slug
const item = itemsService.getBySlug('old-slug');
itemsService.update(item.id, { slug: 'new-slug' });
```

---

## Alternative Migration Tools

### CSV to Items

For bulk CSV imports:

```javascript
import Database from 'better-sqlite3';
import fs from 'fs';
import { parse } from 'csv-parse/sync';

const csv = fs.readFileSync('data/items.csv', 'utf-8');
const records = parse(csv, { columns: true });

const db = new Database('data/mattfisher.db');
const stmt = db.prepare(`
  INSERT INTO items (type, title, slug, data, public)
  VALUES (?, ?, ?, json(?), ?)
`);

for (const record of records) {
  stmt.run(
    record.type,
    record.title,
    record.slug,
    JSON.stringify({ /* build from CSV columns */ }),
    record.public === 'true' ? 1 : 0
  );
}

db.close();
```

---

## References

- **Item Type Schemas**: `/docs/schemas/item-types.md`
- **Database Schema**: `/DATABASE-SCHEMA.md`
- **Slug Generator**: `docs/.vitepress/utils/slug.js`
- **Items Service**: `docs/.vitepress/services/items.js`
- **Validators**: `docs/.vitepress/services/validators.js`

---

## Support

For migration issues:
1. Check validation errors first
2. Verify source data format
3. Test with small batches
4. Keep backups before large migrations
5. Review migration logs for errors

**Migration complete!** Your content is now in the unified items table.
