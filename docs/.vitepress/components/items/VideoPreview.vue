<template>
  <div class="video-preview">
    <div class="video-preview__thumbnail" @click="$emit('click')">
      <img
        :src="item.data.thumbnail"
        :alt="item.title"
        class="video-preview__image"
        loading="lazy"
        decoding="async"
      />
      <div class="video-preview__play-button">
        <Play :size="40" />
      </div>
      <div v-if="item.data.duration" class="video-preview__duration">
        {{ formatDuration(item.data.duration) }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { Play } from 'lucide-vue-next';

defineProps({
  item: { type: Object, required: true }
});

defineEmits(['click']);

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
</script>

<style scoped>
.video-preview {
  position: relative;
  aspect-ratio: 16 / 9;
  background: var(--vp-c-bg-mute);
}

.video-preview__thumbnail {
  position: relative;
  width: 100%;
  height: 100%;
  cursor: pointer;
  overflow: hidden;
}


.video-preview__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.video-preview__thumbnail:hover .video-preview__image {
  transform: scale(1.05);
}

.video-preview__play-button {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.video-preview__thumbnail:hover .video-preview__play-button {
  background: rgba(0, 0, 0, 0.85);
}

.video-preview__duration {
  position: absolute;
  bottom: 0.5rem;
  right: 0.5rem;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.875rem;
}
</style>
