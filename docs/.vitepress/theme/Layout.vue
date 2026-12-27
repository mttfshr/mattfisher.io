<template>
  <div class="custom-layout">
    <SiteHeader />

    <!-- Single full-width content area -->
    <main class="content-area">
      <Content />
    </main>

    <!-- App Menu -->
    <AppMenu
      :is-collection-page="isCollectionPage"
      :current-collection-slug="currentCollectionSlug"
      :view-mode="viewMode"
      :is-spatial-view="isSpatialView"
      :is-folio-view="isFolioView"
      :metadata-visible="metadataVisible"
      :is-create-mode="isDev"
      @update:view-mode="viewMode = $event"
      @update:metadata-visible="metadataVisible = $event"
    />
  </div>
</template>

<script setup>
import { computed, provide, ref, onMounted } from 'vue';
import { useRoute, useData, Content } from 'vitepress';
import AppMenu from '../components/navigation/AppMenu.vue';
import SiteHeader from '../components/navigation/SiteHeader.vue';

const isDev = import.meta.env.DEV;


const route = useRoute();
const { page } = useData();

// View mode state (shared across collection views)
const viewMode = ref('grid');

// Metadata visibility (shared with workbook)
const metadataVisible = ref(false);
const metadataAvailable = ref(true);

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

const isSpatialView = computed(() => {
  return isCollectionPage.value && viewMode.value === 'spatial';
});

const isFolioView = computed(() => {
  return isCollectionPage.value && viewMode.value === 'folio';
});

// Route guard: Block /pins/ access in Show mode (production)
onMounted(() => {
  if (route.path.startsWith('/pins/') && !import.meta.env.DEV) {
    window.location.href = '/'
  }
});

// Provide view state to child components
// This allows CollectionView and WorkbookViewer to sync with the global FABStack
provide('globalViewMode', viewMode);
provide('globalMetadataVisible', metadataVisible);
// False on item pages that have no metadata panel (pins); ItemDetailView sets it.
provide('globalMetadataAvailable', metadataAvailable);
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
  min-height: 100dvh;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
}

/* Content area - full viewport width */
.content-area {
  width: 100vw;
  flex: 1;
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
