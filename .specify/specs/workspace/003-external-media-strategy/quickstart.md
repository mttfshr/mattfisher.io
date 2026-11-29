# Quickstart: External Media Strategy

**Feature Branch**: `003-external-media-strategy`
**Date**: 2025-10-23
**Purpose**: Set up OpenGraph metadata extraction and external thumbnail handling for local development

## Prerequisites

- Node.js 18+ installed
- Git repository cloned
- Terminal access
- Spec 001 (Idea-Space Explorer) database setup complete

## Initial Setup (One-Time)

### 1. Install Dependencies

```bash
# Install OpenGraph scraper for metadata extraction
npm install --save open-graph-scraper

# No additional frontend dependencies required
# (Native browser lazy loading, Vue already installed)
```

### 2. Run Database Migration

Create migration file: `data/migrations/003-add-thumbnail-url.sql`

```sql
-- Add thumbnail_url column to pins table
ALTER TABLE pins ADD COLUMN thumbnail_url TEXT;

-- Create index for thumbnail URL queries
CREATE INDEX idx_pins_thumbnail_url ON pins(thumbnail_url);

-- Backfill from existing data.thumbnail if present (optional)
UPDATE pins
SET thumbnail_url = json_extract(data, '$.thumbnail')
WHERE json_extract(data, '$.thumbnail') IS NOT NULL;

-- Update schema version
INSERT INTO schema_version (version, applied_at)
VALUES (3, datetime('now'));
```

Run migration:

```bash
# Using migration runner from spec 001
node scripts/migrate.js
```

### 3. Create Placeholder Image

Create placeholder SVG at `.vitepress/theme/assets/placeholder-pin.svg`:

```xml
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
  <!-- Light gray background -->
  <rect width="300" height="200" fill="#f5f5f5"/>

  <!-- Pin icon or generic content symbol -->
  <g transform="translate(150, 100)">
    <!-- Simple pin/bookmark icon -->
    <path
      d="M-20,-30 L-20,10 L0,30 L20,10 L20,-30 Z"
      fill="#d0d0d0"
      stroke="#a0a0a0"
      stroke-width="2"
    />
  </g>

  <!-- Text label -->
  <text
    x="150"
    y="170"
    text-anchor="middle"
    font-family="system-ui, sans-serif"
    font-size="14"
    fill="#999"
  >
    No thumbnail
  </text>
</svg>
```

**Alternative** (minimal version):

```xml
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200">
  <rect width="300" height="200" fill="#f0f0f0"/>
  <text x="150" y="100" text-anchor="middle" font-size="16" fill="#aaa">📌</text>
</svg>
```

---

## Development Workflow

### 1. Create Pin with Automatic Thumbnail Extraction

```javascript
// In Studio pin creation workflow
import { createPinWithThumbnail } from './services/pins.js';

// User provides URL and title
const pin = await createPinWithThumbnail({
  title: 'Interesting Article',
  url: 'https://example.com/article',
  data: {
    tags: ['#articles', '#research'],
    notes: 'Great insights on topic X'
  }
});

console.log('Pin created with thumbnail:', pin.thumbnail_url);
// Output: "https://example.com/og-image.jpg" (or platform CDN or placeholder)
```

### 2. Test OpenGraph Extraction

```bash
# Test OpenGraph extraction for a URL
node scripts/test-og-extraction.js https://example.com/article
```

**Test Script** (`scripts/test-og-extraction.js`):

```javascript
const ogs = require('open-graph-scraper');

async function testOGExtraction(url) {
  console.log(`Testing OpenGraph extraction for: ${url}\n`);

  try {
    const { result } = await ogs({ url, timeout: 5000 });

    console.log('OpenGraph Metadata:');
    console.log('-------------------');
    console.log('Title:', result.ogTitle || 'N/A');
    console.log('Description:', result.ogDescription || 'N/A');
    console.log('Image:', result.ogImage?.url || 'N/A');
    console.log('Type:', result.ogType || 'N/A');

    if (result.ogImage?.url) {
      console.log('\n✅ Thumbnail URL extracted:', result.ogImage.url);
    } else {
      console.log('\n❌ No og:image found');
    }
  } catch (err) {
    console.error('❌ Extraction failed:', err.message);
  }
}

// Run with URL from command line
const url = process.argv[2];
if (!url) {
  console.error('Usage: node test-og-extraction.js <url>');
  process.exit(1);
}

testOGExtraction(url);
```

Usage:

```bash
node scripts/test-og-extraction.js https://arstechnica.com/science/2024/10/article
# Output: ✅ Thumbnail URL extracted: https://cdn.arstechnica.net/image.jpg
```

---

### 3. Test Platform CDN Fallback

```javascript
// Test platform-specific CDN URL construction
import { getPlatformThumbnail } from './services/thumbnail-extraction.js';

// YouTube
const youtubeUrl = 'https://youtube.com/watch?v=dQw4w9WgXcQ';
console.log(getPlatformThumbnail(youtubeUrl));
// Output: "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg"

// Vimeo
const vimeoUrl = 'https://vimeo.com/123456789';
console.log(getPlatformThumbnail(vimeoUrl));
// Output: "https://vumbnail.com/123456789.jpg"

// Unknown platform
const genericUrl = 'https://example.com/article';
console.log(getPlatformThumbnail(genericUrl));
// Output: null (fallback to placeholder)
```

---

### 4. Verify Lazy Loading

**Browser DevTools Test**:

1. Open Gallery page with 100+ pins in browser DevTools (Network tab)
2. Observe image requests:
   - Initial load: Only ~30 images load (visible pins)
   - On scroll: Additional images load as they enter viewport
3. Check bandwidth:
   - Initial: ~1.5 MB (visible pins only)
   - After full scroll: ~5 MB (all pins loaded)

**Console Validation**:

```javascript
// Run in browser console after page load
const images = document.querySelectorAll('img[loading="lazy"]');
const loaded = Array.from(images).filter(img => img.complete).length;
console.log(`Loaded: ${loaded}/${images.length} images immediately`);
console.log(`Deferred: ${images.length - loaded} images (lazy loaded)`);
```

---

### 5. Test Fallback Handling

**Simulate Failed External URL**:

```javascript
// In Vue DevTools or browser console
const testPin = {
  id: 'test-404',
  title: 'Test 404',
  url: 'https://example.com/404',
  thumbnail_url: 'https://example.com/missing-image.jpg'  // Will return 404
};

// Mount PinCard component with test pin
// Observe: Placeholder displays after error event
```

**Manual Test**:

1. Create pin with invalid thumbnail URL in database:
   ```sql
   UPDATE pins
   SET thumbnail_url = 'https://httpstat.us/404'
   WHERE id = 'pin-test-404';
   ```

2. View pin in Studio or Gallery
3. Verify: Placeholder image displays (no broken image icon)
4. Check console: Warning logged (`Thumbnail failed to load: https://httpstat.us/404`)

---

## Build Validation

### 1. Verify No Images in Dist

After building Gallery:

```bash
# Build Gallery
npm run build

# Check for unexpected image files in dist/
find dist/ -type f \( -iname "*.jpg" -o -iname "*.png" -o -iname "*.gif" -o -iname "*.webp" \) | grep -v assets

# Expected output: Only placeholder SVG (or empty if placeholder is inline)
# Actual pin thumbnails should NOT appear in dist/
```

### 2. Verify External URLs in Build Output

```bash
# Check that gallery pages contain external URLs, not local files
grep -r "thumbnail" dist/gallery/*.html

# Expected output should show external URLs like:
# "thumbnail_url": "https://example.com/og-image.jpg"
# "thumbnail_url": "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg"
# NOT local paths like "/images/pin-001.jpg"
```

---

## Common Issues & Solutions

### Issue 1: OpenGraph Extraction Timeout

**Symptom**: Pin creation takes >10 seconds or fails

**Cause**: Slow external site or network issues

**Solution**:

```javascript
// Reduce timeout in extraction call
const { result } = await ogs({
  url,
  timeout: 3000  // Reduce from 5s to 3s
});
```

Or use platform CDN fallback immediately for known platforms:

```javascript
async function extractThumbnailUrl(url) {
  // Try platform CDN first for known platforms
  const platformThumbnail = getPlatformThumbnail(url);
  if (platformThumbnail) {
    return platformThumbnail;
  }

  // Fall back to OpenGraph for other URLs
  try {
    const { result } = await ogs({ url, timeout: 3000 });
    return result.ogImage?.url || '/assets/placeholder-pin.svg';
  } catch {
    return '/assets/placeholder-pin.svg';
  }
}
```

---

### Issue 2: CORS Blocks External Images

**Symptom**: Images fail to load in browser (CORS error in console)

**Cause**: External source has restrictive CORS policy

**Solution**: Accept fallback—this is expected behavior

```javascript
// PinCard component already handles this via @error event
// No fix needed—placeholder displays automatically
```

**Platforms with Known CORS Issues**:
- Instagram (very restrictive)
- Facebook (restrictive)
- Some news sites with anti-hotlinking protection

**Trade-off**: External-only strategy means some images won't display. Acceptable per spec scope.

---

### Issue 3: Placeholder Not Displaying

**Symptom**: Broken image icon appears instead of placeholder

**Cause**: Placeholder SVG not found at `/assets/placeholder-pin.svg`

**Solution**: Verify placeholder exists

```bash
# Check if placeholder exists
ls -la .vitepress/theme/assets/placeholder-pin.svg

# If missing, create it (see Step 3 in Initial Setup)
```

Or use inline SVG data URI:

```javascript
const PLACEHOLDER_DATA_URI = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjE1MCIgeT0iMTAwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXNpemU9IjE2IiBmaWxsPSIjYWFhIj7wn5OOPC90ZXh0Pjwvc3ZnPg==';

function handleImageError(event) {
  event.target.src = PLACEHOLDER_DATA_URI;
}
```

---

### Issue 4: Build Process Downloads Images

**Symptom**: Dist/ directory contains pin thumbnails

**Cause**: Build script fetching external URLs (incorrect implementation)

**Solution**: Verify build script does NOT download images

```javascript
// ❌ WRONG - Do not do this
const imageBuffer = await fetch(pin.thumbnail_url).then(r => r.buffer());
fs.writeFileSync(`dist/images/${pin.id}.jpg`, imageBuffer);

// ✅ CORRECT - Only store URLs
const pageData = {
  pins: pins.map(pin => ({
    id: pin.id,
    title: pin.title,
    thumbnailUrl: pin.thumbnail_url  // Store URL, not download image
  }))
};
```

---

## Performance Benchmarks

**Expected Performance** (100 pins):

| Metric | Target | Measurement |
|--------|--------|-------------|
| Page Load Time (3G) | <3s | Chrome DevTools → Network → Slow 3G |
| Initial Bandwidth | ~1.5 MB | Network tab → Filter images → Check total size |
| Lazy Load Savings | ≥70% | Count deferred images (see step 4 above) |
| Build Time | <2 min | Time `npm run build` for 1000 pins |
| Dist Size | <10 MB | `du -sh dist/` (excluding node_modules) |

**Actual Test** (run after implementation):

```bash
# Build with 1000 pins
time npm run build

# Check dist size
du -sh dist/

# Start dev server and test page load
npm run dev
# Open Gallery page with 100+ pins
# Check DevTools Network tab for metrics
```

---

## Next Steps

1. Implement thumbnail extraction service at `services/thumbnail-extraction.js`
2. Update PinCard component with lazy loading and fallback
3. Add thumbnail URL to PinEditor form
4. Test with 100+ pins in Gallery
5. Validate build output (no downloaded images)
