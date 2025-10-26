# Contract: Navigation Components

**Feature**: 013-collection-based-navigation | **Components**: CollectionsOverview, CollectionCard, Breadcrumbs, CrossCollectionNav

## CollectionsOverview.vue

**Purpose**: Grid display of all collections

**Props**: None (loads from VitePress data)

**Template**:
```vue
<template>
  <div class="collections-overview">
    <h1>Collections</h1>

    <div class="collections-grid">
      <CollectionCard
        v-for="collection in collections"
        :key="collection.id"
        :collection="collection"
      />
    </div>
  </div>
</template>
```

**Computed**:
```javascript
const collections = computed(() => {
  const data = useData();
  return data.site.value.themeConfig.collections || [];
});
```

**Styling**:
```css
.collections-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 2rem;
  margin-top: 2rem;
}
```

---

## CollectionCard.vue

**Purpose**: Individual collection card with thumbnail

**Props**:
```typescript
{
  collection: {
    id: number;
    name: string;
    slug: string;
    thumbnail: string;
    itemCount: number;
    mediaCount: number;
  }
}
```

**Template**:
```vue
<template>
  <a :href="`/collections/${collection.slug}`" class="collection-card">
    <div class="thumbnail">
      <img :src="collection.thumbnail" :alt="collection.name" />
    </div>

    <div class="content">
      <h3>{{ collection.name }}</h3>
      <p class="item-count">
        {{ collection.mediaCount }} {{ collection.mediaCount === 1 ? 'item' : 'items' }}
      </p>
    </div>
  </a>
</template>
```

**Styling**:
```css
.collection-card {
  display: block;
  text-decoration: none;
  border-radius: 8px;
  overflow: hidden;
  transition: transform 0.2s;
}

.collection-card:hover {
  transform: translateY(-4px);
}

.thumbnail {
  aspect-ratio: 16 / 9;
  overflow: hidden;
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.content {
  padding: 1rem;
}

.item-count {
  color: var(--vp-c-text-2);
  font-size: 0.875rem;
}
```

---

## Breadcrumbs.vue

**Purpose**: Navigation breadcrumbs

**Props**: None (derives from current route)

**Template**:
```vue
<template>
  <nav class="breadcrumbs" aria-label="Breadcrumb">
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
    const slug = route.params.slug;
    const collections = site.value.themeConfig.collections || [];
    const collection = collections.find(c => c.slug === slug);

    return [
      { label: 'Collections', href: '/collections' },
      { label: collection?.name || slug, href: `/collections/${slug}` }
    ];
  }

  if (path.startsWith('/items/') && route.query.collection) {
    // Item in collection context
    const itemId = route.params.id;
    const collectionSlug = route.query.collection;
    const collections = site.value.themeConfig.collections || [];
    const collection = collections.find(c => c.slug === collectionSlug);

    // Item title would come from page frontmatter
    const itemTitle = route.meta?.title || `Item ${itemId}`;

    return [
      { label: 'Collections', href: '/collections' },
      { label: collection?.name || collectionSlug, href: `/collections/${collectionSlug}` },
      { label: itemTitle, href: `/items/${itemId}?collection=${collectionSlug}` }
    ];
  }

  return [];
});
</script>

<style scoped>
.breadcrumbs ol {
  display: flex;
  list-style: none;
  padding: 0;
  margin: 0 0 2rem 0;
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

## CrossCollectionNav.vue

**Purpose**: Show other collections an item belongs to

**Props**:
```typescript
{
  itemId: number;
}
```

**Template**:
```vue
<template>
  <div v-if="otherCollections.length > 0" class="cross-collection-nav">
    <h4>Also in:</h4>
    <ul>
      <li v-for="collection in otherCollections" :key="collection.id">
        <a :href="`/items/${itemId}?collection=${collection.slug}`">
          {{ collection.name }}
        </a>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useData } from 'vitepress';

const props = defineProps({
  itemId: Number
});

const route = useRoute();
const { site, frontmatter } = useData();

const currentCollectionSlug = computed(() => route.query.collection);

const otherCollections = computed(() => {
  // Get all collections this item belongs to
  const itemCollections = frontmatter.value.collections || [];

  // Filter out current collection
  return itemCollections.filter(c => c.slug !== currentCollectionSlug.value);
});
</script>

<style scoped>
.cross-collection-nav {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid var(--vp-c-divider);
}

.cross-collection-nav h4 {
  margin: 0 0 0.5rem 0;
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.cross-collection-nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.cross-collection-nav li {
  display: inline;
}

.cross-collection-nav a {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
  text-decoration: none;
  font-size: 0.875rem;
  transition: background 0.2s;
}

.cross-collection-nav a:hover {
  background: var(--vp-c-bg-mute);
}
</style>
```

---

## Performance Targets

- **Collections overview**: <500ms load (50 collections)
- **Collection card render**: <16ms (60fps)
- **Breadcrumb computation**: <5ms
- **Cross-collection nav**: <10ms (10 collections)

---

## Accessibility

- **Breadcrumbs**: `<nav>` with `aria-label="Breadcrumb"`
- **Current page**: `aria-current="page"`
- **Collection cards**: Semantic `<a>` links (keyboard navigable)
- **Focus indicators**: Visible on all interactive elements

---

## Testing

### Unit Tests

```javascript
describe('CollectionCard', () => {
  it('renders collection name and item count', () => {
    const collection = {
      id: 1,
      name: 'Music Work',
      slug: 'music-work',
      thumbnail: '/thumb.jpg',
      mediaCount: 42
    };

    const wrapper = mount(CollectionCard, { props: { collection } });

    expect(wrapper.text()).toContain('Music Work');
    expect(wrapper.text()).toContain('42 items');
  });
});
```

### E2E Tests

```javascript
test('navigate from overview to collection', async ({ page }) => {
  await page.goto('/collections');

  await page.click('text=Music Work');

  await expect(page).toHaveURL('/collections/music-work');
});

test('breadcrumbs show correct path', async ({ page }) => {
  await page.goto('/collections/music-work');

  const breadcrumbs = page.locator('.breadcrumbs');
  await expect(breadcrumbs).toContainText('Collections');
  await expect(breadcrumbs).toContainText('Music Work');
});
```

---

## Summary

- **4 components**: CollectionsOverview, CollectionCard, Breadcrumbs, CrossCollectionNav
- **URL-driven**: Navigation state from route
- **Build-time data**: Pre-computed collection metadata
- **Responsive**: CSS Grid adapts to screen size
- **Accessible**: Semantic HTML, ARIA labels, keyboard navigation
- **Performant**: <500ms loads, 60fps interactions
