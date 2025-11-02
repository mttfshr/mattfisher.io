---
title: Admin Dashboard
description: Content management and administrative tools
---

<script setup>
import { useDevMode } from '../.vitepress/composables/useDevMode.js'

const { isDev } = useDevMode()
</script>

<div v-if="!isDev" class="warning">
  <p>⚠️ Admin tools are only available in development mode.</p>
  <p>Run <code>npm run dev</code> to access these features.</p>
</div>

<div v-if="isDev">

## Content Management

Create, import, and sync content across your creative portfolio.

<div class="tool-grid">
  <a href="/admin/quick-pins" class="tool-card">
    <div class="tool-icon">⚡</div>
    <h3>Quick Pin Creator</h3>
    <p>Instantly create pins from ISBNs, IMDb IDs, URLs, and more with automatic metadata fetching.</p>
  </a>

  <a href="/admin/add-books" class="tool-card">
    <div class="tool-icon">📚</div>
    <h3>Add Books</h3>
    <p>Add books to your collection with ISBN lookup and cover art from Open Library.</p>
  </a>

  <a href="/admin/sync" class="tool-card">
    <div class="tool-icon">🔄</div>
    <h3>Social Bookmark Sync</h3>
    <p>Import bookmarks from YouTube, Spotify, Vimeo, and Pinterest automatically.</p>
  </a>
</div>

## Taxonomy & Organization

Manage tags, collections, and content organization.

<div class="tool-grid">
  <a href="/admin/tag-manager" class="tool-card">
    <div class="tool-icon">🏷️</div>
    <h3>Tag Manager</h3>
    <p>Rename, merge, and manage tags across all items. View untagged items.</p>
  </a>

  <a href="/admin/collections" class="tool-card">
    <div class="tool-icon">📁</div>
    <h3>Collections</h3>
    <p>Create and manage tag-based collections with custom names and visibility.</p>
  </a>
</div>

## Development Tools

Testing, debugging, and database utilities.

<div class="tool-grid">
  <a href="/admin/debug" class="tool-card">
    <div class="tool-icon">🐛</div>
    <h3>Debug Console</h3>
    <p>Test API endpoints, inspect data structures, and debug application behavior.</p>
  </a>

  <a href="/admin/database" class="tool-card">
    <div class="tool-icon">💾</div>
    <h3>Database</h3>
    <p>Direct database queries and schema inspection.</p>
  </a>

  <a href="/admin/test-tag-editor" class="tool-card">
    <div class="tool-icon">🧪</div>
    <h3>Tag Editor Test</h3>
    <p>Test tag editing component with live updates.</p>
  </a>

  <a href="/admin/test-query-builder" class="tool-card">
    <div class="tool-icon">🔍</div>
    <h3>Query Builder Test</h3>
    <p>Test tag query builder with AND/OR/NOT logic.</p>
  </a>
</div>

## Quick Actions

<div class="quick-actions">
  <a href="/collections/" class="action-btn">View Collections</a>
  <a href="/items/" class="action-btn">View Items</a>
  <a href="/notes/" class="action-btn">View Notes</a>
  <a href="/log/" class="action-btn">View Log</a>
</div>

</div>

<style scoped>
.warning {
  background: #fef3c7;
  border-left: 4px solid #f59e0b;
  padding: 16px;
  margin: 24px 0;
  border-radius: 4px;
}

.warning p {
  margin: 8px 0;
}

.warning code {
  background: #fbbf24;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: monospace;
}

.tool-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.25rem;
  margin: 2rem 0 3rem;
}

/* Denser grids on larger screens */
@media (min-width: 1920px) {
  .tool-grid {
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  }
}

@media (min-width: 2560px) {
  .tool-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
}

.tool-card {
  display: block;
  padding: 1.5rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  text-decoration: none;
  transition: all 0.2s ease;
}

.tool-card:hover {
  background: var(--vp-c-bg);
  border-color: var(--vp-c-brand);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.tool-icon {
  font-size: 2.5rem;
  margin-bottom: 0.75rem;
}

.tool-card h3 {
  margin: 0 0 0.5rem 0;
  color: var(--vp-c-text-1);
  font-size: 1.1rem;
  font-weight: 600;
}

.tool-card p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  line-height: 1.5;
}

.quick-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  margin: 2rem 0;
}

.action-btn {
  padding: 0.75rem 1.5rem;
  background: var(--vp-c-brand);
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background: var(--vp-c-brand-dark);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

/* Responsive */
@media (max-width: 768px) {
  .tool-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .tool-card {
    padding: 1.25rem;
  }

  .tool-icon {
    font-size: 2rem;
  }

  .quick-actions {
    flex-direction: column;
  }

  .action-btn {
    text-align: center;
  }
}
</style>
