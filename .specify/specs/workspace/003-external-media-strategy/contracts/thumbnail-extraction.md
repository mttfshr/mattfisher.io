# Thumbnail Extraction Contracts

**Feature**: External Media Strategy
**Context**: Studio (Local Development)
**Purpose**: Define operations for extracting and storing external thumbnail URLs during pin creation

## Thumbnail Extraction Operations

### Extract Thumbnail URL

**Operation**: `extractThumbnailUrl(url: string): Promise<string | null>`

**Purpose**: Extract external thumbnail URL from pin source URL using OpenGraph metadata or platform-specific CDN construction.

**Input**:
```typescript
interface ExtractThumbnailInput {
  url: string;  // Pin source URL (e.g., "https://example.com/article")
}
```

**Process Flow**:

1. **Attempt OpenGraph Extraction**:
   - Fetch HTML from `url`
   - Parse OpenGraph `<meta property="og:image" content="..." />`
   - Return `og:image` URL if found

2. **Fallback to Platform CDN** (if OpenGraph fails):
   - Detect platform from URL (YouTube, Vimeo, etc.)
   - Construct CDN thumbnail URL using platform-specific pattern
   - Return CDN URL if platform detected

3. **Fallback to Placeholder** (if both fail):
   - Return `/assets/placeholder-pin.svg`

**Implementation**:

```javascript
const ogs = require('open-graph-scraper');

async function extractThumbnailUrl(url) {
  // Step 1: OpenGraph extraction
  try {
    const { result } = await ogs({ url, timeout: 5000 });
    if (result.ogImage?.url) {
      return result.ogImage.url;
    }
  } catch (err) {
    console.warn(`OpenGraph extraction failed for ${url}:`, err.message);
  }

  // Step 2: Platform-specific CDN fallback
  const platformThumbnail = getPlatformThumbnail(url);
  if (platformThumbnail) {
    return platformThumbnail;
  }

  // Step 3: Default placeholder
  return '/assets/placeholder-pin.svg';
}
```

**Output**:
```typescript
type ThumbnailUrl = string; // HTTP/HTTPS URL or local asset path
```

**Error Handling**:
- Network errors → Fallback to platform CDN or placeholder
- Invalid HTML → Fallback to platform CDN or placeholder
- Timeout (>5 seconds) → Fallback to platform CDN or placeholder
- Never throws—always returns valid URL (placeholder if all else fails)

---

### Get Platform Thumbnail

**Operation**: `getPlatformThumbnail(url: string): string | null`

**Purpose**: Construct platform-specific CDN thumbnail URL for supported platforms (YouTube, Vimeo).

**Implementation**:

```javascript
function getPlatformThumbnail(url) {
  // YouTube
  const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (youtubeMatch) {
    const videoId = youtubeMatch[1];
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/([0-9]+)/);
  if (vimeoMatch) {
    const videoId = vimeoMatch[1];
    return `https://vumbnail.com/${videoId}.jpg`;
  }

  // No platform detected
  return null;
}
```

**Supported Platforms**:

| Platform | URL Pattern | CDN Thumbnail Template |
|----------|-------------|------------------------|
| YouTube | `youtube.com/watch?v={ID}` or `youtu.be/{ID}` | `https://img.youtube.com/vi/{ID}/hqdefault.jpg` |
| Vimeo | `vimeo.com/{ID}` | `https://vumbnail.com/{ID}.jpg` |

**Output**:
- Returns CDN URL string if platform detected
- Returns `null` if platform not recognized

**Future Platform Support** (deferred to post-MVP):
- Twitter/X: Requires API access or OEmbed
- Reddit: Use OpenGraph (preview.redd.it URLs typically in og:image)
- Instagram: CORS restrictions likely—placeholder acceptable

---

### Create Pin with Thumbnail

**Operation**: `createPinWithThumbnail(data: CreatePinInput): Promise<Pin>`

**Purpose**: Create pin and automatically extract/store external thumbnail URL.

**Input**:
```typescript
interface CreatePinInput {
  title: string;
  url: string;
  source?: string;  // Auto-extracted from URL if not provided
  data?: {
    artist?: string;
    year?: number;
    tags?: string[];
    notes?: string;
  };
}
```

**SQL Implementation**:

```javascript
async function createPinWithThumbnail(data) {
  const db = require('better-sqlite3')('./data/mattfisher.db');

  // Extract thumbnail URL
  const thumbnailUrl = await extractThumbnailUrl(data.url);

  // Generate pin ID
  const pinId = `pin-${crypto.randomUUID()}`;

  // Extract source domain
  const source = data.source || new URL(data.url).hostname;

  // Create pin
  db.prepare(`
    INSERT INTO pins (id, title, url, source, data, created_at, thumbnail_url)
    VALUES (?, ?, ?, ?, ?, datetime('now'), ?)
  `).run(
    pinId,
    data.title,
    data.url,
    source,
    JSON.stringify(data.data || {}),
    thumbnailUrl
  );

  // Insert tags
  if (data.data?.tags) {
    const insertTag = db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)');
    const insertPinTag = db.prepare('INSERT INTO pin_tags (pin_id, tag_name) VALUES (?, ?)');

    data.data.tags.forEach(tag => {
      insertTag.run(tag);
      insertPinTag.run(pinId, tag);
    });
  }

  return {
    id: pinId,
    title: data.title,
    url: data.url,
    source,
    thumbnail_url: thumbnailUrl,
    data: data.data || {},
    created_at: new Date().toISOString()
  };
}
```

**Output**:
```typescript
interface Pin {
  id: string;
  title: string;
  url: string;
  source: string;
  thumbnail_url: string;
  data: object;
  created_at: string;
}
```

**Performance**:
- OpenGraph extraction: 1-3 seconds per URL (network dependent)
- Platform CDN construction: <1ms (regex match + string template)
- Total: <5 seconds per pin creation (acceptable for manual Studio workflow)

---

### Update Pin Thumbnail

**Operation**: `updatePinThumbnail(pinId: string, thumbnailUrl: string): Promise<void>`

**Purpose**: Manually override thumbnail URL for a pin.

**Input**:
```typescript
interface UpdateThumbnailInput {
  pinId: string;
  thumbnailUrl: string;  // User-provided external URL or placeholder path
}
```

**SQL Implementation**:

```sql
UPDATE pins
SET thumbnail_url = ?,
    updated_at = datetime('now')
WHERE id = ?;
```

**Validation**:

```javascript
function updatePinThumbnail(pinId, thumbnailUrl) {
  // Validate URL format
  if (!isValidThumbnailUrl(thumbnailUrl)) {
    throw new Error(`Invalid thumbnail URL: ${thumbnailUrl}`);
  }

  const db = require('better-sqlite3')('./data/mattfisher.db');
  db.prepare(`
    UPDATE pins
    SET thumbnail_url = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(thumbnailUrl, pinId);
}

function isValidThumbnailUrl(url) {
  // Allow HTTP/HTTPS external URLs
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return true;
  }

  // Allow local placeholder paths
  if (url.startsWith('/assets/')) {
    return true;
  }

  // Reject local files, base64, invalid protocols
  return false;
}
```

**Use Cases**:
- User provides custom thumbnail URL
- Re-extract thumbnail after external URL changed
- Override automatic extraction with preferred image

---

## Error Handling

All extraction operations MUST handle failures gracefully:

```javascript
class ThumbnailExtractionError extends Error {
  constructor(url, reason) {
    super(`Thumbnail extraction failed for ${url}: ${reason}`);
    this.url = url;
    this.reason = reason;
  }
}

// Usage (with fallback)
async function extractThumbnailUrl(url) {
  try {
    const { result } = await ogs({ url, timeout: 5000 });
    if (result.ogImage?.url) {
      return result.ogImage.url;
    }
    throw new ThumbnailExtractionError(url, 'No og:image found');
  } catch (err) {
    console.warn('OpenGraph extraction failed, trying platform CDN:', err.message);
    return getPlatformThumbnail(url) || '/assets/placeholder-pin.svg';
  }
}
```

**Never Throw**:
- Extraction always returns valid URL (placeholder as last resort)
- Errors logged for debugging but don't block pin creation
- UX remains smooth even when external metadata unavailable

---

## Testing Contract

**Unit Tests**:

```javascript
describe('extractThumbnailUrl', () => {
  it('should extract OpenGraph image URL', async () => {
    const url = 'https://example.com/article-with-og';
    const thumbnailUrl = await extractThumbnailUrl(url);
    expect(thumbnailUrl).toMatch(/^https?:\/\//);
  });

  it('should fallback to YouTube CDN when OpenGraph fails', async () => {
    const url = 'https://youtube.com/watch?v=dQw4w9WgXcQ';
    const thumbnailUrl = await extractThumbnailUrl(url);
    expect(thumbnailUrl).toBe('https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
  });

  it('should use placeholder when all extraction fails', async () => {
    const url = 'https://text-only-site.com/page';
    const thumbnailUrl = await extractThumbnailUrl(url);
    expect(thumbnailUrl).toBe('/assets/placeholder-pin.svg');
  });
});

describe('getPlatformThumbnail', () => {
  it('should construct YouTube thumbnail URL', () => {
    const url = 'https://youtube.com/watch?v=dQw4w9WgXcQ';
    const thumbnailUrl = getPlatformThumbnail(url);
    expect(thumbnailUrl).toBe('https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
  });

  it('should construct Vimeo thumbnail URL', () => {
    const url = 'https://vimeo.com/123456789';
    const thumbnailUrl = getPlatformThumbnail(url);
    expect(thumbnailUrl).toBe('https://vumbnail.com/123456789.jpg');
  });

  it('should return null for unsupported platforms', () => {
    const url = 'https://unsupported-site.com/video';
    const thumbnailUrl = getPlatformThumbnail(url);
    expect(thumbnailUrl).toBeNull();
  });
});
```

**Integration Test**:

```javascript
describe('createPinWithThumbnail', () => {
  it('should create pin with extracted thumbnail', async () => {
    const pin = await createPinWithThumbnail({
      title: 'Test Article',
      url: 'https://example.com/article',
      data: { tags: ['#test'] }
    });

    expect(pin.id).toMatch(/^pin-/);
    expect(pin.thumbnail_url).toBeTruthy();
    expect(pin.thumbnail_url).not.toBe('/assets/placeholder-pin.svg'); // Assuming example.com has og:image
  });
});
```

---

## Performance Requirements

- **OpenGraph Extraction**: <5 seconds per URL (with 5s timeout)
- **Platform CDN Construction**: <1ms (regex + template)
- **Pin Creation (total)**: <6 seconds (extraction + database insert)
- **Acceptable**: Manual Studio workflow—no real-time constraints

---

## Next Steps

1. Define display contracts for UI components (PinCard, lazy loading, fallback)
2. Document quickstart setup for open-graph-scraper installation
3. Update plan.md with extraction logic architecture
