---
title: Query Builder Debug
---

# Query Builder Debug

Testing each component in isolation.

<script setup>
console.log('[Debug] Starting...');
import { ref } from 'vue';
console.log('[Debug] Vue loaded');

// Step 2: Test CollectionView
try {
  console.log('[Debug] About to import CollectionView...');
  const CollectionView = await import('../.vitepress/components/collections/CollectionView.vue');
  console.log('[Debug] ✅ CollectionView imported successfully!', CollectionView);
} catch (error) {
  console.error('[Debug] ❌ CollectionView import failed:', error);
}

// Step 3: Test SimpleTagQueryBuilder
try {
  console.log('[Debug] About to import SimpleTagQueryBuilder...');
  const SimpleTagQueryBuilder = await import('../.vitepress/components/collections/SimpleTagQueryBuilder.vue');
  console.log('[Debug] ✅ SimpleTagQueryBuilder imported successfully!', SimpleTagQueryBuilder);
} catch (error) {
  console.error('[Debug] ❌ SimpleTagQueryBuilder import failed:', error);
}

// Step 4: Test TagInput
try {
  console.log('[Debug] About to import TagInput...');
  const TagInput = await import('../.vitepress/components/collections/TagInput.vue');
  console.log('[Debug] ✅ TagInput imported successfully!', TagInput);
} catch (error) {
  console.error('[Debug] ❌ TagInput import failed:', error);
}

// Step 5: Test QueryNode
try {
  console.log('[Debug] About to import QueryNode...');
  const QueryNode = await import('../.vitepress/components/collections/QueryNode.vue');
  console.log('[Debug] ✅ QueryNode imported successfully!', QueryNode);
} catch (error) {
  console.error('[Debug] ❌ QueryNode import failed:', error);
}

// Step 6: Test TagQueryBuilder
try {
  console.log('[Debug] About to import TagQueryBuilder...');
  const TagQueryBuilder = await import('../.vitepress/components/collections/TagQueryBuilder.vue');
  console.log('[Debug] ✅ TagQueryBuilder imported successfully!', TagQueryBuilder);
} catch (error) {
  console.error('[Debug] ❌ TagQueryBuilder import failed:', error);
}

console.log('[Debug] All import tests complete. Check results above.');
</script>

<div class="debug">
<h2>Component Import Test</h2>
<p>This page tests importing each collection component.</p>
<p><strong>Check the browser console for results.</strong></p>

<div class="instructions">
<h3>What to look for:</h3>
<ul>
<li>✅ = Component imported successfully</li>
<li>❌ = Component import failed (check error message)</li>
</ul>
</div>
</div>

<style scoped>
.debug {
  padding: 2rem;
  max-width: 900px;
  margin: 0 auto;
}

.instructions {
  padding: 1.5rem;
  margin: 2rem 0;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
  border-left: 4px solid var(--vp-c-brand);
}

.instructions h3 {
  margin-top: 0;
}
</style>
