# Data Model: Item Sharing and Bluesky Posting

**Feature**: 008-item-sharing-and-bluesky-posting | **Date**: 2025-10-25

## Schema Extensions

This spec extends the existing `items` table from spec 001 with Bluesky posting metadata.

### `items` Table Extensions

```sql
-- Add Bluesky posting columns to existing items table
ALTER TABLE items ADD COLUMN bluesky_marked BOOLEAN DEFAULT 0;
ALTER TABLE items ADD COLUMN bluesky_posted_at TEXT;
ALTER TABLE items ADD COLUMN bluesky_post_text TEXT;
ALTER TABLE items ADD COLUMN bluesky_link_override TEXT;

CREATE INDEX idx_items_bluesky_marked ON items(bluesky_marked);
CREATE INDEX idx_items_bluesky_posted_at ON items(bluesky_posted_at);
```

**New Fields**:
- `bluesky_marked`: Boolean flag indicating item should be posted to Bluesky
- `bluesky_posted_at`: Timestamp when item was successfully posted (NULL if not posted yet)
- `bluesky_post_text`: Custom post text template or final text for this item
- `bluesky_link_override`: Optional URL override (if not using default link strategy)

**Indexes**:
- `idx_items_bluesky_marked`: Fast queries for marked items
- `idx_items_bluesky_posted_at`: Fast queries for posting queue (marked but not posted)

---

## Posting Queue Query

**Get items ready for posting**:
```sql
SELECT * FROM items
WHERE bluesky_marked = 1
  AND bluesky_posted_at IS NULL
ORDER BY created_at ASC;
```

This query returns items that:
1. Have been marked for Bluesky posting
2. Have not been posted yet (NULL timestamp)
3. Ordered by creation date (oldest first)

---

## Item Types and Link Strategy

**Creative Work** (own content):
- Types: `workbook`, `log`, `note`
- Link: Canonical Show mode URL → `https://mattfisher.io/items/[id]`

**Pins** (external content):
- Type: `pin`
- Link: Original source URL → `item.url` field

**Override**:
- If `bluesky_link_override` is set, use that regardless of type

---

## Open Graph Metadata

While not stored in database, Open Graph tags are generated at build time per item:

```html
<meta property="og:title" content="[item.title]" />
<meta property="og:description" content="[item.description]" />
<meta property="og:image" content="[item.thumbnail or default]" />
<meta property="og:url" content="https://mattfisher.io/items/[item.id]" />
<meta property="og:type" content="article" />
```

**Image Strategy by Item Type**:
- **Videos** (`workbook` with vimeo_id/youtube_id): Use video platform thumbnail
- **Images** (`workbook` with image): Use the image itself
- **Text** (`log`, `note`): Use site default OG image or generate text card
- **Pins**: Use `thumbnail` from `data` JSON or fallback to default

---

## State Transitions

```
┌─────────────┐
│   Created   │  bluesky_marked = 0
│   (default) │  bluesky_posted_at = NULL
└──────┬──────┘
       │
       │ User marks for posting
       ↓
┌─────────────┐
│   Marked    │  bluesky_marked = 1
│             │  bluesky_posted_at = NULL
└──────┬──────┘
       │
       │ Post-deployment script runs
       ↓
┌─────────────┐
│   Posted    │  bluesky_marked = 1
│             │  bluesky_posted_at = '2025-10-25T...'
└──────┬──────┘
       │
       │ User can unmark or re-mark
       ↓
    (cycle)
```

**Transitions**:
1. **Created → Marked**: User clicks "Mark for Bluesky" in Create mode
2. **Marked → Posted**: Post-deployment script successfully posts to Bluesky
3. **Posted → Marked**: User can clear `bluesky_posted_at` to re-post (rare)
4. **Marked → Created**: User can unmark by setting `bluesky_marked = 0`

---

## Example Data

### Creative Work Item (Video)
```json
{
  "id": 42,
  "type": "workbook",
  "title": "Modular Synthesis Tutorial",
  "url": null,
  "data": {
    "tags": ["#music", "#synthesis", "#video"],
    "vimeo_id": "123456789",
    "thumbnail": "https://i.vimeocdn.com/video/123_640.jpg",
    "description": "Introduction to Eurorack modular synthesis"
  },
  "bluesky_marked": 1,
  "bluesky_posted_at": "2025-10-25T14:30:00Z",
  "bluesky_post_text": "Modular Synthesis Tutorial\n\nIntroduction to Eurorack modular synthesis\n\nhttps://mattfisher.io/items/42",
  "bluesky_link_override": null
}
```

**Post Link**: `https://mattfisher.io/items/42` (canonical URL, own work)

### Pin Item (External Bookmark)
```json
{
  "id": 99,
  "type": "pin",
  "title": "History of Electronic Music",
  "url": "https://example.com/electronic-music-history",
  "data": {
    "tags": ["#music", "#history"],
    "thumbnail": "https://example.com/thumb.jpg",
    "notes": "Comprehensive timeline"
  },
  "bluesky_marked": 1,
  "bluesky_posted_at": null,
  "bluesky_post_text": "History of Electronic Music via https://example.com/electronic-music-history",
  "bluesky_link_override": null
}
```

**Post Link**: `https://example.com/electronic-music-history` (original source, pin)

---

## Configuration Storage

Bluesky authentication stored separately (not in items table):

**Option A: Environment Variables** (recommended for CI/CD):
```bash
BLUESKY_HANDLE=user.bsky.social
BLUESKY_APP_PASSWORD=abcd-1234-efgh-5678
```

**Option B: Encrypted Config File** (similar to spec 002):
```json
// ~/.mattfisher/bluesky-config.json.enc (encrypted)
{
  "handle": "user.bsky.social",
  "appPassword": "abcd-1234-efgh-5678"
}
```

---

## Common Queries

### Get posting queue
```sql
SELECT * FROM items
WHERE bluesky_marked = 1 AND bluesky_posted_at IS NULL
ORDER BY created_at ASC;
```

### Mark item for posting
```sql
UPDATE items
SET bluesky_marked = 1,
    bluesky_post_text = ?
WHERE id = ?;
```

### Record successful post
```sql
UPDATE items
SET bluesky_posted_at = datetime('now')
WHERE id = ?;
```

### Get posting history
```sql
SELECT * FROM items
WHERE bluesky_posted_at IS NOT NULL
ORDER BY bluesky_posted_at DESC
LIMIT 20;
```

### Unmark item (cancel posting)
```sql
UPDATE items
SET bluesky_marked = 0,
    bluesky_post_text = NULL,
    bluesky_link_override = NULL
WHERE id = ?;
```

---

## Integration with Spec 001

This spec extends spec 001's `items` table without breaking existing functionality:

- **Backward compatible**: New columns have defaults (0, NULL)
- **Existing items**: Unaffected (default values mean "not marked for posting")
- **Export/import**: New fields included in workspace JSON export

---

## Bluesky API Data Flow

```
┌─────────────────────┐
│  items table        │
│  (SQLite)           │
│                     │
│  bluesky_marked = 1 │
│  bluesky_posted_at  │
│  = NULL             │
└──────────┬──────────┘
           │
           │ Query queue
           ↓
┌─────────────────────┐
│  Post-deployment    │
│  script             │
│  (Node.js)          │
└──────────┬──────────┘
           │
           │ For each item:
           │ - Build post text
           │ - Determine link
           │ - Create post
           ↓
┌─────────────────────┐
│  Bluesky API        │
│  (@atproto/api)     │
│                     │
│  agent.post({       │
│    text: "...",     │
│    createdAt: ...   │
│  })                 │
└──────────┬──────────┘
           │
           │ Success
           ↓
┌─────────────────────┐
│  Update items       │
│                     │
│  bluesky_posted_at  │
│  = now()            │
└─────────────────────┘
```

---

## Summary

- **4 new fields** on `items` table
- **No new tables** (minimal schema impact)
- **State management**: Boolean flag + timestamp for posting lifecycle
- **Type-based link strategy**: Creative work → canonical URL, pins → source URL
- **Idempotent**: `bluesky_posted_at` prevents duplicate posts
- **Configuration**: Separate storage for Bluesky credentials
