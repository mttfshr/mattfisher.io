<template>
  <div class="image-detail">
    <ImageViewer :item="item" />
    
    <div class="image-detail__meta">
      <figcaption v-if="item.data.alt_text" class="image-detail__caption">
        {{ item.data.alt_text }}
      </figcaption>
      <span v-if="item.data.width && item.data.height" class="image-detail__dimensions">
        {{ item.data.width }} × {{ item.data.height }}px
      </span>
    </div>
  </div>
</template>

<script setup>
import ImageViewer from '@primitives/ImageViewer.vue';

defineProps({
  item: { type: Object, required: true }
});
</script>

<style scoped>
.image-detail__meta {
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.image-detail__caption {
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  font-style: italic;
}

.image-detail__dimensions {
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}
</style>
