# Research: External Media Strategy

**Feature Branch**: `003-external-media-strategy`
**Date**: 2025-10-23
**Phase**: 0 (Research & Discovery)

## Research Summary

The External Media Strategy feature eliminates local media storage by extracting and referencing external thumbnail URLs from pin sources (OpenGraph metadata, platform CDNs). This research identifies technical approaches for metadata extraction, fallback handling, lazy loading, and build-time optimization to ensure fast deployments and minimal repository bloat.

## Technical Stack Analysis

### Current Project Foundation

- **Static Site Generator**: VitePress (Vue 3-based) - already in use
- **Frontend Framework**: Vue 3 Composition API - already in use
- **Database**: SQLite with JSON columns (per ADR-006) - already in use
- **Build Target**: Static HTML/CSS/JS deployed to Cloudflare Pages - established
- **Development**: Local Node.js environment with SQLite database at `data/mattfisher.db`

### OpenGraph Metadata Extraction

**Requirement**: Extract `og:image` URLs from pin source URLs during local development (FR-001, FR-003)

**Option 1: open-graph-scraper (Recommended)**

- **Pros**:
  - Pure Node.js library, no headless browser required
  - Extracts all OpenGraph tags (`og:image`, `og:title`, `og:description`)
  - Handles redirects and encoding issues
  - Lightweight (~50KB), actively maintained
  - Synchronous API suitable for build-time processing
- **Cons**:
  - Requires network requests (acceptable—only during local development, not build)
  - May fail on JavaScript-rendered pages (fallback to platform CDN)
- **Use Case**: Primary metadata extraction during pin creation in Studio

**Option 2: Puppeteer/Playwright (Heavy)**

- **Pros**:
  - Can extract from JavaScript-rendered pages
  - Full browser environment
- **Cons**:
  - Large dependency (~200MB Chromium binary)
  - Overkill for static metadata extraction
  - Slow (1-2 seconds per URL)
  - Violates simplicity principle
- **Decision**: Rejected—too heavy for MVP

**Option 3: Manual API calls to platform APIs**

- **Pros**:
  - Direct access to official thumbnail URLs
  - No scraping needed
- **Cons**:
  - Requires API keys for each platform (Twitter, YouTube, Reddit)
  - Rate limits and quotas
  - Additional complexity managing multiple SDKs
- **Decision**: Defer to post-MVP—use platform CDN fallbacks instead

**Selected**: **open-graph-scraper** for OpenGraph extraction. Fallback to platform-specific CDN URL construction when OpenGraph fails.

---

### Platform-Specific CDN URL Construction

**Requirement**: Generate thumbnail URLs for major platforms when OpenGraph unavailable (FR-004)

**YouTube**:

- **Pattern**: `https://img.youtube.com/vi/{VIDEO_ID}/hqdefault.jpg`
- **Extraction**: Video ID from URL regex: `youtube.com/watch?v=([a-zA-Z0-9_-]+)`
- **Quality Options**: `hqdefault.jpg` (480x360), `maxresdefault.jpg` (1920x1080)
- **Decision**: Use `hqdefault.jpg` for balance of quality and load time

**Twitter/X**:

- **Pattern**: Twitter images use `pbs.twimg.com` CDN
- **Extraction**: Cannot reliably construct without API access
- **Decision**: Rely on OpenGraph `og:image` from Twitter. If fails, use default placeholder.

**Reddit**:

- **Pattern**: Reddit preview images available via `preview.redd.it`
- **Extraction**: OpenGraph `og:image` typically includes preview URL
- **Decision**: Rely on OpenGraph. If fails, use default placeholder.

**Vimeo**:

- **Pattern**: `https://vumbnail.com/{VIDEO_ID}.jpg` (third-party service)
- **Extraction**: Video ID from URL regex: `vimeo.com/([0-9]+)`
- **Decision**: Use Vimeo OEmbed API or rely on OpenGraph

**Generic URLs**:

- **Pattern**: No CDN available
- **Extraction**: OpenGraph only
- **Fallback**: Default placeholder

**Implementation**: Create platform detector utility with regex patterns and CDN URL builders.

---

### Lazy Loading Strategy

**Requirement**: Defer off-screen images to reduce initial page load (FR-017, SC-007)

**Option 1: Native Browser Lazy Loading (Recommended)**

- **Implementation**: `<img src="..." loading="lazy">`
- **Pros**:
  - Zero JavaScript, no dependencies
  - Excellent browser support (Chrome 77+, Firefox 75+, Safari 15.4+)
  - Automatically defers images below viewport
  - Handles dynamic content insertion
- **Cons**:
  - No support in older browsers (acceptable—modern browsers only per spec)
- **Use Case**: Primary lazy loading mechanism

**Option 2: Intersection Observer API**

- **Pros**:
  - More control over load thresholds
  - Can implement custom loading states
- **Cons**:
  - Requires JavaScript implementation
  - More complex than native lazy loading
  - Performance overhead
- **Decision**: Defer to post-MVP if native lazy loading insufficient

**Option 3: Third-Party Library (e.g., vanilla-lazyload)**

- **Pros**:
  - Polyfill for older browsers
  - Advanced features (blur-up placeholders, responsive images)
- **Cons**:
  - Additional dependency
  - Not needed if native support sufficient
- **Decision**: Defer to post-MVP

**Selected**: **Native browser lazy loading** (`loading="lazy"` attribute). Simple, performant, zero dependencies.

---

### Image Fallback Handling

**Requirement**: Display placeholder when external images fail to load (FR-006, FR-007, FR-008)

**Option 1: Vue `@error` Event Handler (Recommended)**

- **Implementation**:
  ```vue
  <img
    :src="pin.thumbnail_url"
    @error="handleImageError"
    :alt="pin.title"
  />
  ```
- **Pros**:
  - Native browser event, no polling
  - Works for 404, CORS, network errors
  - Reactive—can update `src` to placeholder URL
- **Cons**:
  - Requires Vue component logic
- **Use Case**: Primary fallback mechanism in PinCard component

**Option 2: CSS-Only Fallback**

- **Implementation**: Background image with `object-fit`
- **Pros**:
  - No JavaScript required
- **Cons**:
  - Cannot detect failure reason
  - Less flexible than event handler
- **Decision**: Use as complement (CSS placeholder background)

**Option 3: Service Worker Proxy**

- **Pros**:
  - Can intercept failed requests
  - Centralized fallback logic
- **Cons**:
  - Complex setup for static site
  - Not needed for simple image fallback
- **Decision**: Rejected—overkill for MVP

**Selected**: **Vue `@error` event handler** to swap `src` to placeholder URL on load failure. CSS background as visual baseline.

---

### Default Placeholder Image

**Requirement**: Provide placeholder for pins without valid thumbnails (FR-009)

**Design Options**:

1. **Single SVG Placeholder** (Recommended):
   - Inline SVG with pin icon or generic content symbol
   - Zero network requests, infinite scalability
   - <1 KB file size
   - Can be customized with CSS (color, size)

2. **Multiple Themed Placeholders**:
   - Different placeholders by content type (video, article, music)
   - Deferred to post-MVP per scope (spec says "single default placeholder")

3. **Generative Placeholder** (e.g., gradient based on URL hash):
   - Unique visual per pin
   - Deferred to post-MVP—complexity not justified

**Selected**: **Single inline SVG placeholder** stored at `.vitepress/theme/assets/placeholder-pin.svg`. Minimal, scalable, themeable.

---

### Build Process Optimization

**Requirement**: Ensure build does NOT download external images (FR-011, FR-015)

**Analysis**:

- VitePress build process queries SQLite database to generate static pages
- External image URLs stored in `pins.data` JSON column
- Build generates HTML with `<img src="external-url">` references
- No image download step exists—VitePress does NOT fetch image URLs during build
- Gallery pages embed pin data as JSON with external URLs

**Validation**:

- Review VitePress build script at `.vitepress/build/generateGallery.ts` (from spec 001)
- Confirm no `fetch()` or `axios.get()` calls for pin thumbnail URLs
- Confirm dist/ output contains only HTML/CSS/JS, no downloaded images

**Actions**:

- Add build validation step: Check dist/ directory for unexpected image files
- Document in quickstart.md: "Build process uses external URLs only—no downloads"

**Decision**: No additional tooling needed—current VitePress build already satisfies requirements.

---

### Data Storage Format

**Requirement**: Store external image URLs in Pin entity (FR-021, FR-022, FR-023)

**Schema Change** (extends spec 001 `pins` table):

```sql
ALTER TABLE pins ADD COLUMN thumbnail_url TEXT;
```

**Storage Approach**:

- **Option A**: Separate `thumbnail_url` column (Recommended)
  - Pros: Queryable, indexed, explicit type
  - Cons: Requires schema change

- **Option B**: Store in existing `data` JSON column
  - Pros: No schema change, flexible
  - Cons: Less queryable, JSON extraction overhead

**Selected**: **Option A** (separate column). Clean, explicit, enables SQL queries on thumbnail presence.

**JSON `data` Column** (already exists, no changes):

```json
{
  "artist": "Example",
  "year": 2024,
  "tags": ["#example"],
  "supportLinks": [...],
  "notes": "Notes here",
  "thumbnail": "https://example.com/image.jpg"  // DEPRECATED - use thumbnail_url column
}
```

**Migration**:

- Add `thumbnail_url` column to pins table
- Backfill from existing `data.thumbnail` if present
- Update queries to use `thumbnail_url` column

---

### Lazy Loading Implementation Details

**Requirement**: Lazy load implementation that defers off-screen images (FR-017)

**Native Lazy Loading**:

```vue
<template>
  <img
    :src="pin.thumbnail_url || placeholderUrl"
    :alt="pin.title"
    loading="lazy"
    @error="handleImageError"
  />
</template>

<script setup>
const placeholderUrl = '/assets/placeholder-pin.svg';

function handleImageError(event) {
  // Swap to placeholder if external URL fails
  if (event.target.src !== placeholderUrl) {
    event.target.src = placeholderUrl;
  }
}
</script>
```

**Performance Validation**:

- Test with 100+ pins on page
- Measure initial page load bandwidth
- Confirm only visible images load initially
- Verify off-screen images load on scroll

---

### CORS Handling Strategy

**Requirement**: Handle CORS-blocked external images (FR-007, Edge Case)

**Problem**: Some external images (Instagram, Facebook) have strict CORS policies that prevent client-side loading.

**Solutions Evaluated**:

1. **Accept Fallback** (Recommended):
   - Allow CORS failures to trigger placeholder fallback
   - No proxy or workaround needed
   - Trade-off: Some images won't display, but strategy remains simple

2. **CORS Proxy** (Deferred):
   - Third-party proxy (e.g., `cors-anywhere`)
   - Reliability issues, rate limits, ethical concerns
   - Defer to post-MVP if CORS becomes major issue

3. **Server-Side Image Proxy** (Out of Scope):
   - Violates static-only deployment constraint
   - Requires server infrastructure
   - Explicitly out of scope per spec

**Selected**: **Accept fallback** for CORS failures. Placeholder displays when CORS blocks image. Acceptable trade-off for external-only strategy.

---

### Responsive Image Sizing

**Requirement**: Request appropriate image dimensions from external sources (FR-018)

**Approach**:

- Use `srcset` and `sizes` attributes when external source supports multiple sizes
- For YouTube: Offer `hqdefault.jpg` (480x360) and `maxresdefault.jpg` (1920x1080)
- For OpenGraph: Single URL typically provided—no multi-size support
- Defer advanced responsive images to post-MVP

**Implementation** (MVP):

```vue
<img
  :src="getThumbnailUrl(pin)"
  :alt="pin.title"
  loading="lazy"
  width="300"
  height="200"
/>
```

**Post-MVP Enhancement**:

```vue
<img
  :srcset="`${hqUrl} 480w, ${maxUrl} 1920w`"
  sizes="(max-width: 600px) 300px, 480px"
  :src="hqUrl"
  :alt="pin.title"
  loading="lazy"
/>
```

**Decision**: Simple single-URL approach for MVP. Add `srcset` post-MVP if performance testing shows benefit.

---

## Technical Decisions Summary

| Component | Technology | Rationale |
|-----------|------------|-----------|
| **OpenGraph Extraction** | open-graph-scraper | Lightweight, Node.js native, handles OpenGraph metadata |
| **Platform CDN URLs** | Custom regex + URL builders | Construct YouTube, Vimeo thumbnails without API keys |
| **Lazy Loading** | Native browser `loading="lazy"` | Zero dependencies, excellent browser support, simple |
| **Fallback Handling** | Vue `@error` event handler | Reactive, handles all failure types (404, CORS, network) |
| **Placeholder Image** | Inline SVG | Minimal size (<1 KB), scalable, themeable |
| **Data Storage** | `thumbnail_url` TEXT column | Explicit, queryable, indexed |
| **Build Optimization** | No changes needed | VitePress already uses URLs only, no downloads |
| **CORS Strategy** | Accept fallback | Placeholder for CORS failures, no proxy complexity |
| **Responsive Images** | Single URL (MVP) | Defer srcset to post-MVP, single URL sufficient for MVP |

---

## Performance Estimates

**Page Load (100 pins)**:

- HTML/CSS/JS: ~500 KB (cached after first load)
- External images: ~3-5 MB total (distributed across CDNs)
- Lazy loading reduces initial load: ~70% deferred (off-screen)
- Initial bandwidth: ~1-1.5 MB (visible pins only)
- **Estimated page load**: 2-3 seconds on 3G (meets SC-001)

**Build Time (1000 pins)**:

- Query SQLite: <100ms
- Generate HTML pages: <30 seconds
- No image downloads: 0 seconds
- **Estimated build**: <2 minutes (meets SC-003)

**Repository Size (1000 pins)**:

- Pin data (JSON): ~500 KB (0.5 KB per pin)
- Code/assets: ~5 MB
- No images: 0 MB
- **Estimated repo size**: <10 MB (meets SC-002, SC-005)

---

## Integration Points

**Spec 001 (Idea-Space Explorer) Integration**:

- Extends `pins` table with `thumbnail_url` column
- Updates `PinCard` component to use external images with fallback
- Updates `PinEditor` to extract and store external thumbnail URLs
- Gallery build queries include `thumbnail_url` in SELECT statements

**VitePress Build Process**:

- No changes to core build logic
- Add validation step to confirm no images in dist/
- Update data loaders to include `thumbnail_url` field

---

## Risk Mitigation

**Risk 1: External URLs break over time**

- **Mitigation**: Fallback placeholder ensures UI never breaks
- **Monitoring**: Log fallback usage to identify broken URLs
- **Post-MVP**: Periodic URL validation and re-extraction

**Risk 2: OpenGraph extraction fails for many sites**

- **Mitigation**: Platform CDN fallbacks for major platforms (YouTube, Vimeo)
- **Monitoring**: Track extraction success rate during development
- **Post-MVP**: Expand platform-specific CDN support

**Risk 3: Lazy loading not supported in older browsers**

- **Mitigation**: Accept degradation—all images load immediately (slower but functional)
- **Monitoring**: Analytics on browser versions (if added post-MVP)
- **Post-MVP**: Add Intersection Observer polyfill if needed

**Risk 4: CORS blocks many images**

- **Mitigation**: Placeholder fallback for CORS failures
- **Acceptance**: Trade-off for external-only strategy—some platforms won't display
- **Post-MVP**: Evaluate server-side proxy if CORS becomes major pain point

---

## Next Steps

1. Update `plan.md` with technical context from this research
2. Generate `data-model.md` with `thumbnail_url` column schema
3. Generate `contracts/` with image extraction and display operations
4. Generate `quickstart.md` with OpenGraph extraction setup
5. Update agent context with new dependencies (open-graph-scraper)
