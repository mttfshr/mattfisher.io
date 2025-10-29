---
title: Simple Component Test
---

# Simple Component Test

Testing if basic Vue components work.

<script setup>
console.log('[Simple Test] Page loading...');

import { ref } from 'vue';
console.log('[Simple Test] Vue imported');

const message = ref('Hello World');
console.log('[Simple Test] Setup complete, message:', message.value);
</script>

<div class="test">
<h2>Simple Test</h2>
<p>{{ message }}</p>
</div>

<style scoped>
.test {
  padding: 2rem;
}
</style>
