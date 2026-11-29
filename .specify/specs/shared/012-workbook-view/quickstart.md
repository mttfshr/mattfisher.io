# Quickstart: Workbook View

**Feature**: 012-workbook-view | **Time to Working Demo**: 3-4 hours

## Prerequisites

- Spec 010 (Multi-Type Creative Work) implemented (items table with 6 types, media components)
- Spec 001 (Idea-Space Explorer) implemented (collections table, tag query system)
- Node.js 18+
- VitePress 1.x running
- Vue Router configured in VitePress theme

## Step 1: Install Dependencies (2 minutes)

No new dependencies! Workbook View reuses existing components from spec 010.

**Verify existing packages**:
```bash
npm list photoswipe howler dompurify
```

All should be installed from spec 010.

---

## Step 2: Create Composables (30 minutes)

### 2a. Collection Context Composable

**File**: `docs/.vitepress/theme/composables/useCollectionContext.js`

```javascript
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useData } from 'vitepress';

export function useCollectionContext() {
  const route = useRoute();
  const { site } = useData();

  // Get collection slug from ?collection= param
  const collectionSlug = computed(() => route.query.collection);

  // Load collection data (from VitePress data loader)
  const collection = computed(() => {
    if (!collectionSlug.value) return null;

    // Access pre-loaded collection data
    const collections = site.value.themeConfig?.collections || [];
    return collections.find(c => c.slug === collectionSlug.value);
  });

  // Get media items from collection (pre-filtered at build time)
  const mediaItems = computed(() => {
    if (!collection.value) return [];
    return collection.value.mediaItems || [];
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
    nextItem
  };
}
```

### 2b. Keyboard Navigation Composable

**File**: `docs/.vitepress/theme/composables/useKeyboardNav.js`

```javascript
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

    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        onNext?.();
        break;

      case 'ArrowLeft':
        event.preventDefault();
        onPrevious?.();
        break;

      case 'Escape':
        event.preventDefault();
        onEscape?.();
        break;

      case ' ':
        event.preventDefault();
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

---

## Step 3: Create Workbook Controls Component (45 minutes)

**File**: `docs/.vitepress/theme/components/WorkbookControls.vue`

```vue
<template>
  <div class="workbook-controls" :class="{ 'visible': controlsVisible }" @mousemove="showControls">
    <!-- Top Bar -->
    <div class="top-bar">
      <h2 class="collection-name">{{ collectionName }}</h2>
      <button class="exit-btn" @click="$emit('exit')" aria-label="Exit workbook">
        ✕
      </button>
    </div>

    <!-- Bottom Bar -->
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

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';

const props = defineProps({
  currentIndex: Number,
  total: Number,
  hasPrevious: Boolean,
  hasNext: Boolean,
  collectionName: String
});

defineEmits(['navigate-previous', 'navigate-next', 'switch-view', 'exit']);

const route = useRoute();
const currentView = computed(() => route.query.view || 'workbook');

// Auto-hide controls
const controlsVisible = ref(true);
let hideTimeout;

function showControls() {
  controlsVisible.value = true;
  clearTimeout(hideTimeout);

  hideTimeout = setTimeout(() => {
    controlsVisible.value = false;
  }, 3000); // Hide after 3 seconds
}

onMounted(() => {
  showControls(); // Show initially
});
</script>

<style scoped>
.workbook-controls {
  position: fixed;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s;
  z-index: 1000;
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
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.collection-name {
  color: white;
  font-size: 1.2rem;
  margin: 0;
}

.exit-btn {
  background: rgba(255,255,255,0.2);
  border: none;
  color: white;
  font-size: 1.5rem;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.2s;
}

.exit-btn:hover {
  background: rgba(255,255,255,0.3);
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

.navigation {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-btn {
  background: rgba(255,255,255,0.2);
  border: none;
  color: white;
  font-size: 1.5rem;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.2s;
}

.nav-btn:hover:not(:disabled) {
  background: rgba(255,255,255,0.3);
}

.nav-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.item-counter {
  color: white;
  font-size: 1rem;
}

.view-switcher {
  display: flex;
  gap: 0.5rem;
}

.view-btn {
  padding: 0.5rem 1rem;
  background: rgba(255,255,255,0.2);
  border: none;
  color: white;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.2s;
}

.view-btn:hover {
  background: rgba(255,255,255,0.3);
}

.view-btn.active {
  background: var(--vp-c-brand);
}
</style>
```

---

## Step 4: Create Workbook Viewer Component (60 minutes)

**File**: `docs/.vitepress/theme/components/WorkbookViewer.vue`

```vue
<template>
  <div class="workbook-viewer">
    <!-- Media Content -->
    <component
      v-if="currentItem"
      :is="currentMediaComponent"
      :item="currentItem"
      :autoplay="shouldAutoplay"
    />

    <!-- Controls -->
    <WorkbookControls
      :current-index="currentIndex"
      :total="mediaItems.length"
      :has-previous="!!previousItem"
      :has-next="!!nextItem"
      :collection-name="collection?.name || ''"
      @navigate-previous="navigatePrevious"
      @navigate-next="navigateNext"
      @switch-view="switchView"
      @exit="exitWorkbook"
    />

    <!-- Loading State -->
    <div v-if="!currentItem" class="loading">
      <p>Loading...</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useCollectionContext } from '../composables/useCollectionContext';
import { useKeyboardNav } from '../composables/useKeyboardNav';
import WorkbookControls from './WorkbookControls.vue';

// Import existing media components from spec 010
import ImageViewer from './ImageViewer.vue';
import AudioPlayer from './AudioPlayer.vue';
import InteractiveEmbed from './InteractiveEmbed.vue';
import MarkdownRenderer from './MarkdownRenderer.vue';

const router = useRouter();

// Get collection context
const {
  collectionSlug,
  collection,
  mediaItems,
  currentIndex,
  currentItem,
  previousItem,
  nextItem
} = useCollectionContext();

// Determine media component
const currentMediaComponent = computed(() => {
  if (!currentItem.value) return null;

  const componentMap = {
    video: 'iframe', // Use iframe for Vimeo embeds
    image: ImageViewer,
    sound: AudioPlayer,
    interactive: InteractiveEmbed,
    post: MarkdownRenderer,
    note: MarkdownRenderer
  };

  return componentMap[currentItem.value.type];
});

// Autoplay logic
const shouldAutoplay = computed(() => {
  return currentItem.value?.type === 'video';
});

// Navigation
function navigateNext() {
  if (!nextItem.value) return;

  router.push({
    path: `/items/${nextItem.value.id}`,
    query: { collection: collectionSlug.value, view: 'workbook' }
  });
}

function navigatePrevious() {
  if (!previousItem.value) return;

  router.push({
    path: `/items/${previousItem.value.id}`,
    query: { collection: collectionSlug.value, view: 'workbook' }
  });
}

function switchView(view) {
  router.push({
    path: router.currentRoute.value.path,
    query: { ...router.currentRoute.value.query, view }
  });
}

function exitWorkbook() {
  router.push(`/collections/${collectionSlug.value}`);
}

// Keyboard navigation
useKeyboardNav({
  onNext: navigateNext,
  onPrevious: navigatePrevious,
  onEscape: exitWorkbook,
  onPlayPause: () => {
    // Toggle play/pause for video/audio
    const media = document.querySelector('video, audio');
    if (media) {
      media.paused ? media.play() : media.pause();
    }
  }
});
</script>

<style scoped>
.workbook-viewer {
  position: fixed;
  inset: 0;
  background: black;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.workbook-viewer iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.loading {
  color: white;
  font-size: 1.5rem;
}
</style>
```

---

## Step 5: Update Item Page to Support Workbook View (30 minutes)

**File**: `docs/.vitepress/theme/pages/items/[id].vue` (or `.md` with custom layout)

```vue
<template>
  <div>
    <!-- Workbook View (full-screen) -->
    <WorkbookViewer v-if="isWorkbookView" />

    <!-- Standard Detail View (default) -->
    <ItemDetail v-else :item="item" />
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useData } from 'vitepress';
import WorkbookViewer from '../../components/WorkbookViewer.vue';
import ItemDetail from '../../components/ItemDetail.vue'; // Existing from spec 010

const route = useRoute();
const { frontmatter } = useData();

// Check if Workbook view requested
const isWorkbookView = computed(() => {
  return route.query.collection && (!route.query.view || route.query.view === 'workbook');
});

const item = computed(() => frontmatter.value.item || {});
</script>
```

---

## Step 6: Add "View as Workbook" Button to Collection Page (15 minutes)

**File**: `docs/.vitepress/theme/pages/collections/[slug].vue`

```vue
<template>
  <div class="collection-page">
    <header>
      <h1>{{ collection.name }}</h1>

      <!-- View Toggle -->
      <div class="view-toggle">
        <button @click="viewAsWorkbook" class="workbook-btn">
          View as Workbook
        </button>
        <button @click="viewAsExplorer" class="explorer-btn">
          View as Explorer
        </button>
      </div>
    </header>

    <!-- Item Grid (existing) -->
    <ItemGrid :items="collection.items" />
  </div>
</template>

<script setup>
import { useRouter, useData } from 'vitepress';

const router = useRouter();
const { frontmatter } = useData();

const collection = computed(() => frontmatter.value.collection || {});

function viewAsWorkbook() {
  // Navigate to first media item in Workbook view
  const firstMediaItem = collection.value.mediaItems?.[0];
  if (firstMediaItem) {
    router.push(`/items/${firstMediaItem.id}?collection=${collection.value.slug}`);
  }
}

function viewAsExplorer() {
  // Navigate to Idea-Space Explorer (spec 001)
  router.push(`/explorer/${collection.value.slug}`);
}
</script>

<style scoped>
.view-toggle {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.workbook-btn,
.explorer-btn {
  padding: 0.75rem 1.5rem;
  background: var(--vp-c-brand);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.workbook-btn:hover,
.explorer-btn:hover {
  opacity: 0.9;
}
</style>
```

---

## Step 7: Configure VitePress Data Loader (20 minutes)

**File**: `docs/.vitepress/config.js` (add data loader)

```javascript
import { defineConfig } from 'vitepress';
import Database from 'better-sqlite3';

const db = new Database('workspace.db');

export default defineConfig({
  // ... existing config

  themeConfig: {
    // Pre-load collections with media items for Workbook view
    collections: loadCollections()
  }
});

function loadCollections() {
  const collections = db.prepare('SELECT * FROM collections WHERE visibility = "public"').all();
  const items = db.prepare('SELECT * FROM items WHERE public = 1').all();

  return collections.map(collection => {
    const tagQuery = JSON.parse(collection.tag_query);

    // Filter items by tag query
    const collectionItems = items.filter(item => {
      const itemData = JSON.parse(item.data || '{}');
      const itemTags = itemData.tags || [];
      return evaluateTagQuery(itemTags, tagQuery);
    });

    // Filter media only (exclude pins)
    const mediaItems = collectionItems
      .filter(item => ['video', 'image', 'sound', 'interactive', 'post', 'note'].includes(item.type))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return {
      id: collection.id,
      slug: collection.slug,
      name: collection.name,
      mediaItems: mediaItems.map(item => ({
        id: item.id,
        type: item.type,
        title: item.title,
        data: JSON.parse(item.data || '{}'),
        created_at: item.created_at
      }))
    };
  });
}

function evaluateTagQuery(itemTags, ast) {
  if (ast.type === 'tag') {
    return itemTags.includes(ast.value);
  }

  if (ast.operator === 'AND') {
    return ast.operands.every(op => evaluateTagQuery(itemTags, op));
  }

  if (ast.operator === 'OR') {
    return ast.operands.some(op => evaluateTagQuery(itemTags, op));
  }

  if (ast.operator === 'NOT') {
    return !evaluateTagQuery(itemTags, ast.operand);
  }

  return false;
}
```

---

## Step 8: Test Workbook View (30 minutes)

### 8a. Start Dev Server

```bash
npm run docs:dev
```

### 8b. Navigate to Collection

1. Open `http://localhost:5173/collections/music-work`
2. Click "View as Workbook" button
3. Should redirect to `/items/42?collection=music-work` (first media item)

### 8c. Test Navigation

- **Arrow Right (→)**: Navigate to next item
- **Arrow Left (←)**: Navigate to previous item
- **Escape**: Exit to collection page
- **Space**: Play/pause video (if video item)

### 8d. Test Autoplay

1. Navigate to video item
2. Video should autoplay muted
3. Navigate to audio item
4. Audio should NOT autoplay (show play button)

### 8e. Test View Switching

1. In Workbook view, click "Explorer" button
2. URL should change to `?view=explorer`
3. Idea-Space Explorer should load (if implemented)
4. Click "Workbook" button
5. Should return to Workbook view

### 8f. Test Controls Auto-Hide

1. Move mouse in Workbook view
2. Controls should appear
3. Wait 3 seconds without moving mouse
4. Controls should fade out

### 8g. Verify URL Behavior

```
Direct link (no collection):
/items/42 → Standard detail page (spec 010)

With collection param:
/items/42?collection=music-work → Workbook view

With explicit view param:
/items/42?collection=music-work&view=workbook → Workbook view
/items/42?collection=music-work&view=explorer → Explorer view
```

---

## Working Demo Checklist

✅ **Composables created** (useCollectionContext, useKeyboardNav)
✅ **Components created** (WorkbookViewer, WorkbookControls)
✅ **Item page updated** to support `?view=workbook` param
✅ **Collection page updated** with "View as Workbook" button
✅ **Data loader configured** to pre-load collections
✅ **Navigation works** (Arrow keys, previous/next buttons)
✅ **Autoplay works** (videos autoplay muted, audio requires click)
✅ **View switching works** (Workbook ↔ Explorer)
✅ **Controls auto-hide** after 3 seconds
✅ **URL structure correct** (`/items/[id]?collection=[slug]`)

---

## Next Steps

1. **Add URL state persistence**: Remember current item when switching views
2. **Implement auto-advance**: Navigate to next item when video ends (optional)
3. **Add fullscreen API**: Native browser fullscreen mode (F11 equivalent)
4. **Improve transitions**: Smooth slide animations between items
5. **Add touch gestures**: Swipe left/right on mobile
6. **Optimize performance**: Lazy load adjacent items for faster navigation
7. **Add keyboard shortcuts help**: Show overlay with Shift+? key

---

## Troubleshooting

**Issue**: Controls don't auto-hide

**Solution**: Check `controlsVisible` ref and `setTimeout` logic in WorkbookControls.vue. Ensure mouse movement triggers `showControls()`.

---

**Issue**: Keyboard navigation not working

**Solution**: Verify `useKeyboardNav` composable is called in WorkbookViewer. Check that `window.addEventListener` is attached on mount.

---

**Issue**: Collection context not found

**Solution**: Ensure VitePress data loader runs at build time. Check `site.themeConfig.collections` is populated. Verify query param `?collection=music-work` matches collection slug in database.

---

**Issue**: Video doesn't autoplay

**Solution**: Check Vimeo iframe includes `?autoplay=1&muted=1` params. Browsers require muted flag for autoplay. Verify `allow="autoplay"` attribute on iframe.

---

**Issue**: Previous/next buttons disabled

**Solution**: Verify `previousItem` and `nextItem` computed properties return correct values from `useCollectionContext`. Check collection has multiple media items.

---

## Summary

**Time Investment**: 3-4 hours

**Key Files Created**:
- `useCollectionContext.js` (navigation logic)
- `useKeyboardNav.js` (keyboard shortcuts)
- `WorkbookViewer.vue` (full-screen viewer)
- `WorkbookControls.vue` (UI chrome)
- Updated `[id].vue` (item page with view modes)
- Updated `[slug].vue` (collection page with "View as Workbook" button)
- Updated `config.js` (data loader)

**No Database Changes**: Workbook View is presentation-only

**Dependencies**: None (reuses spec 010 components)

**Result**: Full-screen media viewer with slider navigation, keyboard shortcuts, autoplay, and view switching between Workbook and Idea-Space Explorer.
