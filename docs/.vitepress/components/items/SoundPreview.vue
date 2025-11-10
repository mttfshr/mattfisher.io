<template>
  <div class="sound-preview">
    <div class="sound-preview__waveform">
      <Music :size="40" class="sound-preview__icon" />
    </div>

    <div class="sound-preview__controls">
      <button class="sound-preview__play-btn" @click.stop="$emit('click')">
        <Play :size="18" />
        Play
      </button>
      <span v-if="item.data.duration" class="sound-preview__duration">
        {{ formatDuration(item.data.duration) }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { Music, Play } from 'lucide-vue-next';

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
.sound-preview {
  padding: 2rem 1rem;
  background: linear-gradient(135deg, var(--vp-c-bg-soft) 0%, var(--vp-c-bg-mute) 100%);
}


.sound-preview__waveform {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1rem;
}

.sound-preview__icon {
  color: var(--vp-c-text-2);
  opacity: 0.7;
  flex-shrink: 0;
}

.sound-preview__controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.sound-preview__play-btn {
  padding: 0.5rem 1rem;
  background: var(--vp-c-brand-1);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
  transition: background 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.sound-preview__play-btn:hover {
  background: var(--vp-c-brand-2);
}

.sound-preview__duration {
  color: var(--vp-c-text-2);
  font-size: 0.875rem;
}
</style>
