---
title: TagInput Test
---

# TagInput Test

Testing TagInput component.

<script setup>
console.log('[TagInput Test] Page loading...');

import { ref } from 'vue';
console.log('[TagInput Test] Vue imported');

import TagInput from '../.vitepress/components/collections/TagInput.vue';
console.log('[TagInput Test] TagInput imported');

const tag = ref('');
console.log('[TagInput Test] Setup complete');
</script>

<div class="test">
<h2>TagInput Test</h2>
<TagInput v-model="tag" placeholder="Enter a tag" />
<p>Current value: {{ tag }}</p>
</div>

<style scoped>
.test {
  padding: 2rem;
}
</style>
