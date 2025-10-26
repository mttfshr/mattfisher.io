# Quickstart: Social Bookmark Sync

**Feature**: 002-social-bookmark-sync | **Last Updated**: 2025-10-26

## Prerequisites

- Node.js 18+ installed
- OAuth credentials for platforms you want to sync (YouTube, Vimeo, Spotify, Pinterest)
- VitePress development environment running
- SQLite workspace.db initialized

## Initial Setup

### 1. Install Dependencies

```bash
npm install simple-oauth2 googleapis @vimeo/vimeo spotify-web-api-node cheerio express
npm install -D @types/express
```

### 2. Set Up OAuth Applications

Register OAuth apps for each platform you want to support:

**YouTube (Google OAuth)**:
1. Visit https://console.cloud.google.com/apis/credentials
2. Create OAuth 2.0 Client ID
3. Authorized redirect URI: `http://localhost:5174/oauth/callback/youtube`
4. Scopes: `youtube.readonly`
5. Save CLIENT_ID and CLIENT_SECRET

**Spotify**:
1. Visit https://developer.spotify.com/dashboard/applications
2. Create app
3. Redirect URI: `http://localhost:5174/oauth/callback/spotify`
4. Save CLIENT_ID and CLIENT_SECRET

**Vimeo**:
1. Visit https://developer.vimeo.com/apps
2. Create app
3. Callback URL: `http://localhost:5174/oauth/callback/vimeo`
4. Save CLIENT_ID and CLIENT_SECRET

### 3. Configure Environment

Create `.env.local`:

```bash
# OAuth Credentials
YOUTUBE_CLIENT_ID=your_google_client_id
YOUTUBE_CLIENT_SECRET=your_google_client_secret

SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret

VIMEO_CLIENT_ID=your_vimeo_client_id
VIMEO_CLIENT_SECRET=your_vimeo_client_secret

PINTEREST_CLIENT_ID=your_pinterest_client_id
PINTEREST_CLIENT_SECRET=your_pinterest_client_secret

# Encryption
OAUTH_MASTER_PASSWORD=your_secure_password_here

# OAuth Callback Server
OAUTH_SERVER_PORT=5174
```

### 4. Initialize Database Schema

```bash
sqlite3 workspace.db < specs/002-social-bookmark-sync/schema.sql
```

Or run migrations:

```sql
-- Add to existing items table
ALTER TABLE items ADD COLUMN source_platform TEXT;
ALTER TABLE items ADD COLUMN source_item_id TEXT;
ALTER TABLE items ADD COLUMN imported_at TEXT;
ALTER TABLE items ADD COLUMN url_hash TEXT;

CREATE INDEX idx_items_source_platform ON items(source_platform);
CREATE UNIQUE INDEX idx_items_url_hash ON items(url_hash);

-- Create new tables
CREATE TABLE platform_connections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL CHECK(platform IN ('youtube', 'vimeo', 'spotify', 'bandcamp', 'pinterest', 'browser')),
  username TEXT,
  oauth_token_file TEXT,
  scopes TEXT,
  connected_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_synced_at TEXT,
  UNIQUE(platform)
);

CREATE TABLE sync_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT,
  status TEXT NOT NULL CHECK(status IN ('in_progress', 'success', 'failure')),
  new_pins_count INTEGER DEFAULT 0,
  duplicates_skipped_count INTEGER DEFAULT 0,
  errors_count INTEGER DEFAULT 0,
  error_message TEXT
);

CREATE INDEX idx_sync_events_platform ON sync_events(platform);
CREATE INDEX idx_sync_events_started_at ON sync_events(started_at DESC);
```

## Development Workflow

### 1. Start OAuth Callback Server

The OAuth server runs alongside VitePress:

```bash
# In one terminal
npm run dev  # VitePress on port 5173

# In another terminal
node scripts/oauth-server.js  # OAuth callbacks on port 5174
```

Or use the combined dev script:

```bash
npm run dev:oauth  # Starts both servers
```

### 2. Connect a Platform

In the Studio UI:

1. Navigate to Settings → Connected Platforms
2. Click "Connect YouTube"
3. Authorize in popup window
4. Token is encrypted and saved to `~/.mattfisher/youtube-token.json.enc`

**Manual Testing**:

```javascript
// Test OAuth flow
const { getOAuthClient } = require('./src/lib/oauth');

const client = getOAuthClient('youtube');
const authUrl = client.authorizeURL({
  redirect_uri: 'http://localhost:5174/oauth/callback/youtube',
  scope: 'https://www.googleapis.com/auth/youtube.readonly'
});

console.log('Visit:', authUrl);
// After callback, token is saved
```

### 3. Run a Sync

```bash
# Sync YouTube likes
node scripts/sync-platform.js youtube

# Sync all connected platforms
node scripts/sync-all.js
```

**From UI**:
1. Settings → Connected Platforms
2. Find YouTube → "Sync Now"
3. Progress indicator shows import status
4. New pins appear on canvas with YouTube badge

### 4. View Sync History

```bash
# Check last sync
sqlite3 workspace.db "SELECT * FROM sync_events ORDER BY started_at DESC LIMIT 5;"

# Check imported pins
sqlite3 workspace.db "SELECT title, source_platform, imported_at FROM items WHERE source_platform IS NOT NULL LIMIT 10;"
```

## Common Tasks

### Import Browser Bookmarks

1. Export bookmarks from browser:
   - **Chrome**: Bookmarks → Bookmark Manager → ⋮ → Export bookmarks
   - **Firefox**: Bookmarks → Manage Bookmarks → Import and Backup → Export Bookmarks to HTML
   - **Safari**: File → Export Bookmarks

2. Import in Studio:
   ```bash
   node scripts/import-bookmarks.js ~/Downloads/bookmarks.html
   ```

### Check for Duplicates

```bash
# Find items with duplicate URLs
sqlite3 workspace.db "SELECT url_hash, COUNT(*) FROM items GROUP BY url_hash HAVING COUNT(*) > 1;"
```

### Re-encrypt Tokens (password change)

```bash
node scripts/reencrypt-tokens.js --old-password=old123 --new-password=new456
```

### Revoke Platform Connection

```bash
# Remove connection and delete tokens
node scripts/disconnect-platform.js youtube
```

Or from UI:
Settings → Connected Platforms → YouTube → "Disconnect"

## Testing

### Unit Tests

```bash
# Test OAuth flow
npm test -- specs/002-social-bookmark-sync/tests/oauth.test.js

# Test URL normalization
npm test -- specs/002-social-bookmark-sync/tests/url-hash.test.js

# Test duplicate detection
npm test -- specs/002-social-bookmark-sync/tests/duplicates.test.js
```

### Integration Tests

```bash
# Test full sync flow with mocked APIs
npm test:integration -- specs/002-social-bookmark-sync/tests/sync-flow.test.js
```

### E2E Tests (Playwright)

```bash
# Test OAuth popup flow
npm test:e2e -- specs/002-social-bookmark-sync/tests/e2e/oauth-flow.spec.js
```

## Troubleshooting

### OAuth fails with "redirect_uri_mismatch"

- Verify callback URL in platform OAuth settings matches `http://localhost:5174/oauth/callback/{platform}`
- Check OAUTH_SERVER_PORT environment variable
- Ensure OAuth server is running on correct port

### Token encryption fails

- Verify OAUTH_MASTER_PASSWORD is set in .env.local
- Check file permissions on ~/.mattfisher/ directory (should be 700)
- Try: `chmod 700 ~/.mattfisher && chmod 600 ~/.mattfisher/*.enc`

### Duplicate pins imported

- Check url_hash index exists: `sqlite3 workspace.db ".schema items"`
- Verify URL normalization: `node scripts/debug-url-hash.js <url>`
- Rebuild url_hash for existing items: `node scripts/rebuild-url-hashes.js`

### Rate limit exceeded

- Check platform dashboards for quota usage
- YouTube: https://console.cloud.google.com/apis/dashboard
- Wait for quota reset (usually 24 hours)
- Implement pagination with smaller batch sizes

### Sync hangs or times out

- Check platform API status pages
- Verify network connectivity
- Reduce batch size in sync config
- Check for expired OAuth tokens: `node scripts/check-token-expiry.js`

## Next Steps

1. **Phase 2**: Implement contracts (see `contracts/sync-operation.md`)
2. **Add platforms**: Extend to Bandcamp, Pinterest
3. **Background sync**: Implement optional scheduled sync (out of scope for initial release)
4. **Export**: Allow exporting synced pins to JSON/CSV

## Resources

- [OAuth 2.0 Spec](https://oauth.net/2/)
- [simple-oauth2 Docs](https://github.com/lelylan/simple-oauth2)
- [YouTube Data API](https://developers.google.com/youtube/v3)
- [Spotify Web API](https://developer.spotify.com/documentation/web-api)
- [Vimeo API](https://developer.vimeo.com/api)
- [Pinterest API](https://developers.pinterest.com/docs/api/v5/)
