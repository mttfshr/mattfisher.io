<template>
  <div class="image-preview" @click="$emit('click')">
    <img
      :src="item.data.thumbnail || item.data.image_url || item.data.source_url"
      :alt="item.data.alt_text || item.title"
      :width="item.data.width"
      :height="item.data.height"
      class="image-preview__image"
      loading="lazy"
      decoding="async"
    />
  </div>
</template>

<script setup>
defineProps({
  item: { type: Object, required: true }
});

defineEmits(['click']);
</script>

<style scoped>
.image-preview {
  position: relative;
  cursor: pointer;
  overflow: hidden;
  background: var(--vp-c-bg-mute);
}

.image-preview__image {
  width: 100%;
  height: auto;
  display: block;
  transition: transform 0.3s;
}

.image-preview:hover .image-preview__image {
  transform: scale(1.05);
}
</style>
