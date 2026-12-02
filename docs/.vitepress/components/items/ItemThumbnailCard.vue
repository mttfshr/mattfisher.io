<template>
  <a :href="`/items/${item.slug}`" class="item-thumbnail-card">
    <!-- Thumbnail -->
    <div class="card-thumbnail">
      <img
        v-if="thumbnailUrl"
        :src="thumbnailUrl"
        :alt="item.title"
        class="card-image"
        loading="lazy"
        decoding="async"
        @error="handleImageError"
      />
      <div v-else class="card-placeholder">
        <component :is="typeIcon" class="placeholder-icon" :size="64" :stroke-width="1.5" />
      </div>

      <!-- Type icon badge -->
      <div v-if="showBadge" class="type-badge">
        <component :is="typeIcon" class="type-icon" :size="20" :stroke-width="2" />
      </div>
    </div>

    <!-- Title overlay (visible on hover) -->
    <div class="card-overlay">
      <h3 class="card-title">{{ item.title || 'Untitled' }}</h3>
    </div>
  </a>
</template>

<script setup>
import { ref, computed } from 'vue';
import { getTypeIcon } from '@utils/iconRegistry.js';

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  // Type icon overlay; pages that show a single type turn it off
  showBadge: {
    type: Boolean,
    default: true
  }
});

const showPlaceholder = ref(false);

// Get thumbnail URL with fallback logic
const thumbnailUrl = computed(() => {
  if (showPlaceholder.value) return null;

  const data = props.item.data || {};
  return data.thumbnail || data.image_url || data.source_url || null;
});

// Get Lucide icon component for item type
const typeIcon = computed(() => {
  return getTypeIcon(props.item.type);
});

function handleImageError() {
  showPlaceholder.value = true;
}
</script>

<style scoped>
.item-thumbnail-card {
  container-type: inline-size;
  position: relative;
  display: block;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
  text-decoration: none;
}

.item-thumbnail-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  border-color: var(--vp-c-brand);
}

/* Thumbnail */
.card-thumbnail {
  position: relative;
  width: 100%;
  overflow: hidden;
}

.card-image {
  width: 100%;
  height: auto;
  display: block;
  transition: transform 0.3s ease;
}

.item-thumbnail-card:hover .card-image {
  transform: scale(1.05);
}

.card-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 200px;
  aspect-ratio: 1;
  background: linear-gradient(135deg, var(--vp-c-bg-mute) 0%, var(--vp-c-bg-soft) 100%);
}

.placeholder-icon {
  opacity: 0.3;
  color: var(--vp-c-text-2);
}

/* Type badge */
.type-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  backdrop-filter: blur(4px);
}

.type-icon {
  color: var(--vp-c-brand);
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Title overlay */
.card-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 1rem;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0.4) 70%, transparent 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.item-thumbnail-card:hover .card-overlay {
  opacity: 1;
}

.card-title {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 600;
  color: white;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

/* Responsive: sizes follow the card's own width, not the viewport */
@container (max-width: 220px) {
  .type-badge {
    width: 28px;
    height: 28px;
    top: 6px;
    left: 6px;
  }

  .card-title {
    font-size: 0.875rem;
  }

  .card-overlay {
    padding: 0.75rem;
  }
}
</style>
