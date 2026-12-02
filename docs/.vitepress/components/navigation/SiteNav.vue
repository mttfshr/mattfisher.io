<!--
  SiteNav - public top bar: Videos, f_ notebook, and an optional Bluesky link.
  Author tools live in AppMenu (dev only).
-->
<template>
  <header class="site-nav">
    <a href="/" class="site-name">Matt Fisher</a>
    <nav class="site-links">
      <a href="/videos/" :class="{ active: isActive('/videos') }">Videos</a>
      <a href="/f/" :class="{ active: isActive('/f') }">f_</a>
      <a v-if="bluesky" :href="bluesky" rel="me noopener" target="_blank">Bluesky</a>
    </nav>
  </header>
</template>

<script setup>
import { useRoute, useData } from 'vitepress'

const route = useRoute()
const { theme } = useData()
const bluesky = theme.value.bluesky || ''

const isActive = (prefix) => route.path === prefix || route.path.startsWith(prefix + '/')
</script>

<style scoped>
.site-nav {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 32px 0;
  font-family: var(--font-display, inherit);
}
.site-name {
  font-weight: 600;
  letter-spacing: -0.01em;
  color: inherit;
  text-decoration: none;
}
.site-links { display: flex; gap: 1.5rem; }
.site-links a {
  color: inherit;
  opacity: 0.6;
  text-decoration: none;
  font-size: 0.95rem;
}
.site-links a:hover, .site-links a.active { opacity: 1; }
@media (max-width: 768px) { .site-nav { padding: 1rem 24px 0; } }
</style>
