<template>
  <div class="note-detail">
    <div class="note-detail__meta" v-if="item.data.publish_date">
      <time :datetime="item.data.publish_date">
        {{ formatDate(item.data.publish_date) }}
      </time>
    </div>
    
    <MarkdownRenderer :content="item.data.content" />
  </div>
</template>

<script setup>
import MarkdownRenderer from '@primitives/MarkdownRenderer.vue';

defineProps({
  item: { type: Object, required: true }
});

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
}
</script>

<style scoped>
.note-detail {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.note-detail__meta {
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
</style>
