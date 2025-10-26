# Quickstart: Collection-Based Navigation

**Feature**: 013-collection-based-navigation | **Time to Working Demo**: 2-3 hours

## Prerequisites

- Spec 007 (Collection Visibility Model) implemented (collections table with name field)
- Spec 010 (Multi-Type Creative Work) implemented (items table)
- Spec 012 (Workbook View) implemented (provides collection URL pattern)
- VitePress 1.x running

## Step 1: Create Collections Overview Page (20 minutes)

**File**: `docs/collections/index.md`

```markdown
---
layout: page
title: Collections
---

<script setup>
import CollectionsOverview from '../.vitepress/theme/components/CollectionsOverview.vue';
</script>

<CollectionsOverview />
```

---

## Step 2: Create CollectionsOverview Component (30 minutes)

**File**: `docs/.vitepress/theme/components/CollectionsOverview.vue`

```vue
<template>
  <div class="collections-overview">
    <h1>Collections</h1>

    <div v-if="collections.length === 0" class="empty-state">
      <p>No collections yet.</p>
    </div>

    <div v-else class="collections-grid">
      <CollectionCard
        v-for="collection in collections"
        :key="collection.id"
        :collection="collection"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useData } from 'vitepress';
import CollectionCard from './CollectionCard.vue';

const { site } = useData();

const collections = computed(() => {
  return site.value.themeConfig?.collections || [];
});
</script>

<style scoped>
.collections-overview {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.collections-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 2rem;
  margin-top: 2rem;
}

@media (max-width: 768px) {
  .collections-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 1rem;
  }
}

.empty-state {
  text-align: center;
  padding: 4rem 0;
  color: var(--vp-c-text-2);
}
</style>
```

---

## Step 3: Create CollectionCard Component (30 minutes)

**File**: `docs/.vitepress/theme/components/CollectionCard.vue`

```vue
<template>
  <a :href="`/collections/${collection.slug}`" class="collection-card">
    <div class="thumbnail">
      <img :src="collection.thumbnail" :alt="collection.name" loading="lazy" />
    </div>

    <div class="content">
      <h3>{{ collection.name }}</h3>
      <p class="item-count">
        {{ collection.mediaCount }} {{ collection.mediaCount === 1 ? 'item' : 'items' }}
      </p>
    </div>
  </a>
</template>

<script setup>
defineProps({
  collection: {
    type: Object,
    required: true
  }
});
</script>

<style scoped>
.collection-card {
  display: block;
  text-decoration: none;
  color: inherit;
  border-radius: 8px;
  overflow: hidden;
  background: var(--vp-c-bg-soft);
  transition: transform 0.2s, box-shadow 0.2s;
}

.collection-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.thumbnail {
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: var(--vp-c-bg-alt);
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.collection-card:hover .thumbnail img {
  transform: scale(1.05);
}

.content {
  padding: 1rem;
}

.content h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.item-count {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 0.875rem;
}
</style>
```

---

## Step 4: Update VitePress Config with Data Loader (40 minutes)

**File**: `docs/.vitepress/config.js`

```javascript
import { defineConfig } from 'vitepress';
import Database from 'better-sqlite3';

const db = new Database('workspace.db');

export default defineConfig({
  // ... existing config

  themeConfig: {
    // ... existing theme config

    // Add collections to nav
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Collections', link: '/collections' }, // New!
      // ... other nav items
    ],

    // Pre-load collection data
    collections: loadCollections()
  }
});

function loadCollections() {
  const collections = db.prepare(`
    SELECT * FROM collections
    WHERE visibility = 'public'
    ORDER BY name ASC
  `).all();

  const items = db.prepare('SELECT * FROM items WHERE public = 1').all();

  return collections.map(collection => {
    const tagQuery = JSON.parse(collection.tag_query);

    // Filter items by tag query
    const collectionItems = items.filter(item => {
      const itemData = JSON.parse(item.data || '{}');
      const itemTags = itemData.tags || [];
      return evaluateTagQuery(itemTags, tagQuery);
    });

    // Get first item thumbnail
    const thumbnailItem = collectionItems.find(item => {
      const data = JSON.parse(item.data || '{}');
      return data.thumbnail || data.image_url;
    });

    const thumbnail = thumbnailItem
      ? (JSON.parse(thumbnailItem.data).thumbnail || JSON.parse(thumbnailItem.data).image_url)
      : '/default-collection-thumb.jpg';

    // Filter media only
    const mediaItems = collectionItems.filter(item => {
      return ['video', 'image', 'sound', 'interactive', 'post', 'note'].includes(item.type);
    });

    return {
      id: collection.id,
      name: collection.name,
      slug: collection.slug,
      thumbnail,
      itemCount: collectionItems.length,
      mediaCount: mediaItems.length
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

## Step 5: Create Breadcrumbs Component (20 minutes)

**File**: `docs/.vitepress/theme/components/Breadcrumbs.vue`

```vue
<template>
  <nav v-if="breadcrumbs.length > 1" class="breadcrumbs" aria-label="Breadcrumb">
    <ol>
      <li v-for="(crumb, index) in breadcrumbs" :key="index">
        <a v-if="index < breadcrumbs.length - 1" :href="crumb.href">
          {{ crumb.label }}
        </a>
        <span v-else aria-current="page">
          {{ crumb.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useData } from 'vitepress';

const route = useRoute();
const { site } = useData();

const breadcrumbs = computed(() => {
  const path = route.path;

  if (path === '/collections') {
    return [{ label: 'Collections', href: '/collections' }];
  }

  if (path.startsWith('/collections/')) {
    const slug = path.replace('/collections/', '').replace(/\/+$/, '');
    const collections = site.value.themeConfig?.collections || [];
    const collection = collections.find(c => c.slug === slug);

    return [
      { label: 'Collections', href: '/collections' },
      { label: collection?.name || slug, href: `/collections/${slug}` }
    ];
  }

  return [];
});
</script>

<style scoped>
.breadcrumbs {
  margin-bottom: 2rem;
}

.breadcrumbs ol {
  display: flex;
  list-style: none;
  padding: 0;
  margin: 0;
  font-size: 0.875rem;
}

.breadcrumbs li:not(:last-child)::after {
  content: '/';
  margin: 0 0.5rem;
  color: var(--vp-c-text-3);
}

.breadcrumbs a {
  color: var(--vp-c-brand);
  text-decoration: none;
}

.breadcrumbs a:hover {
  text-decoration: underline;
}

.breadcrumbs span {
  color: var(--vp-c-text-1);
}
</style>
```

---

## Step 6: Add Breadcrumbs to Collection Pages (10 minutes)

**File**: `docs/collections/[slug].md`

Update existing collection detail page (or create if new):

```markdown
---
layout: page
---

<script setup>
import Breadcrumbs from '../.vitepress/theme/components/Breadcrumbs.vue';
import CollectionDetail from '../.vitepress/theme/components/CollectionDetail.vue';
</script>

<Breadcrumbs />
<CollectionDetail />
```

---

## Step 7: Test Collections Navigation (20 minutes)

### 7a. Start Dev Server

```bash
npm run docs:dev
```

### 7b. Verify Collections Overview

1. Navigate to `http://localhost:5173/collections`
2. Should see grid of collection cards
3. Each card should show:
   - Thumbnail (first item image)
   - Collection name
   - Item count

### 7c. Test Collection Card Click

1. Click on a collection card
2. Should navigate to `/collections/[slug]`
3. Should see collection detail page

### 7d. Test Breadcrumbs

1. On collection detail page, verify breadcrumbs show:
   - "Collections" (linked) > "Collection Name" (current)
2. Click "Collections" breadcrumb
3. Should return to `/collections`

### 7e. Test Nav Menu

1. Click "Collections" in top nav menu
2. Should navigate to `/collections`
3. Verify navigation highlighting (active state)

---

## Working Demo Checklist

✅ **Collections overview page** created (`/collections`)
✅ **CollectionsOverview component** displays grid
✅ **CollectionCard component** shows thumbnail + title + count
✅ **VitePress config** loads collection data at build time
✅ **Breadcrumbs component** shows navigation path
✅ **Nav menu updated** with Collections link
✅ **Responsive grid** adapts to screen size
✅ **Hover effects** on collection cards

---

## Next Steps

1. **CollectionDetail component**: Landing page with view switcher (Workbook/Explorer)
2. **CrossCollectionNav component**: "Also in" badges on item pages
3. **Search functionality**: Filter collections by name or tag
4. **Sort options**: Alphabetical, newest, most items
5. **Empty state**: Better design when no collections exist
6. **Loading states**: Skeleton cards while data loads
7. **Error handling**: Collection not found page

---

## Troubleshooting

**Issue**: Collections not showing in overview

**Solution**: Verify VitePress config `loadCollections()` function runs at build time. Check `site.themeConfig.collections` is populated. Ensure collections have `visibility = 'public'` in database.

---

**Issue**: Thumbnails not loading

**Solution**: Check first item in collection has `thumbnail` or `image_url` in data JSON. Verify thumbnail URLs are accessible. Add default placeholder image at `/default-collection-thumb.jpg`.

---

**Issue**: Breadcrumbs not appearing

**Solution**: Verify route path matches patterns in Breadcrumbs component. Check `site.themeConfig.collections` contains collection data. Ensure Breadcrumbs component is imported on page.

---

**Issue**: Grid layout broken on mobile

**Solution**: Check CSS Grid `minmax()` values. Verify responsive breakpoints in media queries. Test on different screen sizes.

---

## Summary

**Time Investment**: 2-3 hours

**Key Files Created**:
- `collections/index.md` (overview page)
- `CollectionsOverview.vue` (grid component)
- `CollectionCard.vue` (card component)
- `Breadcrumbs.vue` (navigation breadcrumbs)
- Updated `config.js` (data loader, nav menu)

**No Database Changes**: Collection-Based Navigation is presentation-only

**Dependencies**: None (uses existing VitePress + Vue 3)

**Result**: Full collections browsing with grid overview, card navigation, breadcrumbs, and responsive design.
