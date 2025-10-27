<template>
  <div class="item-card" :class="`item-card--${item.type}`">
    <!-- Type indicator -->
    <div class="item-card__type-indicator">
      <span class="item-card__icon">{{ typeIcon }}</span>
      <span class="item-card__type-label">{{ item.type }}</span>
    </div>
    
    <!-- Type-specific preview component -->
    <component 
      :is="typeComponent" 
      :item="item"
      class="item-card__preview"
      @click="$emit('click', item)"
    />
    
    <!-- Metadata: title and tags -->
    <div class="item-card__meta">
      <h3 class="item-card__title">{{ item.title }}</h3>
      
      <div v-if="item.data.tags && item.data.tags.length" class="item-card__tags">
        <span 
          v-for="tag in item.data.tags" 
          :key="tag"
          class="item-card__tag"
        >
          #{{ tag }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import VideoPreview from './VideoPreview.vue';
import ImagePreview from './ImagePreview.vue';
import SoundPreview from './SoundPreview.vue';
import InteractivePreview from './InteractivePreview.vue';
import PostPreview from './PostPreview.vue';
import NotePreview from './NotePreview.vue';

const props = defineProps({
  item: { 
    type: Object, 
    required: true 
  }
});

defineEmits(['click']);

// Map types to their preview components
const typeComponents = {
  video: VideoPreview,
  image: ImagePreview,
  sound: SoundPreview,
  interactive: InteractivePreview,
  post: PostPreview,
  note: NotePreview,
  pin: ImagePreview,  // Pins use image preview
  log: PostPreview    // Logs use post preview
};

// Type indicator icons
const typeIcons = {
  video: '🎬',
  image: '🖼️',
  sound: '🎵',
  interactive: '🎮',
  post: '📝',
  note: '📄',
  pin: '📌',
  log: '📆'
};

const typeComponent = computed(() => typeComponents[props.item.type]);
const typeIcon = computed(() => typeIcons[props.item.type]);
</script>


<style scoped>
.item-card {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
  background: var(--vp-c-bg-soft);
}

.item-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.item-card__type-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--vp-c-bg-mute);
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
}

.item-card__icon {
  font-size: 1.25rem;
}

.item-card__type-label {
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.05em;
}

.item-card__preview {
  cursor: pointer;
}

.item-card__meta {
  padding: 1rem;
}

.item-card__title {
  margin: 0 0 0.5rem 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.item-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.item-card__tag {
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-mute);
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}
</style>
