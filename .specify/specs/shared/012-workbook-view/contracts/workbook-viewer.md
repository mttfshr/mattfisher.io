# Contract: Workbook Viewer

**Feature**: 012-workbook-view | **Component**: `WorkbookViewer.vue`, `useKeyboardNav.js`, `useCollectionContext.js`

## Overview

Full-screen media viewer component that displays collection items (videos, images, sound clips, interactives, posts, notes) with slider-style navigation. Supports keyboard shortcuts, autoplay, and view switching.

---

## Components

### `WorkbookViewer.vue`

**Purpose**: Main full-screen viewer component

**Props**:
```typescript
{
  itemId: string | number;  // Item ID from URL param
  collectionSlug: string;   // Collection slug from ?collection= param
}
```

**Template Structure**:
```vue
<template>
  <div class="workbook-viewer" :class="{ 'fullscreen': isFullscreen }">
    <!-- Media Content (dynamic component based on item type) -->
    <component
      :is="currentMediaComponent"
      :item="currentItem"
      :autoplay="shouldAutoplay"
      @ended="onMediaEnded"
    />

    <!-- Minimal UI Chrome -->
    <WorkbookControls
      :current-index="currentIndex"
      :total="totalItems"
      :has-previous="!!previousItem"
      :has-next="!!nextItem"
      :collection-name="collectionName"
      @navigate-previous="navigatePrevious"
      @navigate-next="navigateNext"
      @switch-view="switchView"
      @exit="exitWorkbook"
    />

    <!-- Loading State -->
    <div v-if="isLoading" class="loading-overlay">
      <span>Loading...</span>
    </div>
  </div>
</template>
```

**Computed Properties**:
- `currentMediaComponent`: Determines which Vue component to render (VideoEmbed, ImageViewer, AudioPlayer, etc.)
- `shouldAutoplay`: Returns true for videos, false for audio
- `currentIndex`: Index of current item in collection
- `totalItems`: Total media items in collection
- `previousItem`: Previous item object (or null)
- `nextItem`: Next item object (or null)

**Methods**:
- `navigatePrevious()`: Navigate to previous item in collection
- `navigateNext()`: Navigate to next item in collection
- `switchView(view)`: Switch between 'workbook' and 'explorer' views
- `exitWorkbook()`: Return to collection overview page
- `onMediaEnded()`: Auto-advance to next item when video/audio ends (optional)

**Keyboard Navigation**:
Uses `useKeyboardNav` composable with handlers for Arrow Left/Right, ESC, Space.

---

### `WorkbookControls.vue`

**Purpose**: Minimal UI chrome for navigation and view switching

**Props**:
```typescript
{
  currentIndex: number;
  total: number;
  hasPrevious: boolean;
  hasNext: boolean;
  collectionName: string;
}
```

**Emits**:
- `navigate-previous`: User clicked previous button or Arrow Left
- `navigate-next`: User clicked next button or Arrow Right
- `switch-view`: User clicked view switcher (workbook ↔ explorer)
- `exit`: User clicked exit button or pressed ESC

**Template Structure**:
```vue
<template>
  <div class="workbook-controls" :class="{ 'visible': controlsVisible }">
    <!-- Top Bar: Collection name + Exit -->
    <div class="top-bar">
      <h2 class="collection-name">{{ collectionName }}</h2>
      <button class="exit-btn" @click="$emit('exit')" aria-label="Exit workbook">
        ✕
      </button>
    </div>

    <!-- Bottom Bar: Navigation + View Switcher -->
    <div class="bottom-bar">
      <!-- Navigation -->
      <div class="navigation">
        <button
          class="nav-btn prev"
          @click="$emit('navigate-previous')"
          :disabled="!hasPrevious"
          aria-label="Previous item"
        >
          ←
        </button>

        <span class="item-counter">
          {{ currentIndex + 1 }} / {{ total }}
        </span>

        <button
          class="nav-btn next"
          @click="$emit('navigate-next')"
          :disabled="!hasNext"
          aria-label="Next item"
        >
          →
        </button>
      </div>

      <!-- View Switcher -->
      <div class="view-switcher">
        <button
          class="view-btn"
          @click="$emit('switch-view', 'workbook')"
          :class="{ active: currentView === 'workbook' }"
        >
          Workbook
        </button>
        <button
          class="view-btn"
          @click="$emit('switch-view', 'explorer')"
          :class="{ active: currentView === 'explorer' }"
        >
          Explorer
        </button>
      </div>
    </div>
  </div>
</template>
```

**Auto-Hide Behavior**:
- Controls fade out after 3 seconds of mouse inactivity
- Mouse movement shows controls
- Keyboard usage shows controls
- Touch on mobile shows controls

**Styling**:
```css
.workbook-controls {
  position: fixed;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s;
}

.workbook-controls.visible {
  opacity: 1;
}

.top-bar,
.bottom-bar {
  pointer-events: auto;
}

.top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 1rem 2rem;
  background: linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%);
}

.bottom-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 1rem 2rem;
  background: linear-gradient(0deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
```

---

## Composables

### `useCollectionContext()`

**Purpose**: Manage collection context from URL parameters

**Returns**:
```typescript
{
  collectionSlug: ComputedRef<string>;
  collection: ComputedRef<Collection | null>;
  mediaItems: ComputedRef<Item[]>;
  currentIndex: ComputedRef<number>;
  currentItem: ComputedRef<Item | null>;
  previousItem: ComputedRef<Item | null>;
  nextItem: ComputedRef<Item | null>;
  isLoading: Ref<boolean>;
}
```

**Implementation**:
```javascript
// composables/useCollectionContext.js
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { getCollection, evaluateTagQuery } from '../services/collectionService';
import { getAllPublicItems } from '../services/itemService';

export function useCollectionContext() {
  const route = useRoute();
  const isLoading = ref(true);

  // Get collection slug from ?collection= param
  const collectionSlug = computed(() => route.query.collection);

  // Load collection data
  const collection = computed(() => {
    if (!collectionSlug.value) return null;
    return getCollection(collectionSlug.value);
  });

  // Get all public items
  const allItems = computed(() => getAllPublicItems());

  // Filter items by collection tag query
  const collectionItems = computed(() => {
    if (!collection.value) return [];

    const tagQuery = JSON.parse(collection.value.tag_query);

    return allItems.value.filter(item => {
      const itemData = JSON.parse(item.data || '{}');
      const itemTags = itemData.tags || [];
      return evaluateTagQuery(itemTags, tagQuery);
    });
  });

  // Filter media only (exclude pins)
  const mediaItems = computed(() => {
    return collectionItems.value
      .filter(item => ['video', 'image', 'sound', 'interactive', 'post', 'note'].includes(item.type))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  });

  // Current item index
  const currentIndex = computed(() => {
    const itemId = parseInt(route.params.id);
    return mediaItems.value.findIndex(item => item.id === itemId);
  });

  // Current item
  const currentItem = computed(() => {
    if (currentIndex.value === -1) return null;
    return mediaItems.value[currentIndex.value];
  });

  // Previous item
  const previousItem = computed(() => {
    if (currentIndex.value <= 0) return null;
    return mediaItems.value[currentIndex.value - 1];
  });

  // Next item
  const nextItem = computed(() => {
    if (currentIndex.value >= mediaItems.value.length - 1) return null;
    return mediaItems.value[currentIndex.value + 1];
  });

  return {
    collectionSlug,
    collection,
    mediaItems,
    currentIndex,
    currentItem,
    previousItem,
    nextItem,
    isLoading
  };
}
```

---

### `useKeyboardNav(options)`

**Purpose**: Handle keyboard shortcuts for navigation

**Parameters**:
```typescript
{
  onNext?: () => void;
  onPrevious?: () => void;
  onEscape?: () => void;
  onPlayPause?: () => void;
  enabled?: boolean;
}
```

**Returns**:
```typescript
{
  handleKeyDown: (event: KeyboardEvent) => void;
}
```

**Implementation**:
```javascript
// composables/useKeyboardNav.js
import { onMounted, onUnmounted } from 'vue';

export function useKeyboardNav(options = {}) {
  const {
    onNext,
    onPrevious,
    onEscape,
    onPlayPause,
    enabled = true
  } = options;

  function handleKeyDown(event) {
    if (!enabled) return;

    // Prevent default for Workbook-specific keys
    const workbookKeys = ['ArrowRight', 'ArrowLeft', 'Escape', ' '];
    if (workbookKeys.includes(event.key)) {
      event.preventDefault();
    }

    switch (event.key) {
      case 'ArrowRight':
        onNext?.();
        break;

      case 'ArrowLeft':
        onPrevious?.();
        break;

      case 'Escape':
        onEscape?.();
        break;

      case ' ':
        onPlayPause?.();
        break;
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeyDown);
  });

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown);
  });

  return { handleKeyDown };
}
```

**Keyboard Shortcuts**:
| Key | Action | Handler |
|-----|--------|---------|
| Arrow Right (→) | Next item | `onNext()` |
| Arrow Left (←) | Previous item | `onPrevious()` |
| Escape (ESC) | Exit workbook | `onEscape()` |
| Space | Play/pause video or audio | `onPlayPause()` |
| Tab | Cycle through UI controls | Browser default |

---

## Navigation Operations

### `navigateNext()`

**Purpose**: Navigate to next item in collection

**Workflow**:
1. Check if `nextItem` exists
2. If yes, navigate to `/items/${nextItem.id}?collection=${collectionSlug}`
3. If no, disable next button (end of collection)

**Implementation**:
```javascript
function navigateNext() {
  if (!nextItem.value) return;

  router.push({
    path: `/items/${nextItem.value.id}`,
    query: { collection: collectionSlug.value, view: 'workbook' }
  });
}
```

**URL Example**:
```
Current: /items/42?collection=music-work
Next:    /items/99?collection=music-work
```

---

### `navigatePrevious()`

**Purpose**: Navigate to previous item in collection

**Workflow**:
1. Check if `previousItem` exists
2. If yes, navigate to `/items/${previousItem.id}?collection=${collectionSlug}`
3. If no, disable previous button (start of collection)

**Implementation**:
```javascript
function navigatePrevious() {
  if (!previousItem.value) return;

  router.push({
    path: `/items/${previousItem.value.id}`,
    query: { collection: collectionSlug.value, view: 'workbook' }
  });
}
```

---

### `switchView(view)`

**Purpose**: Switch between Workbook and Idea-Space Explorer views

**Parameters**:
- `view` (string): 'workbook' or 'explorer'

**Workflow**:
1. Update URL query param: `?view=${view}`
2. Vue Router triggers route change
3. Parent component swaps WorkbookViewer ↔ ExplorerView components

**Implementation**:
```javascript
function switchView(view) {
  router.push({
    path: route.path,
    query: { ...route.query, view }
  });
}
```

**URL Example**:
```
Workbook:  /items/42?collection=music-work&view=workbook
→ Click "Explorer"
Explorer:  /items/42?collection=music-work&view=explorer
```

---

### `exitWorkbook()`

**Purpose**: Exit full-screen Workbook view and return to collection page

**Workflow**:
1. Navigate to `/collections/${collectionSlug}`
2. Collection overview page loads
3. User can browse grid view or re-enter Workbook

**Implementation**:
```javascript
function exitWorkbook() {
  router.push(`/collections/${collectionSlug.value}`);
}
```

---

## Media Component Integration

### Dynamic Component Rendering

**Type-to-Component Mapping**:
```javascript
const currentMediaComponent = computed(() => {
  if (!currentItem.value) return null;

  const componentMap = {
    video: 'VideoEmbed',
    image: 'ImageViewer',
    sound: 'AudioPlayer',
    interactive: 'InteractiveEmbed',
    post: 'MarkdownRenderer',
    note: 'MarkdownRenderer'
  };

  return componentMap[currentItem.value.type];
});
```

### Autoplay Behavior

**Autoplay Rules**:
```javascript
const shouldAutoplay = computed(() => {
  if (!currentItem.value) return false;

  // Autoplay videos (muted), not audio
  return currentItem.value.type === 'video';
});
```

**Video Embed with Autoplay**:
```vue
<template>
  <iframe
    v-if="item.type === 'video'"
    :src="`https://player.vimeo.com/video/${item.data.vimeo_id}?autoplay=1&muted=1`"
    allow="autoplay; fullscreen"
    frameborder="0"
  ></iframe>
</template>
```

**Audio Player (No Autoplay)**:
```vue
<AudioPlayer :item="item" :autoplay="false" />
<!-- User must click play button -->
```

---

## Performance Targets

- **Initial load**: <1s (Workbook viewer + first item)
- **Navigation**: <100ms (next/previous item switch)
- **Autoplay start**: <200ms (video starts playing)
- **Controls show/hide**: 60fps smooth animations
- **Keyboard response**: <50ms (immediate feedback)

---

## Accessibility

### Keyboard Navigation

- All controls accessible via Tab key
- Focus indicators visible
- Arrow keys navigate items
- ESC exits full-screen mode

### Screen Reader Support

```html
<div role="region" aria-label="Workbook viewer" aria-live="polite">
  <span class="sr-only">
    Viewing item {{ currentIndex + 1 }} of {{ total }} in {{ collectionName }} collection
  </span>
</div>
```

**Announcements**:
- "Now viewing item 2 of 12: Video title"
- "Navigated to next item"
- "Exited workbook view"

### ARIA Attributes

```html
<button
  aria-label="Next item"
  :aria-disabled="!hasNext"
  @click="navigateNext"
>
  →
</button>
```

---

## Testing

### Unit Tests

**File**: `tests/unit/useCollectionContext.test.js`

```javascript
describe('useCollectionContext', () => {
  it('returns media items only (excludes pins)', () => {
    const { mediaItems } = useCollectionContext();

    expect(mediaItems.value.every(item => item.type !== 'pin')).toBe(true);
  });

  it('calculates correct current index', () => {
    // Mock route params: { id: '42' }
    const { currentIndex, mediaItems } = useCollectionContext();

    expect(currentIndex.value).toBe(0); // First item
  });

  it('returns null for previousItem at start', () => {
    const { previousItem } = useCollectionContext();

    expect(previousItem.value).toBeNull();
  });

  it('returns null for nextItem at end', () => {
    // Mock last item in collection
    const { nextItem } = useCollectionContext();

    expect(nextItem.value).toBeNull();
  });
});
```

**File**: `tests/unit/useKeyboardNav.test.js`

```javascript
describe('useKeyboardNav', () => {
  it('calls onNext when Arrow Right pressed', () => {
    const onNext = vi.fn();
    const { handleKeyDown } = useKeyboardNav({ onNext });

    handleKeyDown(new KeyboardEvent('keydown', { key: 'ArrowRight' }));

    expect(onNext).toHaveBeenCalledOnce();
  });

  it('prevents default for Arrow keys', () => {
    const event = new KeyboardEvent('keydown', { key: 'ArrowRight' });
    const preventDefaultSpy = vi.spyOn(event, 'preventDefault');

    const { handleKeyDown } = useKeyboardNav({ onNext: () => {} });
    handleKeyDown(event);

    expect(preventDefaultSpy).toHaveBeenCalled();
  });
});
```

### E2E Tests

**File**: `tests/e2e/workbookViewer.spec.js`

```javascript
import { test, expect } from '@playwright/test';

test('navigates between items with arrow keys', async ({ page }) => {
  await page.goto('/items/42?collection=music-work');

  // Verify first item loaded
  await expect(page.locator('.workbook-viewer')).toBeVisible();
  await expect(page.locator('.item-counter')).toHaveText('1 / 12');

  // Press Arrow Right
  await page.keyboard.press('ArrowRight');

  // Verify navigated to next item
  await expect(page).toHaveURL(/\/items\/99\?collection=music-work/);
  await expect(page.locator('.item-counter')).toHaveText('2 / 12');
});

test('exits workbook with Escape key', async ({ page }) => {
  await page.goto('/items/42?collection=music-work');

  // Press Escape
  await page.keyboard.press('Escape');

  // Verify returned to collection page
  await expect(page).toHaveURL('/collections/music-work');
});

test('autoplays videos muted', async ({ page }) => {
  await page.goto('/items/42?collection=music-work'); // Video item

  // Wait for iframe to load
  const iframe = page.frameLocator('iframe[src*="vimeo"]');

  // Verify autoplay and muted params in iframe src
  await expect(page.locator('iframe')).toHaveAttribute('src', /autoplay=1/);
  await expect(page.locator('iframe')).toHaveAttribute('src', /muted=1/);
});

test('switches view to Explorer', async ({ page }) => {
  await page.goto('/items/42?collection=music-work');

  // Click Explorer button
  await page.click('button:has-text("Explorer")');

  // Verify URL changed
  await expect(page).toHaveURL(/view=explorer/);
});
```

---

## Summary

- **3 main components**: WorkbookViewer, WorkbookControls, media components (reused from spec 010)
- **2 composables**: useCollectionContext (navigation logic), useKeyboardNav (keyboard shortcuts)
- **URL-based routing**: `/items/[id]?collection=[slug]&view=workbook`
- **Keyboard shortcuts**: Arrow Left/Right, ESC, Space
- **Autoplay**: Videos muted (allowed), audio requires user interaction
- **Performance**: <1s load, <100ms navigation, 60fps animations
- **Accessibility**: Full keyboard support, screen reader announcements, ARIA labels
- **Testing**: Unit tests for composables, E2E tests for full workflow
