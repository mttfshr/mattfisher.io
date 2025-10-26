# Data Model: Social Bookmark Sync

**Feature**: 002-social-bookmark-sync | **Date**: 2025-10-25

## Entities

### 1. `platform_connections`

Stores OAuth credentials and connection metadata for each connected platform.

```sql
CREATE TABLE platform_connections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL CHECK(platform IN ('youtube', 'vimeo', 'spotify', 'bandcamp', 'pinterest', 'browser')),
  username TEXT,  -- Platform username/email (if available)
  oauth_token_file TEXT,  -- Path to encrypted token file (e.g., '~/.mattfisher/youtube-token.json.enc')
  scopes TEXT,  -- JSON array of OAuth scopes granted
  connected_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_synced_at TEXT,
  UNIQUE(platform)  -- One connection per platform
);
```

**Fields**:
- `platform`: Platform identifier (youtube, vimeo, spotify, bandcamp, pinterest, browser)
- `username`: User's platform account name (optional, for display)
- `oauth_token_file`: Path to encrypted OAuth token file (separate file per platform for security)
- `scopes`: JSON array of granted OAuth scopes (e.g., `["https://www.googleapis.com/auth/youtube.readonly"]`)
- `connected_at`: When user connected this platform
- `last_synced_at`: Timestamp of most recent successful sync

---

### 2. `items` (Extended)

Extends existing `items` table from spec 001 with source attribution fields.

```sql
-- Add columns to existing items table
ALTER TABLE items ADD COLUMN source_platform TEXT;  -- 'youtube', 'vimeo', etc. (NULL for manual pins)
ALTER TABLE items ADD COLUMN source_item_id TEXT;  -- Platform-specific ID (e.g., YouTube video ID)
ALTER TABLE items ADD COLUMN imported_at TEXT;  -- When this pin was imported
ALTER TABLE items ADD COLUMN url_hash TEXT;  -- SHA-256 hash of normalized URL for duplicate detection

CREATE INDEX idx_items_source_platform ON items(source_platform);
CREATE UNIQUE INDEX idx_items_url_hash ON items(url_hash);
```

**New Fields**:
- `source_platform`: Which platform this pin was imported from (NULL = manually created)
- `source_item_id`: Platform's unique ID for this item (enables future refresh/update)
- `imported_at`: Import timestamp
- `url_hash`: SHA-256 hash of normalized URL (for duplicate detection)

**Example Row** (imported YouTube like):
```json
{
  "id": 42,
  "type": "pin",
  "title": "Modular Synthesis Tutorial",
  "url": "https://youtube.com/watch?v=dQw4w9WgXcQ",
  "data": {
    "tags": ["#youtube-liked", "#music", "#synthesis"],
    "notes": "Great intro to Eurorack",
    "thumbnail": "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg"
  },
  "source_platform": "youtube",
  "source_item_id": "dQw4w9WgXcQ",
  "imported_at": "2025-10-25T14:30:00Z",
  "url_hash": "a3f5e8..."
}
```

---

### 3. `sync_events`

Logs each sync operation for history tracking and debugging.

```sql
CREATE TABLE sync_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT,
  status TEXT NOT NULL CHECK(status IN ('in_progress', 'success', 'failure')),
  new_pins_count INTEGER DEFAULT 0,
  duplicates_skipped_count INTEGER DEFAULT 0,
  errors_count INTEGER DEFAULT 0,
  error_message TEXT  -- JSON array of error details
);

CREATE INDEX idx_sync_events_platform ON sync_events(platform);
CREATE INDEX idx_sync_events_started_at ON sync_events(started_at DESC);
```

**Fields**:
- `platform`: Which platform was synced
- `started_at`, `completed_at`: Sync duration timestamps
- `status`: in_progress → success/failure
- `new_pins_count`, `duplicates_skipped_count`, `errors_count`: Summary stats
- `error_message`: JSON array of errors encountered

---

## Common Queries

### Check if URL already exists (duplicate detection)
```sql
SELECT id FROM items WHERE url_hash = ? LIMIT 1;
```

### Get all imported pins from a platform
```sql
SELECT * FROM items WHERE source_platform = ? ORDER BY imported_at DESC;
```

### Get sync history for a platform
```sql
SELECT * FROM sync_events WHERE platform = ? ORDER BY started_at DESC LIMIT 10;
```

### Get last sync timestamp
```sql
SELECT last_synced_at FROM platform_connections WHERE platform = ?;
```

---

## Data Flow

1. **Connect Platform**:
   ```
   User clicks "Connect YouTube"
   → OAuth flow → token received
   → Encrypt token → save to ~/.mattfisher/youtube-token.json.enc
   → INSERT INTO platform_connections (platform, oauth_token_file, connected_at)
   ```

2. **Sync Bookmarks**:
   ```
   User clicks "Sync Now" for YouTube
   → INSERT sync_event (status='in_progress')
   → Load encrypted token from file
   → Fetch liked videos from YouTube API
   → For each video:
      - Normalize URL → compute hash
      - Check if url_hash exists
      - If not exists: INSERT INTO items (url, title, thumbnail, source_platform='youtube', url_hash=...)
      - If exists: Skip (increment duplicates_skipped_count)
   → UPDATE sync_event (status='success', new_pins_count=..., duplicates_skipped_count=...)
   → UPDATE platform_connections SET last_synced_at = now()
   ```

3. **View Imported Pins**:
   ```
   User filters by "YouTube Likes"
   → SELECT * FROM items WHERE source_platform = 'youtube'
   → Render pins on canvas with source badge
   ```
