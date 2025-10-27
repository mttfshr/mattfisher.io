<template>
  <div class="video-detail">
    <div class="video-detail__player">
      <iframe
        v-if="item.data.vimeo_id"
        :src="`https://player.vimeo.com/video/${item.data.vimeo_id}`"
        width="100%"
        height="100%"
        frameborder="0"
        allow="autoplay; fullscreen; picture-in-picture"
        allowfullscreen
      ></iframe>
    </div>
    
    <div class="video-detail__meta">
      <span v-if="item.data.duration" class="video-detail__duration">
        Duration: {{ formatDuration(item.data.duration) }}
      </span>
      <span v-if="item.data.platform" class="video-detail__platform">
        Platform: {{ item.data.platform }}
      </span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  item: { type: Object, required: true }
});

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
</script>

<style scoped>
.video-detail__player {
  position: relative;
  padding-bottom: 56.25%; /* 16:9 aspect ratio */
  height: 0;
  overflow: hidden;
  border-radius: 8px;
}


.video-detail__player iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.video-detail__meta {
  display: flex;
  gap: 2rem;
  margin-top: 1rem;
  padding: 1rem;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
}
</style>
