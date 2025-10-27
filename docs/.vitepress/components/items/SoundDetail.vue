<template>
  <div class="sound-detail">
    <AudioPlayer :item="item" />
    
    <div class="sound-detail__waveform" v-if="item.data.waveform_url">
      <img :src="item.data.waveform_url" alt="Audio waveform" class="sound-detail__waveform-image" />
    </div>
    
    <div class="sound-detail__meta">
      <span v-if="item.data.duration">
        Duration: {{ formatDuration(item.data.duration) }}
      </span>
    </div>
  </div>
</template>

<script setup>
import AudioPlayer from '@primitives/AudioPlayer.vue';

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
.sound-detail {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.sound-detail__waveform {
  padding: 1rem;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
}

.sound-detail__waveform-image {
  width: 100%;
  height: auto;
  display: block;
}

.sound-detail__meta {
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
}
</style>
