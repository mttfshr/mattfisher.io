# Research: Workbook View

**Feature**: 012-workbook-view | **Phase**: 0 (Research)

## Overview

This document resolves technical unknowns from the plan.md Technical Context section and clarifies URL structure questions from the spec.

---

## Research Questions

### 1. Canonical Item URLs and Collection Context

**Question**: How do we handle canonical item URLs when an item belongs to multiple collections? How do we pass collection context without duplicating URLs?

**Decision**: **Canonical URL pattern `/items/[id]` with optional `?collection=[slug]` query parameter**

**Rationale**:
- SEO-friendly: Single canonical URL per item (`/items/42`)
- Collection context optional: `/ items/42?collection=music-work`
- No URL duplication: Same item ID regardless of collection
- Query params preserve browser history: back/forward buttons work correctly
- VitePress supports: Client-side routing can read URL params via `useRoute()`
- Shareable: URLs with collection param open Workbook view in that collection context

**URL Examples**:
```
# Direct item link (no collection context)
https://mattfisher.io/items/42

# Item in specific collection (Workbook view context)
https://mattfisher.io/items/42?collection=music-work

# View mode explicitly specified
https://mattfisher.io/items/42?collection=music-work&view=workbook
https://mattfisher.io/items/42?collection=music-work&view=explorer
```

**Behavior**:
- `/items/42` → Default detail page (standard item view from spec 010)
- `/items/42?collection=music-work` → Workbook view with collection navigation
- `/items/42?view=explorer` → Idea-Space Explorer view (future, spec 001)

**Alternatives Considered**:
- **Nested URLs** (`/collections/music-work/items/42`): Creates duplicate URLs for items in multiple collections, bad for SEO, complicates canonical link tags
- **Hash fragments** (`/items/42#collection=music-work`): Not indexed by search engines, hash changes don't trigger page loads
- **Cookie/localStorage**: Not shareable, breaks direct links
- **Separate Workbook URLs** (`/workbook/42`): Duplicates item content, SEO issues with duplicate content

---

### 2. View Switching Between Idea-Space Explorer and Workbook

**Question**: When switching views, how is the current item maintained if URL structure differs between views?

**Decision**: **Client-side view toggle using `?view=` query parameter**

**Rationale**:
- Item ID stays constant in URL (`/items/42`)
- View parameter toggles display mode: `?view=workbook` or `?view=explorer`
- Collection context preserved: `?collection=music-work&view=explorer`
- No page reload: Vue reactivity switches components client-side
- Browser history: Each view switch creates new history entry (back button works)

**Implementation**:
```vue
<!-- WorkbookControls.vue -->
<template>
  <div class="view-switcher">
    <button @click="switchView('workbook')" :class="{ active: currentView === 'workbook' }">
      Workbook
    </button>
    <button @click="switchView('explorer')" :class="{ active: currentView === 'explorer' }">
      Explorer
    </button>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router';
import { computed } from 'vue';

const route = useRoute();
const router = useRouter();

const currentView = computed(() => route.query.view || 'workbook');

function switchView(view) {
  router.push({
    path: route.path,
    query: { ...route.query, view }
  });
}
</script>
```

**User Flow**:
1. User opens `/items/42?collection=music-work` → Workbook view (default)
2. Clicks "Explorer" button → URL becomes `/items/42?collection=music-work&view=explorer`
3. Idea-Space Explorer loads (spec 001), showing item 42 in music-work collection canvas
4. Clicks "Workbook" button → URL becomes `/items/42?collection=music-work&view=workbook`
5. Back to full-screen Workbook view

**Alternatives Considered**:
- **Separate routes** (`/workbook/[id]`, `/explorer/[id]`): Duplicates item rendering logic, complicates canonical URLs
- **Modal overlay**: Doesn't change URL, can't share specific view state
- **Toggle without URL update**: Breaks back button, can't bookmark view preference

---

### 3. Direct Link Behavior (Item URL Without Collection Context)

**Question**: What opens when someone visits `/items/42` directly? Is there a separate item detail page or does it open Workbook view?

**Decision**: **Default to standard item detail page (spec 010), not Workbook view**

**Rationale**:
- Workbook view requires collection context for navigation (previous/next items)
- Direct item links have no collection → no previous/next context
- Standard detail page (spec 010) shows item content + metadata + related work
- Workbook view is collection-scoped feature, not default item presentation
- User can navigate to Workbook from detail page if item belongs to collections

**URL Behavior Matrix**:
| URL | View | Behavior |
|-----|------|----------|
| `/items/42` | Standard detail | Show item content (spec 010) with links to collections it belongs to |
| `/items/42?collection=music-work` | Workbook | Full-screen viewer with collection navigation (←/→ arrows) |
| `/items/42?view=workbook` | Error/Redirect | No collection context → redirect to standard detail or show "Select a collection" |
| `/items/42?collection=music-work&view=workbook` | Workbook | Full-screen viewer in music-work collection |
| `/items/42?collection=music-work&view=explorer` | Explorer | Idea-Space canvas for music-work collection, focused on item 42 |

**Standard Detail Page Enhancement**:
Add "View in Collection" links:
```vue
<!-- ItemDetail.vue (spec 010) -->
<div class="collections-list">
  <h3>This item appears in:</h3>
  <ul>
    <li v-for="collection in item.collections" :key="collection.slug">
      <a :href="`/items/${item.id}?collection=${collection.slug}`">
        {{ collection.name }} (Workbook)
      </a>
      <a :href="`/items/${item.id}?collection=${collection.slug}&view=explorer`">
        {{ collection.name }} (Explorer)
      </a>
    </li>
  </ul>
</div>
```

**Alternatives Considered**:
- **Always open Workbook**: Confusing when there's no collection context (no navigation)
- **Prompt user to select collection**: Extra friction for direct links, bad UX for SEO traffic
- **Use first collection automatically**: Arbitrary choice, inconsistent behavior

---

### 4. Collection Context When Item Belongs to Multiple Collections

**Question**: If an item belongs to multiple collections, how is collection context handled in the URL?

**Decision**: **Explicit collection parameter required for Workbook view**

**Rationale**:
- User intent determines collection context (which collection they're browsing)
- Multiple collections → multiple valid Workbook contexts
- Query param makes intent explicit: `?collection=music-work` vs `?collection=live-performances`
- Navigation (previous/next) determined by selected collection's item order
- No ambiguity: URL clearly states "viewing item 42 within music-work collection"

**Example**:
```javascript
// Item 42 belongs to 3 collections:
// - "music-work" (slug: music-work)
// - "live-performances" (slug: live-performances)
// - "2024-archive" (slug: 2024-archive)

// Workbook view in "music-work" collection
/items/42?collection=music-work
// Previous/next items determined by music-work collection order

// Workbook view in "live-performances" collection
/items/42?collection=live-performances
// Previous/next items determined by live-performances collection order

// Standard detail view (no collection context)
/items/42
// Shows all 3 collections as links
```

**Navigation Logic**:
```javascript
// useCollectionContext.js
export function useCollectionContext() {
  const route = useRoute();
  const collectionSlug = computed(() => route.query.collection);

  const collectionItems = computed(() => {
    if (!collectionSlug.value) return [];

    // Get items from specified collection (from spec 010 data)
    const collection = getCollection(collectionSlug.value);
    return collection.items.filter(item => item.type !== 'pin'); // Media only
  });

  const currentIndex = computed(() => {
    return collectionItems.value.findIndex(item => item.id === route.params.id);
  });

  const previousItem = computed(() => {
    if (currentIndex.value <= 0) return null;
    return collectionItems.value[currentIndex.value - 1];
  });

  const nextItem = computed(() => {
    if (currentIndex.value >= collectionItems.value.length - 1) return null;
    return collectionItems.value[currentIndex.value + 1];
  });

  return { collectionSlug, collectionItems, previousItem, nextItem };
}
```

**Alternatives Considered**:
- **Automatic collection detection**: Ambiguous, inconsistent results
- **Collection hierarchy in URL**: Overly complex (`/collections/music-work/items/42`)
- **Cookie remembers last collection**: Not shareable, breaks direct links

---

### 5. Keyboard Navigation Implementation

**Question**: Should we use a keyboard navigation library or custom implementation?

**Decision**: **Custom implementation using Vue composable (`useKeyboardNav`)**

**Rationale**:
- Simple requirements: Arrow left/right (navigate), ESC (exit full-screen), Space (play/pause)
- No need for complex library (Mousetrap, Hotkeys, etc.) with 10KB+ overhead
- Vue composable pattern clean and testable
- Full control over behavior (prevent defaults, context-aware handlers)
- <50 lines of code for full implementation

**Implementation**:
```javascript
// composables/useKeyboardNav.js
import { onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';

export function useKeyboardNav(options = {}) {
  const router = useRouter();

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

**Usage**:
```vue
<!-- WorkbookViewer.vue -->
<script setup>
import { useKeyboardNav } from '../composables/useKeyboardNav';
import { useCollectionContext } from '../composables/useCollectionContext';
import { useRouter } from 'vue-router';

const router = useRouter();
const { previousItem, nextItem, collectionSlug } = useCollectionContext();

useKeyboardNav({
  onNext: () => {
    if (nextItem.value) {
      router.push(`/items/${nextItem.value.id}?collection=${collectionSlug.value}`);
    }
  },
  onPrevious: () => {
    if (previousItem.value) {
      router.push(`/items/${previousItem.value.id}?collection=${collectionSlug.value}`);
    }
  },
  onEscape: () => {
    router.push(`/collections/${collectionSlug.value}`);
  },
  onPlayPause: () => {
    // Toggle play/pause for videos/audio
    const mediaElement = document.querySelector('video, audio');
    if (mediaElement) {
      mediaElement.paused ? mediaElement.play() : mediaElement.pause();
    }
  }
});
</script>
```

**Keyboard Shortcuts**:
- **Arrow Right (→)**: Next item in collection
- **Arrow Left (←)**: Previous item in collection
- **Escape (ESC)**: Exit Workbook, return to collection overview
- **Space**: Play/pause video or audio
- **Tab**: Cycle through controls (minimal UI chrome)

**Accessibility**:
- Focus indicators for keyboard users
- Skip to content link
- Screen reader announcements for navigation ("Now viewing: Item 2 of 12")

**Alternatives Considered**:
- **Mousetrap.js** (10KB): Overkill for 4 keyboard shortcuts
- **Hotkeys.js** (5KB): Simpler but still unnecessary dependency
- **Vue use/KeyboardShortcuts** (from VueUse): Adds VueUse dependency (50KB+), excessive for this use case

---

### 6. Autoplay Behavior

**Question**: How should autoplay work for videos and audio? What about user interaction requirements (browsers block autoplay)?

**Decision**: **Autoplay videos muted, audio on user interaction, configurable per item**

**Rationale**:
- Browser autoplay policies: Muted videos can autoplay, audio requires user interaction
- Workbook is full-screen viewer → autoplay makes sense (like a slideshow)
- Muted video autoplay: Allowed by Chrome/Firefox/Safari without interaction
- Audio autoplay: Requires user click (browser restriction)
- User can unmute/control via on-screen controls or Space key

**Autoplay Rules**:
| Item Type | Autoplay Behavior | User Interaction Required |
|-----------|-------------------|--------------------------|
| Video | Autoplay muted | No (browser allows muted autoplay) |
| Audio/Sound Clip | No autoplay (show play button) | Yes (browser blocks audio autoplay) |
| Image | Show immediately | No |
| Interactive | Load iframe (no autoplay) | No |
| Post/Note | Show immediately | No |

**Implementation**:
```vue
<!-- WorkbookViewer.vue -->
<template>
  <div class="workbook-viewer">
    <component
      :is="currentMediaComponent"
      :item="currentItem"
      :autoplay="shouldAutoplay"
      @ended="navigateNext"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue';

const currentItem = computed(() => { /* item data */ });

const shouldAutoplay = computed(() => {
  // Autoplay videos (muted), not audio
  return currentItem.value.type === 'video';
});

const currentMediaComponent = computed(() => {
  switch (currentItem.value.type) {
    case 'video': return VideoEmbed; // Vimeo with autoplay=1&muted=1
    case 'image': return ImageViewer;
    case 'sound': return AudioPlayer; // No autoplay, show play button
    case 'interactive': return InteractiveEmbed;
    case 'post':
    case 'note': return MarkdownRenderer;
  }
});

function navigateNext() {
  // Auto-advance to next item when video ends (optional)
  if (nextItem.value) {
    router.push(`/items/${nextItem.value.id}?collection=${collectionSlug.value}`);
  }
}
</script>
```

**Vimeo Embed with Autoplay**:
```html
<iframe
  src="https://player.vimeo.com/video/{vimeo_id}?autoplay=1&muted=1&loop=0"
  allow="autoplay; fullscreen"
></iframe>
```

**Audio Player (No Autoplay)**:
```vue
<AudioPlayer :item="item" :autoplay="false" />
<!-- Shows play button, user must click -->
```

**User Preference** (future enhancement):
Store autoplay preference in localStorage:
```javascript
const autoplayEnabled = ref(localStorage.getItem('workbook-autoplay') !== 'false');

function toggleAutoplay() {
  autoplayEnabled.value = !autoplayEnabled.value;
  localStorage.setItem('workbook-autoplay', autoplayEnabled.value);
}
```

**Alternatives Considered**:
- **Always autoplay everything**: Blocked by browsers for audio, bad UX
- **Never autoplay**: Defeats purpose of full-screen viewer/slideshow experience
- **Prompt user on first visit**: Friction, most users expect autoplay in a viewer context

---

## Summary

**URL Structure**:
- Canonical item URLs: `/items/[id]`
- Collection context: `?collection=[slug]` query parameter
- View mode: `?view=workbook|explorer` query parameter
- Direct links default to standard detail page (spec 010)

**View Switching**:
- Client-side toggle using query params
- No page reload (Vue reactivity)
- Browser history preserved (back button works)

**Collection Context**:
- Explicit in URL via query param
- Required for Workbook navigation (previous/next)
- Multiple collections → multiple valid contexts

**Keyboard Navigation**:
- Custom Vue composable (no library)
- Arrow keys (←/→), Escape, Space
- <50 lines of code

**Autoplay**:
- Videos: Autoplay muted (browser allows)
- Audio: No autoplay (requires user interaction)
- Optional auto-advance to next item when video ends

**Estimated Implementation Time**:
- URL routing and query params: 4 hours
- WorkbookViewer component: 8 hours
- Keyboard navigation composable: 3 hours
- View switcher UI: 3 hours
- Autoplay logic: 2 hours
- E2E tests: 6 hours
- **Total**: ~26 hours (3-4 days)
