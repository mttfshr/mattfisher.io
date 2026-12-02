<template>
  <div class="interactive-preview" @click="$emit('click')">
    <div v-if="item.data.thumbnail" class="interactive-preview__thumbnail">
      <img
        :src="item.data.thumbnail"
        :alt="item.title"
        class="interactive-preview__image"
        loading="lazy"
        decoding="async"
      />
      <div class="interactive-preview__overlay">
        <Gamepad2 :size="40" class="interactive-preview__icon" />
        <span class="interactive-preview__label">Interactive</span>
      </div>
    </div>

    <div v-else class="interactive-preview__placeholder">
      <Gamepad2 :size="40" class="interactive-preview__icon" />
      <span class="interactive-preview__type">{{ item.data.interaction_type }}</span>
    </div>
  </div>
</template>

<script setup>
import { Gamepad2 } from 'lucide-vue-next';

defineProps({
  item: { type: Object, required: true }
});

defineEmits(['click']);
</script>

<style scoped>
.interactive-preview {
  position: relative;
  aspect-ratio: 4 / 3;
  cursor: pointer;
  overflow: hidden;
  background: var(--vp-c-bg-mute);
}


.interactive-preview__thumbnail {
  position: relative;
  width: 100%;
  height: 100%;
}

.interactive-preview__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.interactive-preview__overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.4);
  opacity: 0;
  transition: opacity 0.3s;
}

.interactive-preview:hover .interactive-preview__overlay {
  opacity: 1;
}

.interactive-preview__placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 1rem;
}

.interactive-preview__icon {
  color: white;
  flex-shrink: 0;
}

.interactive-preview__label,
.interactive-preview__type {
  color: white;
  font-weight: 600;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.interactive-preview__type {
  color: var(--vp-c-text-2);
}
</style>
