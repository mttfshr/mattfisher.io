---
title: Tag Query Builder Test
---

# Tag Query Builder Test

This page tests the advanced TagQueryBuilder component with logging.

<script setup>
console.log('[Test Page] Starting...');

import { ref } from 'vue';
console.log('[Test Page] Vue imported');

import TagQueryBuilder from '../.vitepress/components/collections/TagQueryBuilder.vue';
console.log('[Test Page] TagQueryBuilder imported');

const testQuery = ref({ type: 'tag', value: 'music' });
console.log('[Test Page] Setup complete');
</script>

<div class="test-container">
<h2>Test TagQueryBuilder</h2>

<TagQueryBuilder v-model="testQuery" />

<div class="result">
<h3>Current Query</h3>
<pre>{{ JSON.stringify(testQuery, null, 2) }}</pre>
</div>
</div>

<style scoped>
.test-container {
  padding: 2rem;
  max-width: 800px;
  margin: 0 auto;
}

.result {
  margin-top: 2rem;
  padding: 1rem;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
}

.result pre {
  margin: 0.5rem 0 0 0;
  padding: 1rem;
  background: var(--vp-c-bg);
  border-radius: 4px;
  overflow-x: auto;
}
</style>
