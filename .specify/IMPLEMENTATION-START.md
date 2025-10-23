# Implementation Start: SQLite + JSON Architecture

**Status**: Ready to begin
**Decision**: ADR-006 Accepted (2025-10-22)
**Architecture**: SQLite + JSON columns for structured data, markdown for authored documents

## Quick Start (5 minutes)

### 1. Install better-sqlite3
```bash
npm install better-sqlite3
npm install --save-dev @types/better-sqlite3  # If using TypeScript
```

### 2. Create database file
```bash
mkdir -p data
touch data/mattfisher.db
```

### 3. Create initial schema
Create `scripts/db/init-schema.js`:

```javascript
import Database from 'better-sqlite3';

const db = new Database('data/mattfisher.db');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS pins (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    source TEXT,
    data JSON,
    created_at TEXT NOT NULL,
    updated_at TEXT
  );

  CREATE TABLE IF NOT EXISTS collections (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    visibility TEXT NOT NULL DEFAULT 'private',
    data JSON,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS collection_pins (
    collection_id TEXT NOT NULL,
    pin_id TEXT NOT NULL,
    position JSON,
    added_at TEXT NOT NULL,
    PRIMARY KEY (collection_id, pin_id),
    FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
    FOREIGN KEY (pin_id) REFERENCES pins(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS tags (
    name TEXT PRIMARY KEY
  );

  CREATE TABLE IF NOT EXISTS pin_tags (
    pin_id TEXT NOT NULL,
    tag_name TEXT NOT NULL,
    PRIMARY KEY (pin_id, tag_name),
    FOREIGN KEY (pin_id) REFERENCES pins(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_name) REFERENCES tags(name) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS videos (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    vimeo_id TEXT,
    duration INTEGER,
    public INTEGER NOT NULL DEFAULT 0,
    data JSON,
    created_at TEXT NOT NULL
  );

  -- Indexes for common queries
  CREATE INDEX IF NOT EXISTS idx_pins_source ON pins(source);
  CREATE INDEX IF NOT EXISTS idx_pins_created ON pins(created_at);
  CREATE INDEX IF NOT EXISTS idx_collections_visibility ON collections(visibility);
  CREATE INDEX IF NOT EXISTS idx_videos_public ON videos(public);

  -- JSON indexes (requires SQLite 3.38+)
  CREATE INDEX IF NOT EXISTS idx_pins_data_artist ON pins(json_extract(data, '$.artist'));
  CREATE INDEX IF NOT EXISTS idx_pins_data_year ON pins(json_extract(data, '$.year'));
`);

console.log('✓ Database schema created');

db.close();
```

Run it:
```bash
node scripts/db/init-schema.js
```

### 4. Test with sample data

Create `scripts/db/test-insert.js`:

```javascript
import Database from 'better-sqlite3';

const db = new Database('data/mattfisher.db');

// Insert a pin
const insertPin = db.prepare(`
  INSERT INTO pins (id, title, url, source, data, created_at)
  VALUES (?, ?, ?, ?, json(?), ?)
`);

insertPin.run(
  'pin-test-001',
  'Test Jazz Album',
  'https://open.spotify.com/album/test123',
  'spotify',
  JSON.stringify({
    artist: 'Test Artist',
    year: 2024,
    tags: ['jazz', 'test'],
    supportLinks: []
  }),
  new Date().toISOString()
);

// Insert a collection
const insertCollection = db.prepare(`
  INSERT INTO collections (id, name, visibility, data, created_at)
  VALUES (?, ?, ?, json(?), ?)
`);

insertCollection.run(
  'coll-test-001',
  'Test Jazz Collection',
  'public',
  JSON.stringify({
    description: 'My favorite jazz albums'
  }),
  new Date().toISOString()
);

// Link pin to collection with position
const insertCollectionPin = db.prepare(`
  INSERT INTO collection_pins (collection_id, pin_id, position, added_at)
  VALUES (?, ?, json(?), ?)
`);

insertCollectionPin.run(
  'coll-test-001',
  'pin-test-001',
  JSON.stringify({ x: 150, y: 200, z: 0 }),
  new Date().toISOString()
);

// Add tags
db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)').run('jazz');
db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)').run('test');

db.prepare('INSERT INTO pin_tags (pin_id, tag_name) VALUES (?, ?)').run('pin-test-001', 'jazz');
db.prepare('INSERT INTO pin_tags (pin_id, tag_name) VALUES (?, ?)').run('pin-test-001', 'test');

console.log('✓ Sample data inserted');

// Query it back
const getPin = db.prepare(`
  SELECT
    p.*,
    json_extract(cp.position, '$.x') as x,
    json_extract(cp.position, '$.y') as y,
    GROUP_CONCAT(pt.tag_name) as tags
  FROM pins p
  LEFT JOIN collection_pins cp ON p.id = cp.pin_id AND cp.collection_id = ?
  LEFT JOIN pin_tags pt ON p.id = pt.pin_id
  WHERE p.id = ?
  GROUP BY p.id
`);

const result = getPin.get('coll-test-001', 'pin-test-001');
console.log('\nQueried pin:', JSON.stringify(result, null, 2));

db.close();
```

Run it:
```bash
node scripts/db/test-insert.js
```

### 5. View database with GUI

**Option A: DB Browser for SQLite** (Free, cross-platform)
- Download: https://sqlitebrowser.org/
- Open `data/mattfisher.db`
- Browse tables, run queries

**Option B: TablePlus** (Free for 2 connections)
- Download: https://tableplus.com/
- Create new SQLite connection
- Select `data/mattfisher.db`

**Option C: Command line**
```bash
sqlite3 data/mattfisher.db
# Then run queries:
# .schema pins
# SELECT * FROM pins;
# .exit
```

## What This Unblocks

Now that ADR-006 is accepted, you can:

### 1. Update Spec 001 Plan
- Change data model from "JSON files" to "SQLite schema"
- Update query examples to use SQL
- Update dev UI to query database

### 2. Update Spec 009 Plan
- Change support links storage from "pin JSON files" to "pins.data JSON column"
- Update search queries to use SQLite
- Update attachment logic to INSERT into database

### 3. Create Migration Script
Convert existing markdown content to database:
```bash
scripts/migrate/
├── parse-pins.js        # Parse docs/pins/*.md → SQLite
├── parse-videos.js      # Parse docs/workbook/videos/*.md → SQLite
├── verify-migration.js  # Check all data migrated correctly
```

### 4. Build Dev UI
Create Vue components that query/update SQLite:
```
docs/.vitepress/dev-tools/
├── PinEditor.vue           # CRUD for pins
├── CollectionManager.vue   # CRUD for collections
├── SpatialCanvas.vue       # Drag pins, save positions
└── DatabaseBrowser.vue     # General SQL query tool
```

## Common Operations

### Insert Pin
```javascript
const db = new Database('data/mattfisher.db');

const insertPin = db.prepare(`
  INSERT INTO pins (id, title, url, source, data, created_at)
  VALUES (?, ?, ?, ?, json(?), ?)
`);

insertPin.run(
  generateId(),
  title,
  url,
  source,
  JSON.stringify({ artist, year, tags: [], supportLinks: [] }),
  new Date().toISOString()
);
```

### Query Pins by Tag
```javascript
const getPinsByTag = db.prepare(`
  SELECT p.* FROM pins p
  JOIN pin_tags pt ON p.id = pt.pin_id
  WHERE pt.tag_name = ?
`);

const jazzPins = getPinsByTag.all('jazz');
```

### Get Pin with Position in Collection
```javascript
const getPinInCollection = db.prepare(`
  SELECT
    p.*,
    json_extract(p.data, '$.artist') as artist,
    json_extract(cp.position, '$.x') as x,
    json_extract(cp.position, '$.y') as y
  FROM pins p
  JOIN collection_pins cp ON p.id = cp.pin_id
  WHERE cp.collection_id = ? AND p.id = ?
`);

const pin = getPinInCollection.get('coll-jazz', 'pin-001');
```

### Export to JSON
```javascript
const exportPins = db.prepare(`
  SELECT json_group_array(
    json_object(
      'id', id,
      'title', title,
      'url', url,
      'source', source,
      'data', json(data),
      'created_at', created_at
    )
  ) as json FROM pins
`);

const jsonExport = exportPins.get().json;
fs.writeFileSync('exports/pins.json', jsonExport);
```

## Troubleshooting

### "Database is locked"
- SQLite only allows one writer at a time
- Use `db.pragma('journal_mode = WAL')` for better concurrency
- Or use prepared statements in transactions

### "JSON functions not working"
- Check SQLite version: `sqlite3 --version` (need 3.38+)
- better-sqlite3 bundles recent SQLite, should work out of box

### "Foreign key constraint failed"
- SQLite foreign keys are off by default
- Enable: `db.pragma('foreign_keys = ON')`

## Next Session Tasks

1. **Run the quick start** (create database, insert sample data)
2. **Open in DB Browser** (visualize the schema)
3. **Create migration script** (convert existing markdown → SQLite)
4. **Update spec 001 plan** (JSON files → SQLite schema)
5. **Begin building dev UI** (Vue components for CRUD)

## Resources

- **better-sqlite3 docs**: https://github.com/WiseLibs/better-sqlite3/wiki
- **SQLite JSON functions**: https://www.sqlite.org/json1.html
- **DB Browser for SQLite**: https://sqlitebrowser.org/
- **SQL tutorial**: https://www.sqlitetutorial.net/

---

**Ready to start?** Run the quick start above and you'll have a working SQLite database in 5 minutes!
