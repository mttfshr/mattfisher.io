---
layout: page
title: Admin Panel
description: Development Content Management System
---

<script setup>
import { computed } from 'vue'

const isDevMode = computed(() => import.meta.env.DEV || false)
</script>

<div v-if="isDevMode">
  <AdminPanel />
</div>

<div v-else class="production-notice">
  <h1>🚧 Development Tools</h1>
  <p>This page is only available during development.</p>
  <p>Admin tools are not included in the production build for security.</p>
  
  <style scoped>
  .production-notice {
    text-align: center;
    padding: var(--space-16);
    color: var(--text-secondary);
  }
  
  .production-notice h1 {
    font-size: var(--text-2xl);
    margin-bottom: var(--space-4);
  }
  </style>
</div>
