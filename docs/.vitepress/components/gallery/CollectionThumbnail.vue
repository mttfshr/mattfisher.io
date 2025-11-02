<template>
  <a :href="`/collections/${item.slug}`" class="collection-thumbnail">
    <!-- Collage Preview (first 4 items) -->
    <div class="collection-collage" :class="collageClass">
      <div
        v-for="(thumbnail, index) in thumbnails"
        :key="index"
        class="collage-item"
        :style="{ backgroundImage: `url(${thumbnail})` }"
      >
        <!-- Fallback icon if no thumbnail -->
        <span v-if="!thumbnail" class="collage-fallback">
          {{ index === 0 ? collectionIcon : '📦' }}
        </span>
      </div>
    </div>

    <!-- Collection Info -->
    <div class="collection-info">
      <h3 class="collection-title">{{ item.name }}</h3>

      <div class="collection-meta">
        <span class="item-count">{{ itemCount }} items</span>
        <span v-if="!item.public" class="visibility-badge">Private</span>
      </div>
    </div>
  </a>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  item: {
    type: Object,
    required: true
    // Expected: { id, slug, name, description, public, data: { items: [...], itemCount: N } }
  }
});

// Get collection icon based on name
const collectionIcon = computed(() => {
  const name = props.item.name?.toLowerCase() || '';

  if (name.includes('music') || name.includes('sound')) return '🎵';
  if (name.includes('video') || name.includes('film')) return '🎬';
  if (name.includes('photo') || name.includes('image')) return '📷';
  if (name.includes('code') || name.includes('dev')) return '💻';
  if (name.includes('art') || name.includes('design')) return '🎨';
  if (name.includes('book') || name.includes('read')) return '📚';
  if (name.includes('note') || name.includes('writing')) return '📝';

  return '📁';
});

// Extract thumbnails from collection items
const thumbnails = computed(() => {
  const items = props.item.data?.items || [];
  const thumbs = [];

  // Get up to 4 thumbnails from collection items
  for (const item of items.slice(0, 4)) {
    const data = typeof item.data === 'string' ? JSON.parse(item.data) : item.data;
    const thumb = data?.thumbnail || data?.image_url || data?.cover_art || null;
    thumbs.push(thumb);
  }

  // Pad with nulls to always have 4 slots
  while (thumbs.length < 4) {
    thumbs.push(null);
  }

  return thumbs.slice(0, 4);
});

// Determine collage layout class based on how many thumbnails we have
const collageClass = computed(() => {
  const count = thumbnails.value.filter(t => t !== null).length;

  if (count === 0) return 'collage-empty';
  if (count === 1) return 'collage-single';
  if (count === 2) return 'collage-double';
  if (count === 3) return 'collage-triple';
  return 'collage-quad';
});

// Item count
const itemCount = computed(() => {
  return props.item.data?.itemCount || props.item.data?.items?.length || 0;
});
</script>

<style scoped>
.collection-thumbnail {
  display: block;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
  text-decoration: none;
  transition: all 0.2s ease;
  height: 100%;
}

.collection-thumbnail:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-color: var(--vp-c-brand);
}

/* Collage Container */
.collection-collage {
  position: relative;
  width: 100%;
  padding-top: 66.67%; /* 3:2 aspect ratio */
  background: var(--vp-c-bg-mute);
  display: grid;
  overflow: hidden;
}

/* Collage layouts based on item count */
.collage-empty,
.collage-single {
  grid-template-columns: 1fr;
  grid-template-rows: 1fr;
}

.collage-double {
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr;
}

.collage-triple {
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
}

.collage-triple .collage-item:first-child {
  grid-row: 1 / 3;
}

.collage-quad {
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
}

.collage-item {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  display: flex;
  align-items: center;
  justify-content: center;
}

.collage-double .collage-item {
  width: 50%;
  height: 100%;
}

.collage-double .collage-item:nth-child(2) {
  left: 50%;
}

.collage-triple .collage-item:first-child {
  width: 50%;
  height: 100%;
}

.collage-triple .collage-item:nth-child(2) {
  left: 50%;
  width: 50%;
  height: 50%;
}

.collage-triple .collage-item:nth-child(3) {
  left: 50%;
  top: 50%;
  width: 50%;
  height: 50%;
}

.collage-quad .collage-item {
  width: 50%;
  height: 50%;
}

.collage-quad .collage-item:nth-child(2) {
  left: 50%;
}

.collage-quad .collage-item:nth-child(3) {
  top: 50%;
}

.collage-quad .collage-item:nth-child(4) {
  left: 50%;
  top: 50%;
}

/* Fallback icon for items without thumbnails */
.collage-fallback {
  font-size: 3rem;
  opacity: 0.3;
}

.collage-empty .collage-fallback {
  font-size: 4rem;
  opacity: 0.5;
}

/* Collection Info */
.collection-info {
  padding: 1rem;
}

.collection-title {
  margin: 0 0 0.5rem 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.collection-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.875rem;
}

.item-count {
  color: var(--vp-c-text-2);
}

.visibility-badge {
  padding: 0.125rem 0.375rem;
  background: #f8d7da;
  color: #721c24;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

/* Responsive */
@media (max-width: 768px) {
  .collection-title {
    font-size: 1rem;
  }

  .collage-fallback {
    font-size: 2.5rem;
  }
}
</style>
