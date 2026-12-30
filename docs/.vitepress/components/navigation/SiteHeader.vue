<template>
  <header class="site-header">
    <nav aria-label="Breadcrumb">
      <ol>
        <li v-for="(crumb, i) in crumbs" :key="i">
          <a v-if="crumb.href" :href="crumb.href">{{ crumb.label }}</a>
          <span v-else aria-current="page">{{ crumb.label }}</span>
        </li>
      </ol>
    </nav>
  </header>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useData } from 'vitepress';

const route = useRoute();
const { page, site } = useData();

// Path segments whose label or target isn't just the folder name.
// The f/ folders have no index pages: they are sections of the home page.
const sections = {
  f: { label: 'f_ notebook', href: '/' },
  'f/guides': { label: 'Guides', href: '/#guides' },
  'f/cells': { label: 'Mirrors', href: '/f/mirrors.html' },
  'f/ideas': { label: 'Ideas', href: '/#status-and-notes' },
  'f/reference': { label: 'Reference', href: '/#status-and-notes' },
  tags: { label: 'Tags' }
};

const titleCase = (slug) => {
  const words = decodeURIComponent(slug).replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const crumbs = computed(() => {
  const parts = route.path.replace(/(index)?(\.html)?$/, '').split('/').filter(Boolean);
  const trail = [{ label: site.value.title, href: '/' }];

  parts.forEach((part, i) => {
    const key = parts.slice(0, i + 1).join('/');
    const last = i === parts.length - 1;
    const section = sections[key];
    trail.push({
      // "Collection" is the placeholder title shared by every collection page
      label: section?.label
        ?? ((last && page.value.title !== 'Collection' && page.value.title) || titleCase(part)),
      href: section ? section.href : `/${key}/`
    });
  });

  delete trail[trail.length - 1].href;
  return trail;
});
</script>

<style scoped>
.site-header {
  margin: 0 32px;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--vibrant-line);
  font-size: 1rem;
}

ol {
  display: flex;
  flex-wrap: wrap;
  list-style: none;
}

li + li::before {
  content: '/';
  margin: 0 0.5rem;
  color: var(--vibrant-text-secondary);
}

a {
  color: var(--vibrant-text-secondary);
  text-decoration: none;
}

a:hover {
  color: var(--vibrant-text-primary);
  text-decoration: underline;
}

@media (max-width: 768px) {
  .site-header { margin: 0 24px; }
}

@media (min-width: 1920px) {
  .site-header { margin: 0 48px; }
}

@media (min-width: 2560px) {
  .site-header { margin: 0 64px; }
}
</style>
