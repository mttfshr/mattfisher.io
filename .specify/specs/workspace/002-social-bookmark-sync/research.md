# Research: Social Bookmark Sync

**Feature**: 002-social-bookmark-sync | **Date**: 2025-10-25 | **Phase**: 0

## Q1: OAuth Library Choice

**Decision**: **simple-oauth2**

**Rationale**:
- Lightweight (minimal dependencies)
- Supports OAuth 2.0 with PKCE for security
- Platform-agnostic (works with YouTube/Google, Vimeo, Spotify, Pinterest APIs)
- Well-maintained, TypeScript support

**Alternatives**:
- **passport**: Heavier, middleware-focused (Express), overkill for local dev
- **grant**: Config-driven but less flexible for custom flows
- **Manual fetch()**: Too low-level, reimplementing token refresh/expiry logic

**References**: https://github.com/lelylan/simple-oauth2

---

## Q2: Local Credential Storage

**Decision**: **Encrypted JSON file** (`~/.mattfisher/oauth-tokens.json.enc`)

**Rationale**:
- Simple: Single file, easy to locate/backup/delete
- Secure: AES-256-GCM encryption with password-derived key
- Cross-platform: Works on Mac/Linux/Windows
- No external dependencies (Node.js crypto module built-in)

**Encryption Approach**:
```javascript
const crypto = require('crypto');
const PASSWORD = process.env.OAUTH_MASTER_PASSWORD; // User sets once

function encrypt(data) {
  const key = crypto.scryptSync(PASSWORD, 'salt', 32);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(data), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return JSON.stringify({iv: iv.toString('hex'), tag: tag.toString('hex'), data: encrypted.toString('hex')});
}
```

**Alternatives**:
- **OS Keychain** (keytar): Platform-specific, adds native dependency, complex setup
- **Environment variables**: Insecure (plaintext in shell history), no rotation
- **SQLite encrypted DB** (SQLCipher): Overkill for ~6 tokens, adds dependency

---

## Q3: Browser Bookmark Access

**Decision**: **Manual HTML export** (Chrome/Firefox/Safari bookmark export)

**Rationale**:
- Universal: All browsers support "Export Bookmarks" → HTML file
- No permissions: No browser extension needed
- Simple parsing: Standard Netscape bookmark format
- One-time import: User exports when needed, drags file to UI

**HTML Parser**:
```javascript
const cheerio = require('cheerio');

function parseBookmarkHTML(html) {
  const $ = cheerio.load(html);
  const bookmarks = [];
  $('a').each((i, el) => {
    bookmarks.push({
      url: $(el).attr('href'),
      title: $(el).text(),
      add_date: $(el).attr('add_date') // Unix timestamp
    });
  });
  return bookmarks;
}
```

**Alternatives**:
- **Browser extension**: Complex, requires review/distribution, security concerns
- **Direct file access**: Browser-specific paths, permissions issues, fragile
- **JSON export**: Not all browsers support; HTML is universal standard

---

## Q4: Platform API Rate Limits

**Decision**: **Respect platform limits with backoff + pagination**

**Limits Summary**:
- **YouTube**: 10,000 quota units/day (1 unit = 1 liked video fetch, ~10K likes/day)
- **Vimeo**: 1000 requests/hour (free tier), paginated (page size 100)
- **Spotify**: Rolling 30-second window limits (varies by endpoint, ~100 tracks/batch)
- **Bandcamp**: No official API—web scraping with politeness delay (1 req/2s)
- **Pinterest**: 1000 requests/hour, 200 pins/page

**Strategy**:
- Batch requests (page size = platform max)
- Track quota usage, warn at 80%
- Exponential backoff on 429 errors
- Progress indicator for large syncs

**Example (YouTube)**:
```javascript
async function fetchLikedVideos(oauth) {
  const youtube = google.youtube({version: 'v3', auth: oauth});
  let items = [];
  let pageToken = null;

  do {
    const res = await youtube.videos.list({
      part: 'snippet',
      myRating: 'like',
      maxResults: 50,
      pageToken
    });
    items.push(...res.data.items);
    pageToken = res.data.nextPageToken;
    await sleep(100); // Politeness delay
  } while (pageToken);

  return items;
}
```

---

## Q5: Duplicate Detection Strategy

**Decision**: **URL normalization with SHA-256 hash**

**Normalization Rules**:
```javascript
function normalizeURL(url) {
  const parsed = new URL(url);

  // Remove trailing slash
  parsed.pathname = parsed.pathname.replace(/\/$/, '');

  // Remove tracking params
  const ignoreParams = ['utm_source', 'utm_medium', 'utm_campaign', 'ref', 'fbclid'];
  ignoreParams.forEach(p => parsed.searchParams.delete(p));

  // YouTube-specific: canonical video ID
  if (parsed.hostname.includes('youtube.com') || parsed.hostname.includes('youtu.be')) {
    const videoId = parsed.searchParams.get('v') || parsed.pathname.split('/').pop();
    return `https://youtube.com/watch?v=${videoId}`;
  }

  // Lowercase hostname
  parsed.hostname = parsed.hostname.toLowerCase();

  return parsed.toString();
}

function hashURL(url) {
  const normalized = normalizeURL(url);
  return crypto.createHash('sha256').update(normalized).digest('hex');
}
```

**Storage**:
```sql
ALTER TABLE items ADD COLUMN url_hash TEXT;
CREATE UNIQUE INDEX idx_items_url_hash ON items(url_hash);
```

**Duplicate Check**:
```sql
SELECT COUNT(*) FROM items WHERE url_hash = ?;
-- If count > 0, skip import
```

---

## Q6: OAuth Callback Handler

**Decision**: **Embedded Express server during dev** (runs on VitePress dev server port + 1)

**Implementation**:
```javascript
const express = require('express');
const app = express();

app.get('/oauth/callback/:platform', async (req, res) => {
  const {platform} = req.params;
  const {code} = req.query;

  try {
    const token = await oauth2.authorizationCode.getToken({code, redirect_uri: `http://localhost:5174/oauth/callback/${platform}`});
    await saveToken(platform, token);
    res.send('<script>window.close()</script>'); // Close OAuth popup
  } catch (err) {
    res.status(500).send('OAuth failed: ' + err.message);
  }
});

app.listen(5174, () => console.log('OAuth server ready'));
```

**Flow**:
1. User clicks "Connect YouTube" → opens popup to Google OAuth
2. User authorizes → Google redirects to `localhost:5174/oauth/callback/youtube?code=ABC`
3. Server exchanges code for token, saves encrypted
4. Popup closes, UI updates "Connected"

---

## Summary

| Decision | Choice | Rationale |
|----------|--------|-----------|
| OAuth library | simple-oauth2 | Lightweight, flexible, well-maintained |
| Credential storage | Encrypted JSON file | Simple, secure, cross-platform |
| Browser bookmarks | Manual HTML export | Universal, no extension needed |
| Rate limiting | Backoff + pagination | Respect platform limits, track quota |
| Duplicate detection | URL hash (SHA-256) | Fast lookup, handles URL variations |
| OAuth callback | Embedded Express server | Local dev, runs alongside VitePress |

**Next**: Phase 1 (Data Model & Contracts)
