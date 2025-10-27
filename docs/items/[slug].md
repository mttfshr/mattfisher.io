---
layout: false
---

<script setup>
import { data as items } from '../.vitepress/loaders/items.data.js';
import { computed, defineAsyncComponent } from 'vue';
import { useRoute } from 'vitepress';
import AdminOverlay from '../.vitepress/components/items/AdminOverlay.vue';

const route = useRoute();

// Extract slug from route path
const slug = computed(() => {
  const match = route.path.match(/\/items\/(.+)/);
  return match ? match[1].replace('.html', '') : null;
});

// Find item by slug
const item = computed(() => 
  items.find(i => i.slug === slug.value)
);

// Load detail components dynamically
const detailComponents = {
  video: defineAsyncComponent(() => import('../.vitepress/components/items/VideoDetail.vue')),
  image: defineAsyncComponent(() => import('../.vitepress/components/items/ImageDetail.vue')),
  sound: defineAsyncComponent(() => import('../.vitepress/components/items/SoundDetail.vue')),
  interactive: defineAsyncComponent(() => import('../.vitepress/components/items/InteractiveDetail.vue')),
  post: defineAsyncComponent(() => import('../.vitepress/components/items/PostDetail.vue')),
  note: defineAsyncComponent(() => import('../.vitepress/components/items/NoteDetail.vue')),
};

const detailComponent = computed(() => 
  item.value ? detailComponents[item.value.type] : null
);
</script>


<template>
  <div v-if="item" class="item-detail">
    <!-- Admin Overlay: Only visible in Create mode (dev) -->
    <AdminOverlay :item="item" />
    
    <header class="item-detail__header">
      <div class="item-detail__breadcrumb">
        <a href="/">Home</a> / <span>{{ item.type }}</span>
      </div>
      
      <div class="item-detail__type-badge" :class="`item-detail__type-badge--${item.type}`">
        {{ item.type }}
      </div>
      
      <h1 class="item-detail__title">{{ item.title }}</h1>
    </header>
    
    <main class="item-detail__content">
      <component :is="detailComponent" :item="item" />
    </main>
    
    <aside v-if="item.data.description" class="item-detail__description">
      <h2>About</h2>
      <div v-html="renderMarkdown(item.data.description)"></div>
    </aside>
    
    <footer v-if="item.data.tags && item.data.tags.length" class="item-detail__tags">
      <h3>Tags</h3>
      <div class="item-detail__tag-list">
        <span v-for="tag in item.data.tags" :key="tag" class="item-detail__tag">
          #{{ tag }}
        </span>
      </div>
    </footer>
  </div>
  
  <div v-else class="item-detail__not-found">
    <h1>Item Not Found</h1>
    <p>The item you're looking for doesn't exist or is not public.</p>
    <a href="/" class="item-detail__back-link">← Back to Home</a>
  </div>
</template>

<script>
import { marked } from 'marked';

export default {
  methods: {
    renderMarkdown(content) {
      return marked(content || '');
    }
  }
};
</script>


<style scoped>
.item-detail {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.item-detail__header {
  margin-bottom: 2rem;
}

.item-detail__breadcrumb {
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  margin-bottom: 0.5rem;
}

.item-detail__breadcrumb a {
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.item-detail__type-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 1rem;
  background: var(--vp-c-bg-mute);
  color: var(--vp-c-text-2);
}

.item-detail__title {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0;
  color: var(--vp-c-text-1);
}

.item-detail__content {
  margin: 2rem 0;
}

.item-detail__description {
  margin: 3rem 0;
  padding: 2rem;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
}

.item-detail__description h2 {
  margin-top: 0;
  font-size: 1.25rem;
  color: var(--vp-c-text-1);
}


.item-detail__tags {
  margin: 2rem 0;
}

.item-detail__tags h3 {
  font-size: 1rem;
  margin-bottom: 1rem;
  color: var(--vp-c-text-2);
}

.item-detail__tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.item-detail__tag {
  padding: 0.5rem 1rem;
  background: var(--vp-c-bg-mute);
  border-radius: 20px;
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  transition: background 0.2s;
}

.item-detail__tag:hover {
  background: var(--vp-c-bg-soft);
}

.item-detail__not-found {
  max-width: 600px;
  margin: 4rem auto;
  text-align: center;
  padding: 2rem;
}

.item-detail__not-found h1 {
  font-size: 2rem;
  margin-bottom: 1rem;
}

.item-detail__back-link {
  display: inline-block;
  margin-top: 2rem;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  font-weight: 600;
}

.item-detail__back-link:hover {
  text-decoration: underline;
}
</style>
