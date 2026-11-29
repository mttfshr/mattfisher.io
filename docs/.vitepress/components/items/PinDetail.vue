<template>
  <div class="pin-detail">
    <div v-if="item.data.thumbnail || item.data.image_url" class="pin-detail__image">
      <img :src="thumbnailSrc" :alt="item.title" loading="lazy" @error="handleImageError" />
    </div>

    <div class="pin-detail__body">
      <h1 class="pin-detail__title">{{ item.title }}</h1>

      <p v-if="item.data.description" class="pin-detail__description">{{ item.data.description }}</p>

      <dl class="pin-detail__facts">
        <template v-if="sourceUrl">
          <dt>Source</dt>
          <dd>
            <a :href="sourceUrl" target="_blank" rel="noopener noreferrer">{{ item.data.source_platform || item.data.domain || sourceUrl }}</a>
          </dd>
        </template>
        <template v-if="item.data.pinterest_url">
          <dt>Pinterest</dt>
          <dd><a :href="item.data.pinterest_url" target="_blank" rel="noopener noreferrer">View pin</a></dd>
        </template>
        <template v-if="captured">
          <dt>Captured</dt>
          <dd>{{ captured }}</dd>
        </template>
        <template v-if="item.data.tags && item.data.tags.length">
          <dt>Tags</dt>
          <dd class="pin-detail__tags">
            <a v-for="tag in item.data.tags" :key="tag" :href="'/tags/' + encodeURIComponent(tag)" class="pill pill--accent">{{ tag }}</a>
          </dd>
        </template>
      </dl>

      <a v-if="sourceUrl" :href="sourceUrl" target="_blank" rel="noopener noreferrer" class="pin-detail__visit">
        <ExternalLink :size="14" /> Visit original
      </a>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ExternalLink } from 'lucide-vue-next';

const props = defineProps({
  item: { type: Object, required: true }
});

const placeholderUrl = '/theme/assets/placeholder-pin.svg';
const thumbnailSrc = ref(props.item.data.thumbnail || props.item.data.image_url || placeholderUrl);

const sourceUrl = computed(() => props.item.data.source_url || props.item.data.url || '');

const captured = computed(() => {
  const d = props.item.data.captured_at || props.item.created_at;
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
});

function handleImageError(event) {
  if (event.target.src !== placeholderUrl) {
    event.target.src = placeholderUrl;
    thumbnailSrc.value = placeholderUrl;
  }
}
</script>

<style scoped>
/* Image left, facts right: the dashboard's density (14px, hairlines, pills). */
.pin-detail {
  display: flex;
  gap: 1.75rem;
  align-items: flex-start;
  flex-wrap: wrap;
}

.pin-detail__image {
  flex: 0 1 560px;
  max-width: 100%;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--vibrant-tint);
}

.pin-detail__image img {
  width: 100%;
  height: auto;
  display: block;
}

.pin-detail__body {
  flex: 1 1 300px;
  min-width: 260px;
  max-width: 560px;
  font-size: var(--text-dense, 0.875rem);
  line-height: 1.5;
}

.pin-detail__title {
  font-size: 1.2rem;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.01em;
  color: var(--vibrant-text-primary);
  margin: 0 0 0.6rem;
  padding: 0;
  border: 0;
}

.pin-detail__description {
  color: var(--vibrant-text-secondary);
  margin: 0 0 1rem;
  overflow-wrap: anywhere;
}

.pin-detail__facts {
  display: grid;
  grid-template-columns: 5.5rem 1fr;
  margin: 0 0 1rem;
  border-top: 1px solid var(--vibrant-line);
}

.pin-detail__facts dt,
.pin-detail__facts dd {
  margin: 0;
  padding: 0.4rem 0;
  border-bottom: 1px solid var(--vibrant-line);
}

.pin-detail__facts dt {
  font-size: 0.75rem;
  color: var(--vibrant-text-tertiary);
  padding-top: 0.5rem;
}

.pin-detail__facts dd { color: var(--vibrant-text-secondary); overflow-wrap: anywhere; }
.pin-detail__facts a { color: var(--vibrant-link); text-decoration: none; }
.pin-detail__facts a:hover { text-decoration: underline; }

.pin-detail__tags { display: flex; flex-wrap: wrap; gap: 0.3rem; }
.pin-detail__tags .pill--accent { text-decoration: none; }

.pin-detail__visit {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.8rem;
  border: 1px solid var(--vibrant-border-hover);
  border-radius: var(--radius-sm);
  color: var(--vibrant-text-primary);
  font-size: 0.8125rem;
  text-decoration: none;
  transition: background var(--transition-fast);
}

.pin-detail__visit:hover { background: var(--vibrant-tint); }
</style>
