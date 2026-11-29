# Thumbnail Display Contracts

**Feature**: External Media Strategy
**Context**: Studio & Gallery (Client-Side)
**Purpose**: Define UI component contracts for displaying external thumbnails with lazy loading and fallback handling

## Display Operations

### Display Pin Thumbnail

**Component**: `PinCard.vue`

**Purpose**: Display pin thumbnail from external URL with graceful fallback to placeholder on load failure.

**Props**:
```typescript
interface PinCardProps {
  pin: {
    id: string;
    title: string;
    url: string;
    thumbnail_url: string;  // External URL or placeholder path
  };
  lazy?: boolean;  // Enable lazy loading (default: true)
}
```

**Implementation**:

```vue
<template>
  <div class="pin-card">
    <img
      :src="thumbnailSrc"
      :alt="pin.title"
      :loading="lazy ? 'lazy' : 'eager'"
      @error="handleImageError"
      class="pin-thumbnail"
    />
    <div class="pin-info">
      <h3>{{ pin.title }}</h3>
      <a :href="pin.url" target="_blank">{{ getDomain(pin.url) }}</a>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  pin: {
    type: Object,
    required: true
  },
  lazy: {
    type: Boolean,
    default: true
  }
});

// Use pin's thumbnail_url or fallback to placeholder
const thumbnailSrc = ref(props.pin.thumbnail_url || '/assets/placeholder-pin.svg');

// Fallback handler for failed external images
function handleImageError(event) {
  if (event.target.src !== '/assets/placeholder-pin.svg') {
    console.warn(`Thumbnail failed to load: ${event.target.src}`);
    event.target.src = '/assets/placeholder-pin.svg';
    thumbnailSrc.value = '/assets/placeholder-pin.svg';
  }
}

// Extract domain from URL for display
function getDomain(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
</script>

<style scoped>
.pin-card {
  display: flex;
  flex-direction: column;
  width: 300px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.pin-thumbnail {
  width: 100%;
  height: 200px;
  object-fit: cover;
  background: linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%);
  /* CSS background provides visual fallback while image loads */
}

.pin-info {
  padding: 12px;
}

.pin-info h3 {
  margin: 0 0 8px 0;
  font-size: 16px;
  line-height: 1.4;
}

.pin-info a {
  font-size: 14px;
  color: #666;
  text-decoration: none;
}

.pin-info a:hover {
  text-decoration: underline;
}
</style>
```

**Behavior**:

1. **Initial Load**:
   - Display `thumbnail_url` if provided
   - Fallback to `/assets/placeholder-pin.svg` if `thumbnail_url` is null/empty
   - CSS background provides visual placeholder while external image loads

2. **Load Failure**:
   - `@error` event triggers when external URL fails (404, CORS, network error)
   - Swap `src` to placeholder URL
   - Log warning for debugging

3. **Lazy Loading**:
   - `loading="lazy"` defers off-screen images
   - Browser loads image when scrolling into viewport
   - Reduces initial page load bandwidth by ~70% (per SC-007)

---

### Display Thumbnail Grid

**Component**: `PinGrid.vue`

**Purpose**: Display grid of pins with lazy-loaded external thumbnails.

**Props**:
```typescript
interface PinGridProps {
  pins: Pin[];
  columns?: number;  // Grid columns (default: 3)
}
```

**Implementation**:

```vue
<template>
  <div class="pin-grid" :style="{ '--columns': columns }">
    <PinCard
      v-for="pin in pins"
      :key="pin.id"
      :pin="pin"
      :lazy="true"
    />
  </div>
</template>

<script setup>
import PinCard from './PinCard.vue';

defineProps({
  pins: {
    type: Array,
    required: true
  },
  columns: {
    type: Number,
    default: 3
  }
});
</script>

<style scoped>
.pin-grid {
  display: grid;
  grid-template-columns: repeat(var(--columns), 1fr);
  gap: 20px;
  padding: 20px;
}

@media (max-width: 1024px) {
  .pin-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .pin-grid {
    grid-template-columns: 1fr;
  }
}
</style>
```

**Performance**:
- Native lazy loading defers off-screen images
- Only visible pins load thumbnails initially
- 100-pin grid: ~30 images load initially (70 deferred)
- Reduces initial bandwidth from ~5 MB to ~1.5 MB

---

### Display Thumbnail on Canvas

**Component**: Integration with `SpatialCanvas.vue` (from spec 001)

**Purpose**: Display pin thumbnails on Konva.js spatial canvas with external URL loading.

**Implementation** (extends spec 001 SpatialCanvas):

```vue
<script setup>
import { Layer, Image as KonvaImage } from 'vue-konva';
import { ref, watch } from 'vue';

const props = defineProps({
  pins: Array
});

// Load external images into Konva
const imageCache = ref({});

async function loadExternalImage(url) {
  if (imageCache.value[url]) {
    return imageCache.value[url];
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';  // Attempt CORS (may fail for some sources)

    img.onload = () => {
      imageCache.value[url] = img;
      resolve(img);
    };

    img.onerror = () => {
      // Fallback to placeholder on error
      const placeholderImg = new Image();
      placeholderImg.src = '/assets/placeholder-pin.svg';
      placeholderImg.onload = () => {
        imageCache.value[url] = placeholderImg;
        resolve(placeholderImg);
      };
    };

    img.src = url;
  });
}

// Preload visible pins (within viewport)
watch(
  () => props.pins,
  async (pins) => {
    for (const pin of pins) {
      if (pin.thumbnail_url) {
        await loadExternalImage(pin.thumbnail_url);
      }
    }
  },
  { immediate: true }
);
</script>

<template>
  <Layer>
    <KonvaImage
      v-for="pin in pins"
      :key="pin.id"
      :config="{
        x: pin.x,
        y: pin.y,
        width: 150,
        height: 100,
        image: imageCache[pin.thumbnail_url],
        draggable: true
      }"
    />
  </Layer>
</template>
```

**CORS Handling**:
- Konva.js requires images loaded with `crossOrigin="anonymous"` for canvas rendering
- Some external images may fail due to CORS restrictions
- Fallback to placeholder when CORS blocks loading
- Acceptable trade-off per research.md (no proxy complexity)

---

## Lazy Loading Validation

### Performance Test Criteria

**Test Setup**:
- Page with 100 pins in grid layout
- First 30 pins visible in viewport, remaining 70 off-screen

**Expected Behavior**:
- **Without lazy loading**: All 100 images load immediately (~5 MB bandwidth)
- **With lazy loading**: Only ~30 images load initially (~1.5 MB bandwidth)
- **Bandwidth savings**: ~70% reduction (meets SC-007)

**Validation Script**:

```javascript
// Run in browser DevTools
function measureLazyLoading() {
  const images = document.querySelectorAll('img[loading="lazy"]');
  const loaded = Array.from(images).filter(img => img.complete).length;
  const total = images.length;

  console.log(`Loaded: ${loaded}/${total} images (${Math.round(loaded/total*100)}%)`);
  console.log(`Deferred: ${total - loaded} images`);
}

// Check immediately after page load
window.addEventListener('load', () => {
  setTimeout(measureLazyLoading, 1000);
});
```

---

## Fallback Handling Test

### Error Scenarios

**Test Cases**:

1. **404 Error**:
   ```javascript
   const pin = {
     id: 'pin-test-404',
     title: 'Broken Link',
     url: 'https://example.com/404',
     thumbnail_url: 'https://example.com/missing-image.jpg'  // Returns 404
   };
   ```
   **Expected**: Placeholder displays, no broken image icon

2. **CORS Blocked**:
   ```javascript
   const pin = {
     id: 'pin-test-cors',
     title: 'CORS Restricted',
     url: 'https://instagram.com/p/example',
     thumbnail_url: 'https://scontent.cdninstagram.com/image.jpg'  // CORS blocked
   };
   ```
   **Expected**: Placeholder displays (CORS error triggers `@error` event)

3. **Network Timeout**:
   ```javascript
   const pin = {
     id: 'pin-test-timeout',
     title: 'Slow Server',
     url: 'https://very-slow-server.com/article',
     thumbnail_url: 'https://very-slow-server.com/image.jpg'  // Timeout after 30s
   };
   ```
   **Expected**: Image attempts to load, CSS background visible, eventually times out and shows placeholder

4. **Invalid URL**:
   ```javascript
   const pin = {
     id: 'pin-test-invalid',
     title: 'Invalid URL',
     url: 'https://example.com',
     thumbnail_url: 'not-a-url'  // Invalid URL format
   };
   ```
   **Expected**: Immediate `@error` event, placeholder displays

**Validation**:

```javascript
describe('PinCard thumbnail fallback', () => {
  it('should display placeholder when external URL returns 404', async () => {
    const pin = { id: 'test', title: 'Test', url: 'https://example.com', thumbnail_url: 'https://example.com/404.jpg' };
    const wrapper = mount(PinCard, { props: { pin } });

    // Trigger error event
    const img = wrapper.find('img');
    await img.trigger('error');

    // Verify src changed to placeholder
    expect(img.attributes('src')).toBe('/assets/placeholder-pin.svg');
  });

  it('should use placeholder when thumbnail_url is null', () => {
    const pin = { id: 'test', title: 'Test', url: 'https://example.com', thumbnail_url: null };
    const wrapper = mount(PinCard, { props: { pin } });

    const img = wrapper.find('img');
    expect(img.attributes('src')).toBe('/assets/placeholder-pin.svg');
  });
});
```

---

## Responsive Image Sizing

**Contract** (deferred to post-MVP):

```typescript
interface ResponsiveThumbnail {
  srcset: string;  // "url-480w.jpg 480w, url-1920w.jpg 1920w"
  sizes: string;   // "(max-width: 600px) 300px, 480px"
  src: string;     // Default fallback URL
}
```

**Future Implementation**:

```vue
<img
  :srcset="getThumbnailSrcSet(pin)"
  :sizes="getThumbnailSizes()"
  :src="pin.thumbnail_url"
  :alt="pin.title"
  loading="lazy"
  @error="handleImageError"
/>
```

**Platform Support**:
- YouTube: `hqdefault.jpg` (480w), `maxresdefault.jpg` (1920w)
- Others: Single URL only (OpenGraph typically provides one size)

**MVP Decision**: Single URL sufficient. Add `srcset` if performance testing shows benefit.

---

## Performance Requirements

- **Initial Page Load (100 pins)**: <3 seconds on 3G (SC-001)
- **Lazy Loading Effectiveness**: ≥70% images deferred (SC-007)
- **Fallback Speed**: <100ms to swap to placeholder (instant to user)
- **Canvas Rendering**: 60fps with external thumbnails (leverages spec 001 Konva optimization)

---

## Accessibility

**ARIA Labels**:

```vue
<img
  :src="thumbnailSrc"
  :alt="pin.title"
  :aria-label="`Thumbnail for ${pin.title}`"
  loading="lazy"
  @error="handleImageError"
/>
```

**Keyboard Navigation**:

```vue
<div class="pin-card" tabindex="0" @keydown.enter="viewPin">
  <img :src="thumbnailSrc" :alt="pin.title" loading="lazy" @error="handleImageError" />
  <h3>{{ pin.title }}</h3>
</div>
```

**Screen Reader Fallback**:

```vue
<img
  :src="thumbnailSrc"
  :alt="pin.title"
  :aria-describedby="`pin-${pin.id}-desc`"
  loading="lazy"
  @error="handleImageError"
/>
<span :id="`pin-${pin.id}-desc`" class="sr-only">
  External thumbnail from {{ getDomain(pin.url) }}
</span>
```

---

## Next Steps

1. Create quickstart guide with OpenGraph scraper setup
2. Document placeholder SVG design requirements
3. Update plan.md with UI component architecture
