# Contract: Entry Pages

**Feature**: 005-log-chronological-view
**Phase**: 1 (Design & Contracts)
**Date**: 2025-10-24

---

## Overview

This contract defines how individual log entry pages are generated, including dynamic routing, entry rendering, navigation, and metadata display. Each entry gets a dedicated static page at `/log/{slug}`.

---

## Dynamic Route Generation

### VitePress Paths Loader

**File**: `docs/.vitepress/log.paths.js`

```javascript
import { getPublicLogEntries } from './utils/content/log.js';

export default {
  async paths() {
    // Generate pages for public entries only (Show mode)
    const publicEntries = await getPublicLogEntries({ limit: 10000, offset: 0 });

    return publicEntries.map(entry => ({
      params: {
        slug: entry.slug
      },
      content: {
        id: entry.id,
        content: entry.content,
        published_at: entry.published_at,
        updated_at: entry.updated_at,
        slug: entry.slug,
        data: JSON.parse(entry.data)
      }
    }));
  }
};
```

**Note**: Create mode (dev) uses the same loader but loads all entries (public + private) when `NODE_ENV === 'development'`.

### Markdown Template

**File**: `docs/log/[slug].md`

```markdown
---
layout: entry
---

<script setup>
import { useData } from 'vitepress';
import LogEntryPage from '../.vitepress/theme/components/LogEntryPage.vue';

const { params, frontmatter } = useData();
</script>

<LogEntryPage :slug="params.slug" />
```

---

## Entry Page Component

### LogEntryPage.vue

**File**: `docs/.vitepress/theme/components/LogEntryPage.vue`

```vue
<script setup>
import { useData } from 'vitepress';
import { formatDate } from '../utils/date.js';
import { marked } from 'marked';

const { page } = useData();
const entry = page.content;

const displayDate = formatDate(entry.published_at);
const updatedDate = entry.updated_at ? formatDate(entry.updated_at) : null;

// Configure marked for markdown rendering
marked.setOptions({
  gfm: true,
  breaks: true,
  headerIds: true,
  smartLists: true,
  smartypants: true
});

// Custom renderer for external links
const renderer = new marked.Renderer();
renderer.link = (href, title, text) => {
  const isExternal = href.startsWith('http');
  const target = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
  const titleAttr = title ? ` title="${title}"` : '';
  return `<a href="${href}"${target}${titleAttr}>${text}</a>`;
};

marked.use({ renderer });

function renderMarkdown(content) {
  let html = marked(content);
  // Add lazy loading to images
  html = html.replace(/<img /g, '<img loading="lazy" ');
  return html;
}
</script>

<template>
  <article class="log-entry-page">
    <header class="entry-header">
      <div class="entry-meta">
        <time :datetime="entry.published_at">
          {{ displayDate }}
        </time>
        <span v-if="updatedDate" class="updated-date">
          (Updated: {{ updatedDate }})
        </span>
      </div>

      <div v-if="entry.data.tags && entry.data.tags.length" class="entry-tags">
        <span
          v-for="tag in entry.data.tags"
          :key="tag"
          class="tag"
        >
          {{ tag }}
        </span>
      </div>
    </header>

    <div class="entry-content" v-html="renderMarkdown(entry.content)" />

    <footer class="entry-footer">
      <nav class="entry-navigation">
        <a href="/log/" class="back-link">
          ← Back to Log
        </a>
      </nav>
    </footer>
  </article>
</template>

<style scoped>
.log-entry-page {
  max-width: 700px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.entry-header {
  margin-bottom: 3rem;
}

.entry-meta {
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  margin-bottom: 1rem;
}

.updated-date {
  margin-left: 0.5rem;
  font-style: italic;
}

.entry-tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.tag {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.85rem;
}

.entry-content {
  font-size: 1.1rem;
  line-height: 1.7;
  margin-bottom: 3rem;
}

.entry-content :deep(h2) {
  margin-top: 2rem;
  margin-bottom: 1rem;
}

.entry-content :deep(p) {
  margin-bottom: 1.5rem;
}

.entry-content :deep(code) {
  background: var(--vp-c-bg-soft);
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  font-size: 0.9em;
}

.entry-content :deep(pre) {
  background: var(--vp-c-bg-soft);
  padding: 1rem;
  border-radius: 6px;
  overflow-x: auto;
}

.entry-content :deep(pre code) {
  background: none;
  padding: 0;
}

.entry-footer {
  border-top: 1px solid var(--vp-c-divider);
  padding-top: 2rem;
}

.entry-navigation {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.back-link {
  color: var(--vp-c-brand);
  text-decoration: none;
  font-weight: 500;
}

.back-link:hover {
  text-decoration: underline;
}
</style>
```

---

## Testing Checklist

- [ ] Entry page displays full content with correct formatting
- [ ] Published date displays correctly
- [ ] Updated date displays only if entry was modified
- [ ] Tags display if present in `data.tags`
- [ ] Back to log link navigates to `/log/`
- [ ] Private entries return 404 in Show mode (production)
- [ ] Private entries accessible in Create mode (dev)
- [ ] OpenGraph metadata correct for social sharing
- [ ] Markdown rendering includes syntax highlighting
- [ ] External links open in new tab
- [ ] Images lazy load
- [ ] Page loads in <100ms
- [ ] Code blocks render with syntax highlighting
- [ ] Inline code has background styling

---

**Status**: Contract complete, ready for implementation ✅
