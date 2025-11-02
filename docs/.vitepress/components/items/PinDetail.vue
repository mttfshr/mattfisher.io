<template>
  <div class="pin-detail">
    <!-- Title -->
    <h1 class="pin-detail__title">{{ item.title }}</h1>

    <!-- Pin preview/thumbnail if available -->
    <div v-if="item.data.image_url" class="pin-detail__image">
      <img :src="item.data.image_url" :alt="item.title" />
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
        <span class="button-icon">→</span>
        Visit Original
      </a>
      <span v-if="item.data.source_platform" class="pin-detail__platform">
        Source: {{ item.data.source_platform }}
      </span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  item: { type: Object, required: true }
});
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

.button-icon {
  font-size: 1.25rem;
  line-height: 1;
}

.pin-detail__platform {
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  padding: 0.5rem 1rem;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
}
</style>
