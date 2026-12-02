<!--
  VideoCard - thumbnail with a visible caption (title, date, duration).
  Used on /videos/ and Home, where every item is a video and hover-only
  titles leave clips without context.
-->
<template>
  <a :href="`/items/${item.slug}`" class="video-card">
    <div class="thumb">
      <img v-if="thumb" :src="thumb" :alt="item.title" loading="lazy" />
      <span v-if="duration" class="duration">{{ duration }}</span>
    </div>
    <div class="caption">
      <span class="title">{{ item.title }}</span>
      <span class="meta">{{ meta }}</span>
    </div>
  </a>
</template>

<script setup>
import { computed } from 'vue'
import { formatDuration } from '../../utils/videoGroups.js'

const props = defineProps({
  item: { type: Object, required: true },
  showDate: { type: Boolean, default: true }
})

const thumb = computed(() => props.item.data.thumbnail || null)
const duration = computed(() => formatDuration(props.item.data.duration))
const meta = computed(() => {
  if (!props.showDate) return ''
  const d = props.item.data.publish_date || props.item.created_at
  return d ? new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : ''
})
</script>

<style scoped>
.video-card { display: block; text-decoration: none; color: inherit; }
.thumb {
  position: relative;
  aspect-ratio: 16 / 9;
  background: #000;
  border-radius: 4px;
  overflow: hidden;
}
.thumb img { width: 100%; height: 100%; object-fit: cover; display: block; transition: opacity 0.15s; }
.video-card:hover .thumb img { opacity: 0.85; }
.duration {
  position: absolute;
  right: 6px;
  bottom: 6px;
  padding: 1px 6px;
  border-radius: 3px;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  font-size: 0.72rem;
  font-variant-numeric: tabular-nums;
}
.caption { display: flex; flex-direction: column; gap: 0.1rem; padding-top: 0.45rem; }
.title { font-size: 0.88rem; line-height: 1.3; color: var(--vibrant-text-primary, inherit); }
.meta { font-size: 0.75rem; color: var(--vibrant-text-tertiary, #888); }
</style>
