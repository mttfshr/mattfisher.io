<template>
  <div class="pin-detail">
    <!-- Title -->
    <h1 class="pin-detail__title">{{ item.title }}</h1>

    <!-- Pin preview/thumbnail if available -->
    <div v-if="item.data.thumbnail || item.data.image_url" class="pin-detail__image">
      <img
        :src="thumbnailSrc"
        :alt="item.title"
        loading="lazy"
        @error="handleImageError"
      />
    </div>

    <!-- Pin description -->
    <div v-if="item.data.description" class="pin-detail__description">
      <p>{{ item.data.description }}</p>
    </div>

    <!-- Visit Original button -->
    <div class="pin-detail__actions">
      <a
        v-if="item.data.source_url || item.data.url"
        :href="item.data.source_url || item.data.url"
        target="_blank"
        rel="noopener noreferrer"
        class="visit-original-button"
      >
        <ExternalLink :size="16" class="button-icon" />
        Visit Original
      </a>
      <a
        v-if="item.data.pinterest_url"
        :href="item.data.pinterest_url"
        target="_blank"
        rel="noopener noreferrer"
        class="view-on-pinterest-button"
      >
        View on Pinterest
      </a>
      <span v-if="item.data.source_platform" class="pin-detail__platform">
        Source: {{ item.data.source_platform }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ExternalLink } from 'lucide-vue-next';

const props = defineProps({
  item: { type: Object, required: true }
});

// Use thumbnail from data (YouTube, Pinterest, etc. provide this)
// Fall back to image_url if present, or use placeholder
const placeholderUrl = '/theme/assets/placeholder-pin.svg';
const thumbnailSrc = ref(
  props.item.data.thumbnail ||
  props.item.data.image_url ||
  placeholderUrl
);

// Handle image load errors - fall back to placeholder
function handleImageError(event) {
  if (event.target.src !== placeholderUrl) {
    console.warn(`Failed to load thumbnail: ${event.target.src}`);
    event.target.src = placeholderUrl;
    thumbnailSrc.value = placeholderUrl;
  }
}
</script>

<style scoped>
.pin-detail {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  max-width: 900px;
}

.pin-detail__title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
  margin: 0;
  line-height: 1.3;
}

.pin-detail__image {
  border-radius: 8px;
  overflow: hidden;
  max-width: 800px;
}

.pin-detail__image img {
  width: 100%;
  height: auto;
  display: block;
}

.pin-detail__description {
  font-size: 1.125rem;
  color: var(--vp-c-text-1);
  line-height: 1.6;
}

.pin-detail__description p {
  margin: 0;
}

.pin-detail__actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.visit-original-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: var(--vp-c-brand);
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
  font-size: 1rem;
  transition: all 0.2s ease;
}

.visit-original-button:hover {
  background: var(--vp-c-brand-dark);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.view-on-pinterest-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: #E60023; /* Pinterest brand color */
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
  font-size: 1rem;
  transition: all 0.2s ease;
}

.view-on-pinterest-button:hover {
  background: #ad081b;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.button-icon {
  flex-shrink: 0;
}

.pin-detail__platform {
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  padding: 0.5rem 1rem;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
}
</style>
