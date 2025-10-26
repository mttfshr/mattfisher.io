# Contract: Sync Operation

**Feature**: 002-social-bookmark-sync | **Component**: `syncService.js`

## Overview

Handles manual bookmark sync from connected platforms. Core sync workflow: fetch saved items from platform API, normalize URLs, detect duplicates, create pins.

## Operations

### `syncPlatform(platform)`

**Purpose**: Manually sync saved items from a connected platform.

**Parameters**:
- `platform` (string, required): Platform identifier ('youtube', 'vimeo', 'spotify', 'bandcamp', 'pinterest', 'browser')

**Returns**:
```typescript
{
  success: boolean,
  summary: {
    newPins: number,
    duplicatesSkipped: number,
    errors: number
  },
  syncEventId: number
}
```

**Workflow**:
1. Validate platform is connected (check `platform_connections` table)
2. Create sync_event record (status='in_progress')
3. Load OAuth token from encrypted file
4. Fetch saved items from platform API (paginated)
5. For each item:
   - Normalize URL → compute SHA-256 hash
   - Check `items.url_hash` for duplicate
   - If new: Create pin with source attribution
   - If duplicate: Skip, increment counter
6. Update sync_event (status='success', counts)
7. Update `platform_connections.last_synced_at`

**SQL**:
```sql
-- Check duplicate
SELECT id FROM items WHERE url_hash = ?;

-- Create pin
INSERT INTO items (type, title, url, data, source_platform, source_item_id, imported_at, url_hash)
VALUES ('pin', ?, ?, ?, ?, ?, datetime('now'), ?);

-- Update sync event
UPDATE sync_events
SET status = 'success',
    completed_at = datetime('now'),
    new_pins_count = ?,
    duplicates_skipped_count = ?
WHERE id = ?;
```

**Platform Adapters**:
```javascript
async function fetchYouTubeLikes(oauthToken) {
  const youtube = google.youtube({version: 'v3', auth: oauthClient});
  const response = await youtube.videos.list({
    part: 'snippet',
    myRating: 'like',
    maxResults: 50
  });
  return response.data.items.map(item => ({
    url: `https://youtube.com/watch?v=${item.id}`,
    title: item.snippet.title,
    thumbnail: item.snippet.thumbnails.maxres.url,
    sourceId: item.id
  }));
}
```

**Error Handling**:
- OAuth token expired → prompt reconnect
- API rate limit (429) → exponential backoff, retry
- Network error → fail sync, log error_message
- Invalid response → skip item, increment errors_count

**Performance**: <30s for 100 items, <60s for 500 items (per SC-002, SC-003)
