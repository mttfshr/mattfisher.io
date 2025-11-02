<template>
  <div class="custom-layout">
    <!-- Single full-width content area -->
    <main class="content-area">
      <Content />
    </main>

    <!-- Global FAB Navigation Stack -->
    <FABStack>
      <!-- Section Navigator (always visible) -->
      <SectionNavigatorFAB />

      <!-- Collection Switcher (only on collection pages) -->
      <CollectionSwitcherFAB
        v-if="isCollectionPage"
        :current-collection-slug="currentCollectionSlug"
      />

      <!-- View Mode Switcher (only on collection pages) -->
      <ViewSwitcherFAB
        v-if="isCollectionPage"
        v-model="viewMode"
      />

      <!-- Metadata FAB (only in workbook view) -->
      <MetadataFAB
        v-if="isWorkbookView"
        v-model="metadataVisible"
      />
    </FABStack>
  </div>
</template>

<script setup>
import { computed, provide, ref } from 'vue';
import { useRoute, useData, Content } from 'vitepress';
import FABStack from '../components/navigation/FABStack.vue';
import SectionNavigatorFAB from '../components/navigation/SectionNavigatorFAB.vue';
import CollectionSwitcherFAB from '../components/navigation/CollectionSwitcherFAB.vue';
import ViewSwitcherFAB from '../components/navigation/ViewSwitcherFAB.vue';
import MetadataFAB from '../components/navigation/MetadataFAB.vue';

const route = useRoute();
const { page } = useData();

// View mode state (shared across collection views)
const viewMode = ref('grid');

// Metadata visibility (shared with workbook)
const metadataVisible = ref(false);

// Determine current context based on route
const isCollectionPage = computed(() => {
  return route.path.startsWith('/collections/') && route.path !== '/collections/';
});

const currentCollectionSlug = computed(() => {
  if (!isCollectionPage.value) return null;

  // Extract slug from path: /collections/music-all -> music-all
  const match = route.path.match(/\/collections\/([^/]+)/);
  return match ? match[1].replace(/\.html$/, '') : null;
});

const isWorkbookView = computed(() => {
  return isCollectionPage.value && viewMode.value === 'workbook';
});

// Provide view state to child components
// This allows CollectionView and WorkbookViewer to sync with the global FABStack
provide('globalViewMode', viewMode);
provide('globalMetadataVisible', metadataVisible);
</script>

<style>
/* Reset all default styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* Custom layout - single content area */
.custom-layout {
  width: 100vw;
  min-height: 100vh;
  overflow-x: hidden;
}

/* Content area - full viewport width */
.content-area {
  width: 100vw;
  min-height: 100vh;
  padding-right: 120px; /* Reserve space for FABStack */
  padding-left: 32px;
  padding-top: 2rem;
  padding-bottom: 4rem;
  box-sizing: border-box;
}

/* Hide VitePress default page titles */
.content-area > :deep(h1:first-child),
.content-area > :deep(div > h1:first-child) {
  display: none;
}

/* Mobile: reduce reserved space */
@media (max-width: 768px) {
  .content-area {
    padding-right: 80px;
    padding-left: 24px;
  }
}

/* Large screens: more padding for FAB space */
@media (min-width: 1920px) {
  .content-area {
    padding-right: 140px;
    padding-left: 48px;
  }
}

@media (min-width: 2560px) {
  .content-area {
    padding-right: 160px;
    padding-left: 64px;
  }
}
</style>
