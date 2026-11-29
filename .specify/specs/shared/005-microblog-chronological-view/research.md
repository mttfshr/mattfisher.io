# Phase 0: Technical Research - Microblog Chronological View

**Feature**: 005-microblog-chronological-view
**Phase**: 0 (Research & Feasibility)
**Date**: 2025-10-24
**Constitution Version**: 1.0.0

---

## Research Questions

1. **How do we query and paginate chronological posts in VitePress at build time?**
2. **What's the best strategy for generating individual post pages dynamically?**
3. **How do we implement visual type distinction (log vs. note) in Vue components?**
4. **How do we handle public/private filtering for Gallery vs. Studio?**

---

## Q1: VitePress Data Loading & Pagination

### Research Findings

**VitePress Data Loaders** (introduced in VitePress 1.0+):
- Use `data` files (`.data.js` or `.data.ts`) to load data at build time
- Data loaders run during static site generation, not at runtime
- Ideal for querying SQLite and passing data to Vue components

**Pattern for Chronological Feed**:

```javascript
// docs/.vitepress/microblog.data.js
import { getAllPosts } from './utils/content/posts.js';

export default {
  async load() {
    const posts = await getAllPosts({ limit: 50, offset: 0 });
    return {
      posts,
      pagination: {
        currentPage: 1,
        totalPages: Math.ceil(posts.total / 50),
        perPage: 50
      }
    };
  }
};
```

**In Component**:

```vue
<script setup>
import { data } from '../.vitepress/microblog.data.js';
</script>

<template>
  <div v-for="post in data.posts" :key="post.id">
    <PostCard :post="post" />
  </div>
</template>
```

**Pagination Strategy**:
- **Option 1**: Generate multiple static pages (`/microblog/`, `/microblog/page/2`, etc.) at build time
- **Option 2**: Client-side pagination (load all posts, paginate in browser)
- **Decision**: Use **Option 1** (static pages) for better performance and SEO

**Implementation**:
```javascript
// In VitePress config dynamicRoutes
export default {
  async buildEnd(siteConfig) {
    const totalPosts = await getPostCount();
    const pages = Math.ceil(totalPosts / 50);

    for (let i = 1; i <= pages; i++) {
      // Generate /microblog/page/{i} routes
    }
  }
};
```

---

## Q2: Dynamic Post Pages

### Research Findings

**VitePress Dynamic Routes**:
- Use `paths()` function in data loaders to generate dynamic routes
- Each post gets its own static page generated at build time

**Pattern for Post Pages**:

```javascript
// docs/.vitepress/posts.paths.js
import { getAllPosts } from './utils/content/posts.js';

export default {
  async paths() {
    const posts = await getAllPosts();
    return posts.map(post => ({
      params: { slug: post.slug },
      content: {
        title: post.title,
        type: post.type,
        content: post.content,
        published_at: post.published_at,
        data: post.data
      }
    }));
  }
};
```

**In Markdown Template**:

```markdown
---
layout: post
---

<script setup>
import { useData } from 'vitepress';
const { params, content } = useData();
</script>

<PostPage :post="content" :slug="params.slug" />
```

**Navigation**:
- Back to feed: `<router-link to="/microblog">← Back to feed</router-link>`
- Prev/Next: Query adjacent posts by `published_at` and generate links

---

## Q3: Visual Type Distinction (Log vs. Note)

### Research Findings

**UI Patterns for Content Type Distinction**:

**Option 1: Badge/Label**
```vue
<template>
  <div class="post-card">
    <span :class="['post-type-badge', post.type]">
      {{ post.type === 'log' ? '📝 Log' : '📄 Note' }}
    </span>
    <h3>{{ post.title }}</h3>
  </div>
</template>

<style scoped>
.post-type-badge.log {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-dark);
}
.post-type-badge.note {
  background: var(--vp-c-purple-soft);
  color: var(--vp-c-purple-dark);
}
</style>
```

**Option 2: Layout Distinction**
- Log entries: Compact card, show full content or short excerpt, no title emphasis
- Notes: Larger card, title prominent, excerpt + "Read more" link

**Option 3: Icon-Based**
```vue
<template>
  <div class="post-card">
    <i :class="post.type === 'log' ? 'pi pi-pencil' : 'pi pi-file-edit'"></i>
    <h3>{{ post.title }}</h3>
  </div>
</template>
```

**Decision**: Use **combination of Badge + Layout**:
- Badge for quick visual scan (log = blue, note = purple)
- Layout distinction for content density (log = compact, note = expanded)
- Icons optional enhancement

**PrimeVue Integration**:
```vue
<template>
  <Card class="post-card">
    <template #header>
      <Tag :value="post.type" :severity="post.type === 'log' ? 'info' : 'secondary'" />
    </template>
    <template #title>{{ post.title }}</template>
    <template #content>{{ post.excerpt }}</template>
  </Card>
</template>
```

---

## Q4: Public/Private Filtering (Gallery vs. Studio)

### Research Findings

**SQLite Visibility Queries**:

```javascript
// Gallery (public only)
export function getPublicPosts({ limit = 50, offset = 0 }) {
  return db.prepare(`
    SELECT * FROM posts
    WHERE JSON_EXTRACT(data, '$.visibility') = 'public'
    ORDER BY published_at DESC
    LIMIT ? OFFSET ?
  `).all(limit, offset);
}

// Studio (all posts)
export function getAllPosts({ limit = 50, offset = 0 }) {
  return db.prepare(`
    SELECT * FROM posts
    ORDER BY published_at DESC
    LIMIT ? OFFSET ?
  `).all(limit, offset);
}
```

**VitePress Config Separation**:

```javascript
// Gallery routes (public)
{
  text: 'Microblog',
  link: '/microblog/',
  loader: './microblog-public.data.js' // Uses getPublicPosts()
}

// Studio routes (private)
{
  text: 'Microblog',
  link: '/studio/microblog/',
  loader: './microblog-studio.data.js' // Uses getAllPosts()
}
```

**Data Column Schema**:
```json
{
  "visibility": "public", // or "private"
  "tags": ["tech", "journal"],
  "excerpt": "Custom excerpt text...",
  "featured": false
}
```

**Default Behavior**:
- New posts default to `visibility: "private"` until explicitly published
- Gallery build queries enforce `WHERE visibility = 'public'`
- Studio ignores visibility filter (shows all)

---

## Technology Decisions

### Selected Technologies

| Component | Technology | Rationale |
|-----------|------------|-----------|
| **Data Loading** | VitePress Data Loaders (`.data.js`) | Native VitePress feature, build-time queries, excellent performance |
| **Database Access** | better-sqlite3 (existing) | Already used for pins/collections, synchronous API simplifies build scripts |
| **Pagination** | Static page generation | Better SEO, faster load times than client-side pagination |
| **Type Distinction** | PrimeVue Tag + Custom Card Layouts | Consistent with existing UI, clear visual distinction |
| **Visibility Filtering** | SQLite JSON_EXTRACT queries | Leverages existing ADR-006 pattern, no schema changes |
| **Post Rendering** | VitePress Dynamic Routes (`paths()`) | Generates static HTML for each post, optimal performance |

### Rejected Alternatives

| Alternative | Reason for Rejection |
|-------------|---------------------|
| **Client-side pagination** | Requires loading all posts at once, poor performance for 500+ posts |
| **Separate markdown files per post** | Harder to query/filter, no centralized metadata, violates ADR-006 |
| **Runtime database queries** | VitePress is static generator, no server-side runtime available |
| **GraphQL for data loading** | Unnecessary complexity, better-sqlite3 sufficient for build-time queries |
| **Custom type field outside data JSON** | Violates ADR-006 (prefer JSON columns for flexibility), requires migration |

---

## Performance Considerations

### Build-Time Performance

**Expected Load**:
- 500 posts → 500 static HTML pages generated
- 10 pagination pages (50 posts/page)
- Total: ~510 pages

**Estimated Build Time**:
- SQLite query: ~50ms for 500 posts
- VitePress page generation: ~2-3s for 500 pages
- **Total**: <5s additional build time

**Optimization Strategies**:
- Use prepared statements for repeated queries
- Cache post count to avoid redundant `COUNT(*)` queries
- Generate only changed posts (check `updated_at` timestamp)

### Runtime Performance

**Page Load**:
- Feed page: Static HTML + minimal JavaScript (~50KB)
- Post page: Static HTML with markdown rendering
- **Target**: <1s load time for feed with 50 posts (SC-005)

**Lazy Loading**:
- Images: Use `loading="lazy"` for post thumbnails (if added later)
- Pagination: Load next page only on navigation (static pages)

---

## Open Questions & Risks

### Open Questions

1. **Excerpt Generation**: Should excerpts be auto-generated (first 200 chars) or manually specified in `data.excerpt`?
   - **Recommendation**: Manual `data.excerpt` field, fallback to auto-generated if missing
2. **Date Grouping**: Should feed group posts by day/week/month?
   - **Recommendation**: Defer to post-MVP, simple reverse-chronological for MVP
3. **Post IDs**: Should we use UUIDs, slugs, or auto-increment integers?
   - **Recommendation**: Use slug as primary key (unique constraint), auto-generate if not provided

### Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| **Build time exceeds 10s with 1000+ posts** | Medium | Medium | Implement incremental builds (only regenerate changed posts) |
| **Pagination breaks with query changes** | Low | High | Comprehensive tests for pagination logic, use stable `ORDER BY published_at, id` |
| **Visibility leaks private posts to Gallery** | Low | Critical | Data-layer enforcement (SQL WHERE clause), integration tests for Gallery queries |
| **Type distinction unclear to users** | Medium | Low | User testing, adjust badge colors/labels based on feedback |

---

## Next Steps (Phase 1)

1. **Create data-model.md**: Define `posts` table schema, visibility queries, index strategy
2. **Create contracts/feed-generation.md**: Document feed query API, pagination logic
3. **Create contracts/post-pages.md**: Document post page generation, navigation patterns
4. **Create contracts/type-distinction.md**: Document UI component contracts for PostCard, PostPage, PostTypeBadge
5. **Create quickstart.md**: Document how to create first post, test feed, verify visibility filtering

---

**Status**: Research complete, ready for Phase 1 (Design & Contracts) ✅
