# Contract: Bluesky Posting Operations

**Feature**: 008-item-sharing-and-bluesky-posting | **Component**: `blueskyService.js`

## Overview

Post-deployment script that posts marked items to Bluesky. Queries posting queue, builds post text with links, authenticates via app passwords, creates posts via @atproto/api, updates timestamps.

## Operations

### `postToBluesky()`

**Purpose**: Post all marked items from the queue to Bluesky.

**Parameters**: None (reads from database and environment variables)

**Returns**:
```typescript
{
  success: boolean,
  summary: {
    posted: number,
    failed: number,
    skipped: number
  },
  errors: Array<{itemId: number, error: string}>
}
```

**Workflow**:
1. Load Bluesky credentials from environment variables
2. Authenticate with Bluesky API using app password
3. Query posting queue (marked but not posted items)
4. For each item:
   - Build post text using template
   - Determine link (canonical vs source per type)
   - Create post via Bluesky API
   - Update `bluesky_posted_at` timestamp
   - Handle errors (continue to next item)
5. Return summary statistics

**SQL**:
```sql
-- Get posting queue
SELECT * FROM items
WHERE bluesky_marked = 1
  AND bluesky_posted_at IS NULL
ORDER BY created_at ASC;

-- Record successful post
UPDATE items
SET bluesky_posted_at = datetime('now')
WHERE id = ?;
```

**Bluesky API Integration**:
```javascript
import { BskyAgent } from '@atproto/api';

const agent = new BskyAgent({ service: 'https://bsky.social' });

await agent.login({
  identifier: process.env.BLUESKY_HANDLE,
  password: process.env.BLUESKY_APP_PASSWORD
});

await agent.post({
  text: postText,
  createdAt: new Date().toISOString()
});
```

**Error Handling**:
- Authentication failure → abort entire operation, log error
- Rate limit (429) → exponential backoff, retry up to 3 times
- Network error → skip item, increment failed count, continue
- Invalid post text → skip item, log validation error
- Character limit exceeded → truncate description, retry once

**Performance**: <10s for 10 items, <30s for 50 items

---

### `buildPostText(item, template)`

**Purpose**: Generate Bluesky post text from item metadata and template.

**Parameters**:
- `item` (object, required): Item from database
- `template` (string, optional): Custom template (defaults to type-based template)

**Returns**: `string` (post text, ≤300 characters)

**Default Templates**:
- Creative work: `{title}\n\n{description}\n\n{url}`
- Pins: `{title} via {url}`

**Variables**:
- `{title}`: `item.title`
- `{description}`: `item.data.description` or first 100 chars of item.data.notes
- `{url}`: Result of `getPostLink(item)`
- `{tags}`: Space-separated hashtags from `item.data.tags`

**Truncation Algorithm**:
```javascript
function buildPostText(item, template) {
  const MAX_LENGTH = 300;
  const URL_RESERVE = 50; // Reserve space for URL

  let text = template
    .replace('{title}', item.title)
    .replace('{description}', item.data?.description || '')
    .replace('{url}', getPostLink(item))
    .replace('{tags}', item.data?.tags?.join(' ') || '');

  if (text.length > MAX_LENGTH) {
    const url = getPostLink(item);
    const availableLength = MAX_LENGTH - url.length - 4; // -4 for "\n\n"

    // Truncate description first
    const titleLength = item.title.length;
    const descriptionMaxLength = availableLength - titleLength - 3; // -3 for "..."

    const truncatedDescription = (item.data?.description || '').substring(0, descriptionMaxLength) + '...';

    text = `${item.title}\n\n${truncatedDescription}\n\n${url}`;
  }

  return text;
}
```

**Validation**: Must not be empty, must be ≤300 chars, URL must be present

---

### `getPostLink(item)`

**Purpose**: Determine which URL to include in Bluesky post based on item type.

**Parameters**:
- `item` (object, required): Item from database

**Returns**: `string` (URL)

**Link Strategy**:
```javascript
function getPostLink(item) {
  // Manual override takes precedence
  if (item.bluesky_link_override) {
    return item.bluesky_link_override;
  }

  // Pins use original source URL
  if (item.type === 'pin') {
    return item.url;
  }

  // Creative work (workbook, log, note) uses canonical Show mode URL
  return `https://mattfisher.io/items/${item.id}`;
}
```

**Item Type Mapping**:
- `workbook`, `log`, `note` → Canonical URL (own content)
- `pin` → Source URL (external content)
- Any type with `bluesky_link_override` → Override URL

**Validation**: URL must be valid HTTP/HTTPS, must not be empty

---

### `markItemForPosting(itemId, customPostText?)`

**Purpose**: Mark an item for Bluesky posting (Create mode UI operation).

**Parameters**:
- `itemId` (number, required): Item ID
- `customPostText` (string, optional): Custom post text override

**Returns**:
```typescript
{
  success: boolean,
  preview: {
    text: string,
    link: string,
    characterCount: number
  }
}
```

**SQL**:
```sql
UPDATE items
SET bluesky_marked = 1,
    bluesky_post_text = ?
WHERE id = ?;
```

**Workflow**:
1. Load item from database
2. Generate default post text (if customPostText not provided)
3. Validate post text (≤300 chars)
4. Update item with marked flag and post text
5. Return preview of what will be posted

**UI Integration**: Called when user clicks "Mark for Bluesky" button in Create mode

---

### `unmarkItem(itemId)`

**Purpose**: Unmark an item (cancel posting).

**Parameters**:
- `itemId` (number, required): Item ID

**Returns**: `{ success: boolean }`

**SQL**:
```sql
UPDATE items
SET bluesky_marked = 0,
    bluesky_post_text = NULL,
    bluesky_link_override = NULL
WHERE id = ?;
```

**Use Cases**:
- User changes mind before posting
- Posted item needs to be re-marked with different text
- Bulk unmark operation for cleanup

---

## Configuration

**Environment Variables** (required for post-deployment script):
```bash
BLUESKY_HANDLE=user.bsky.social
BLUESKY_APP_PASSWORD=abcd-1234-efgh-5678
```

**App Password Setup**:
1. Log into Bluesky account
2. Go to Settings → App Passwords
3. Create new app password with name "mattfisher.io deployment"
4. Copy password (shown only once)
5. Store in CI/CD secrets or local `.env` file

**Security**:
- Never commit app password to git
- Use environment variables or encrypted config
- Rotate password periodically (every 90 days recommended)
- Restrict password scope when Bluesky supports it

---

## CI/CD Integration

**GitHub Actions Example**:
```yaml
name: Deploy and Post

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Build site
        run: npm run docs:build

      - name: Deploy to Cloudflare Pages
        run: npx wrangler pages deploy dist
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}

      - name: Post to Bluesky
        run: node scripts/post-to-bluesky.js
        env:
          BLUESKY_HANDLE: ${{ secrets.BLUESKY_HANDLE }}
          BLUESKY_APP_PASSWORD: ${{ secrets.BLUESKY_APP_PASSWORD }}

      - name: Commit updated database
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add workspace.db
          git commit -m "chore: update bluesky posting timestamps" || exit 0
          git push
```

**Idempotency**: Script checks `bluesky_posted_at` to avoid duplicate posts; safe to re-run

---

## Error Recovery

**Scenario 1: Authentication Failure**
- Error: Invalid credentials or expired app password
- Recovery: Update `BLUESKY_APP_PASSWORD` environment variable, re-run script
- Prevention: Test credentials in development before deploying

**Scenario 2: Rate Limiting**
- Error: HTTP 429 Too Many Requests
- Recovery: Exponential backoff (1s, 2s, 4s), retry up to 3 times
- Prevention: Batch posts with 1-second delay between items

**Scenario 3: Network Timeout**
- Error: Request timeout (>30s)
- Recovery: Skip item, log error, continue to next item
- Manual: Review failed items, re-mark if needed

**Scenario 4: Invalid Post Text**
- Error: Character limit exceeded or empty text
- Recovery: Skip item, log validation error
- Manual: Fix item's `bluesky_post_text` in database, re-mark

**Scenario 5: Partial Failure**
- Error: Some items posted, some failed
- Recovery: Script updates timestamps for successful posts only
- Next run: Only posts remaining marked items (idempotent)

---

## Testing

**Unit Tests** (`tests/unit/blueskyService.test.js`):
```javascript
describe('buildPostText', () => {
  it('generates post text for creative work', () => {
    const item = {
      id: 42,
      type: 'workbook',
      title: 'Test Video',
      data: { description: 'Test description' }
    };

    const text = buildPostText(item);

    expect(text).toContain('Test Video');
    expect(text).toContain('Test description');
    expect(text).toContain('https://mattfisher.io/items/42');
  });

  it('truncates long descriptions', () => {
    const item = {
      id: 1,
      type: 'workbook',
      title: 'A'.repeat(50),
      data: { description: 'B'.repeat(300) }
    };

    const text = buildPostText(item);

    expect(text.length).toBeLessThanOrEqual(300);
    expect(text).toContain('...');
  });
});

describe('getPostLink', () => {
  it('returns canonical URL for creative work', () => {
    const item = { id: 42, type: 'workbook' };
    expect(getPostLink(item)).toBe('https://mattfisher.io/items/42');
  });

  it('returns source URL for pins', () => {
    const item = { id: 99, type: 'pin', url: 'https://example.com/video' };
    expect(getPostLink(item)).toBe('https://example.com/video');
  });

  it('respects manual override', () => {
    const item = {
      id: 1,
      type: 'pin',
      url: 'https://example.com/original',
      bluesky_link_override: 'https://example.com/override'
    };
    expect(getPostLink(item)).toBe('https://example.com/override');
  });
});
```

**Integration Test** (requires Bluesky credentials):
```javascript
describe('postToBluesky (integration)', () => {
  it('posts marked items to Bluesky', async () => {
    // Setup: Create test item in database
    const itemId = db.prepare(`
      INSERT INTO items (type, title, url, data, bluesky_marked, bluesky_post_text)
      VALUES ('workbook', 'Test Post', NULL, '{}', 1, 'Test post text')
    `).run().lastInsertRowid;

    // Execute
    const result = await postToBluesky();

    // Verify
    expect(result.success).toBe(true);
    expect(result.summary.posted).toBeGreaterThan(0);

    const item = db.prepare('SELECT * FROM items WHERE id = ?').get(itemId);
    expect(item.bluesky_posted_at).not.toBeNull();

    // Cleanup: Delete test post from Bluesky (requires API call)
  });
});
```

---

## Performance Targets

- **10 items**: <10 seconds (including API calls)
- **50 items**: <30 seconds (1-second delay between posts)
- **100 items**: <60 seconds (parallel batch processing)
- **API latency**: Average <500ms per post
- **Memory usage**: <50MB for script execution

---

## Summary

- **5 operations**: postToBluesky, buildPostText, getPostLink, markItemForPosting, unmarkItem
- **Authentication**: App passwords via environment variables
- **Idempotent**: Safe to re-run, checks timestamps
- **Error handling**: Graceful degradation, skip failed items
- **CI/CD ready**: Post-deployment hook integration
- **Type-based links**: Canonical for own work, source for pins
