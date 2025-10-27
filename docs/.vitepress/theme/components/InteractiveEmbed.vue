<template>
  <div class="interactive-embed">
    <iframe
      :src="item.data.embed_url"
      sandbox="allow-scripts allow-same-origin allow-popups"
      allow="accelerometer; gyroscope"
      :width="item.data.width || '100%'"
      :height="item.data.height || 600"
      frameborder="0"
      loading="lazy"
    ></iframe>
  </div>
</template>

<script setup>
const props = defineProps({
  item: Object
});
</script>

<style scoped>
.interactive-embed {
  width: 100%;
  max-width: 100%;
}

.interactive-embed iframe {
  width: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}
</style>
