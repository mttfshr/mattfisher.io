---
title: Tag Manager
---

<script setup>
import { isDevMode } from '../.vitepress/composables/useDevMode.js'
import TagManager from '../.vitepress/components/admin/TagManager.vue'

const devMode = isDevMode()
</script>

<div v-if="!devMode" class="warning">
  ⚠️ This page is only available in development mode.
</div>

<TagManager v-if="devMode" />

<style scoped>
.warning {
  padding: 20px;
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 8px;
  color: #856404;
  text-align: center;
  font-size: 16px;
}
</style>
