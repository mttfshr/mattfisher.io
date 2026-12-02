<template>
  <div class="image-viewer">
    <a
      :href="item.data.image_url"
      :data-pswp-width="item.data.width"
      :data-pswp-height="item.data.height"
      target="_blank"
    >
      <img
        :src="item.data.image_url"
        :alt="item.data.alt_text"
        :width="item.data.width"
        :height="item.data.height"
        fetchpriority="high"
        decoding="async"
      />
    </a>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';

const props = defineProps({
  item: Object
});

let lightbox;

onMounted(() => {
  lightbox = new PhotoSwipeLightbox({
    gallery: '.image-viewer',
    children: 'a',
    pswpModule: () => import('photoswipe')
  });
  lightbox.init();
});

</script>

<style scoped>
.image-viewer img {
  max-width: 100%;
  height: auto;
  cursor: zoom-in;
  border-radius: 8px;
  display: block;
}
</style>
