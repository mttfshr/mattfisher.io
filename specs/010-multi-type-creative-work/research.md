# Research: Multi-Type Creative Work

**Feature**: 010-multi-type-creative-work | **Phase**: 0 (Research)

## Overview

This document resolves technical unknowns from the plan.md Technical Context section. Each research question is answered with a decision, rationale, and alternatives considered.

---

## Research Questions

### 1. Image Lightbox Library

**Question**: Which image lightbox library should we use for image type presentation in Show mode?

**Decision**: **photoswipe** (v5.x)

**Rationale**:
- Zero dependencies (no jQuery required)
- Excellent performance with lazy loading and virtual DOM
- Touch/swipe gestures for mobile
- Keyboard navigation (arrows, ESC)
- Zoom and pan with smooth animations
- SEO-friendly (images accessible without JS)
- 50KB gzipped (reasonable size)
- Active maintenance (v5 released 2021, regular updates)
- Vue.js integration available via community wrapper

**Alternatives Considered**:
- **lightbox2**: Popular but jQuery-dependent (adds 30KB+ dependency we don't need elsewhere)
- **GLightbox**: Lightweight (22KB) but less feature-rich (no zoom/pan, basic touch support)
- **Fancybox**: Feature-rich but commercial license required for production ($99+)
- **Custom solution**: Would require significant development time for features (zoom, touch, keyboard) already solved by photoswipe

**Implementation Notes**:
```javascript
// Install: npm install photoswipe
// Usage in ImageViewer.vue:
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';

const lightbox = new PhotoSwipeLightbox({
  gallery: '.image-grid',
  children: 'a',
  pswpModule: () => import('photoswipe')
});
lightbox.init();
```

---

### 2. Audio Player Library

**Question**: Which audio player library should we use for sound clip presentation?

**Decision**: **howler.js** (v2.x)

**Rationale**:
- Cross-browser audio sprite support (play multiple clips from single file)
- Web Audio API fallback to HTML5 Audio Element
- 7KB gzipped (extremely lightweight)
- No dependencies
- Handles format fallbacks automatically (MP3 → OGG → WAV)
- Precise seek/scrubbing controls
- Volume/fade controls with smooth transitions
- Mobile-friendly (auto-unlock audio on first interaction)
- Used by production apps (SoundCloud, Pandora)

**Alternatives Considered**:
- **plyr**: Beautiful UI but video-focused (overkill for audio-only, 30KB gzipped)
- **wavesurfer.js**: Excellent waveform visualization but heavy (80KB+) and requires separate waveform data generation
- **HTML5 `<audio>` element**: Native but inconsistent cross-browser controls, no sprite support, poor mobile behavior
- **Amplitude.js**: Nice UI but 25KB and less flexible for custom controls

**Implementation Notes**:
```javascript
// Install: npm install howler
// Usage in AudioPlayer.vue:
import { Howl } from 'howler';

const sound = new Howl({
  src: [item.data.audio_url],
  format: ['mp3', 'ogg'],
  html5: true // Use HTML5 for streaming (not preload entire file)
});

sound.play();
sound.seek(30); // Jump to 30 seconds
sound.volume(0.8);
```

**UI Component**: Build custom Vue component with play/pause, scrubber, time display, volume control using Howler.js as audio engine.

---

### 3. Markdown Renderer

**Question**: Which markdown renderer should we use for posts/notes content?

**Decision**: **marked** (v12.x) with **DOMPurify** for sanitization

**Rationale**:
- Already a VitePress dependency (zero new dependencies)
- Fast parsing (1000+ documents per second)
- Full CommonMark + GFM (GitHub Flavored Markdown) support
- Extensible with custom renderers (syntax highlighting, custom blocks)
- 14KB gzipped
- Security: pair with DOMPurify (5KB) to sanitize HTML output (prevent XSS from user content)

**Alternatives Considered**:
- **markdown-it**: More extensible but heavier (20KB) and slower parsing
- **remark**: Excellent AST-based processing but complex for our simple needs (full unified.js stack is 50KB+)
- **showdown**: Similar features but unmaintained (last release 2020)
- **VitePress built-in**: Only processes `.md` files at build time, not runtime dynamic content from database

**Implementation Notes**:
```javascript
// Install: npm install marked dompurify
// Usage in MarkdownRenderer.vue:
import { marked } from 'marked';
import DOMPurify from 'dompurify';

function renderMarkdown(content) {
  const rawHtml = marked.parse(content);
  const cleanHtml = DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: ['p', 'a', 'strong', 'em', 'code', 'pre', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'blockquote'],
    ALLOWED_ATTR: ['href', 'class']
  });
  return cleanHtml;
}
```

**Syntax Highlighting**: Use `highlight.js` (already in VitePress) for code blocks via marked's `highlight` option.

---

### 4. Type Field Database Schema

**Question**: Should the `type` field be ENUM, TEXT, or INTEGER with lookup table?

**Decision**: **TEXT with CHECK constraint**

**Rationale**:
- SQLite doesn't have native ENUM support
- TEXT is more portable (exports to JSON directly without numeric mapping)
- CHECK constraint provides validation at database level:
  ```sql
  CREATE TABLE items (
    id INTEGER PRIMARY KEY,
    type TEXT NOT NULL CHECK(type IN ('video', 'image', 'sound', 'interactive', 'post', 'note')),
    -- ... other fields
  );
  ```
- Easy to extend (ALTER TABLE to add new CHECK constraint with new types)
- Human-readable in database queries and exports
- No join required (vs. INTEGER foreign key to types table)

**Alternatives Considered**:
- **INTEGER with types lookup table**: Normalization benefit but adds join complexity for every query, harder to debug/export, overkill for 6 static types
- **TEXT without constraint**: No validation at DB level (would rely entirely on application logic)
- **TINYINT with app-level enum**: Not portable (numeric codes meaningless in exports), SQLite doesn't enforce TINYINT size anyway

**Migration Strategy**:
```sql
-- Existing videos use url field to identify type
-- Migration:
ALTER TABLE items ADD COLUMN type TEXT NOT NULL DEFAULT 'video';

-- Update existing rows (if needed):
UPDATE items SET type = 'video' WHERE url IS NOT NULL AND url LIKE 'https://vimeo.com%';
UPDATE items SET type = 'pin' WHERE type = 'video' AND data LIKE '%pin%';

-- Add constraint after data migration:
-- (SQLite requires recreate table for CHECK constraint on existing table)
```

---

### 5. Type-Specific Metadata Storage

**Question**: Should type-specific fields be in separate columns or unified in JSON `data` column?

**Decision**: **Unified in JSON `data` column** (same as existing videos)

**Rationale**:
- Consistent with existing architecture (videos store vimeo_id, duration, thumbnail in data JSON)
- Flexible schema per type without table bloat (adding image.width doesn't require ALTER TABLE)
- Easy to extend types post-MVP (add new type-specific field without migration)
- Export/import trivial (entire data object serializes to JSON)
- SQLite JSON functions support querying: `SELECT * FROM items WHERE json_extract(data, '$.duration') > 300`
- Single source of truth for type-specific metadata

**Alternatives Considered**:
- **Separate columns per type**: Would create sparse table (videos have duration, images have width, most columns NULL for most rows). SQLite doesn't optimize NULL storage well.
- **Separate tables per type** (videos, images, sounds, etc.): Violates DRY, requires UNION queries for mixed collections, complicates export logic, harder to enforce common metadata (title, tags)
- **EAV (Entity-Attribute-Value) pattern**: Overkill for 6 types with known schemas, terrible query performance, overly normalized

**Data Column Schema by Type**:
```javascript
// Video
{
  vimeo_id: '123456789',
  duration: 120, // seconds
  thumbnail: 'https://i.vimeocdn.com/video/...',
  tags: ['music', 'experimental'],
  description: 'Video about...',
  related_work: [42, 99] // item IDs
}

// Image
{
  image_url: 'https://cdn.example.com/image.jpg',
  width: 1920,
  height: 1080,
  alt_text: 'Description for accessibility',
  tags: ['photography', 'landscape'],
  description: 'Image of...',
  related_work: [12]
}

// Sound Clip
{
  audio_url: 'https://cdn.example.com/audio.mp3',
  duration: 45, // seconds
  waveform_url: 'https://cdn.example.com/waveform.json', // optional
  tags: ['ambient', 'field-recording'],
  description: 'Recording of...',
  related_work: []
}

// Interactive
{
  embed_url: 'https://codepen.io/user/pen/xyz',
  thumbnail: 'https://cdn.example.com/interactive-thumb.png',
  interaction_type: 'p5.js', // or 'webgl', 'svg', 'canvas'
  tags: ['generative', 'interactive'],
  description: 'Interactive sketch...',
  related_work: [7, 8]
}

// Post / Note
{
  content: '# Markdown content\n\nPost body...', // markdown text
  publish_date: '2025-10-26', // ISO date
  excerpt: 'Short preview text...', // optional, for previews
  tags: ['thoughts', 'process'],
  related_work: [1, 2, 3]
}
```

---

### 6. Integration Test Approach for Multi-Type Rendering

**Question**: How do we test that all 6 types render correctly in Show mode without manual browser testing?

**Decision**: **Playwright E2E tests** with visual regression (percy.io or built-in snapshots)

**Rationale**:
- Playwright runs real browser (Chromium/Firefox/WebKit)
- Can test Vue component rendering, Vimeo embed loading, audio player controls, iframe interactives, markdown HTML output
- Visual regression catches layout/styling issues across types
- Runs in CI/CD (GitHub Actions has Playwright action)
- Faster than manual testing for 6 types × multiple layouts

**Test Structure**:
```javascript
// tests/e2e/multiTypeRendering.spec.js
import { test, expect } from '@playwright/test';

test('renders all creative work types correctly', async ({ page }) => {
  // Create fixture: one item of each type
  await page.goto('/items/1'); // video
  await expect(page.locator('iframe[src*="vimeo"]')).toBeVisible();

  await page.goto('/items/2'); // image
  await expect(page.locator('img[data-lightbox]')).toBeVisible();
  await page.click('img[data-lightbox]'); // open lightbox
  await expect(page.locator('.pswp')).toBeVisible();

  await page.goto('/items/3'); // sound clip
  await expect(page.locator('button[aria-label="Play"]')).toBeVisible();
  await page.click('button[aria-label="Play"]');
  // Could check if audio is playing via JS: await page.evaluate(() => !document.querySelector('audio').paused)

  await page.goto('/items/4'); // interactive
  await expect(page.locator('iframe[src*="codepen"]')).toBeVisible();

  await page.goto('/items/5'); // post
  await expect(page.locator('.markdown-content h1')).toContainText('Post Title');
  await expect(page.locator('.markdown-content p')).toBeVisible();

  await page.goto('/items/6'); // note
  await expect(page.locator('.markdown-content')).toBeVisible();
});

test('mixed-type collection displays all types', async ({ page }) => {
  await page.goto('/collections/mixed-showcase');

  // Verify all type indicators present
  await expect(page.locator('[data-type="video"]')).toBeVisible();
  await expect(page.locator('[data-type="image"]')).toBeVisible();
  await expect(page.locator('[data-type="sound"]')).toBeVisible();
  await expect(page.locator('[data-type="interactive"]')).toBeVisible();
  await expect(page.locator('[data-type="post"]')).toBeVisible();
  await expect(page.locator('[data-type="note"]')).toBeVisible();
});

test('related work links across types', async ({ page }) => {
  await page.goto('/items/1'); // video
  await page.click('a[data-related-id="2"]'); // link to image
  await expect(page).toHaveURL('/items/2');
  await expect(page.locator('[data-type="image"]')).toBeVisible();
});
```

**Visual Regression**:
```javascript
test('visual: all types have consistent styling', async ({ page }) => {
  const types = ['video', 'image', 'sound', 'interactive', 'post', 'note'];

  for (const type of types) {
    await page.goto(`/items/fixture-${type}`);
    await expect(page).toHaveScreenshot(`${type}-detail-page.png`);
  }
});
```

**Alternatives Considered**:
- **Vitest + @vue/test-utils**: Unit tests for Vue components but can't test browser-specific features (iframe loading, audio playback, photoswipe initialization). Good for logic testing but insufficient for full rendering validation.
- **Storybook**: Excellent for component gallery but not automated testing (visual review only). Could complement Playwright but doesn't replace it.
- **Manual browser testing**: Not sustainable for 6 types × 3 views (detail, grid, collection) × multiple devices. Regression-prone.

**CI Integration**:
```yaml
# .github/workflows/test.yml
- name: Install Playwright
  run: npx playwright install --with-deps

- name: Run E2E tests
  run: npm run test:e2e

- name: Upload test artifacts
  if: failure()
  uses: actions/upload-artifact@v3
  with:
    name: playwright-screenshots
    path: tests/e2e/screenshots/
```

---

## Summary

**Libraries Selected**:
- **Image lightbox**: photoswipe (50KB, touch/keyboard, zoom/pan)
- **Audio player**: howler.js (7KB, cross-browser, mobile-friendly)
- **Markdown**: marked (existing dependency) + DOMPurify (5KB)

**Database Schema Decisions**:
- **Type field**: TEXT with CHECK constraint (portable, human-readable)
- **Type-specific metadata**: JSON data column (flexible, consistent with existing)

**Testing Approach**:
- **E2E tests**: Playwright with visual regression
- **Fixtures**: One item per type for automated testing
- **CI/CD**: GitHub Actions with Playwright action

**Total New Dependencies**: 3 (photoswipe, howler.js, dompurify) = ~62KB gzipped combined

**Estimated Implementation Time**:
- Image lightbox integration: 4 hours
- Audio player component: 6 hours
- Markdown renderer component: 3 hours
- Database migration: 2 hours
- E2E test suite: 8 hours
- **Total**: ~23 hours (3 days)
