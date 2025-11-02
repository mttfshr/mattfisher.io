<template>
  <div class="log-detail">
    <div class="log-detail__meta" v-if="item.created_at">
      <time :datetime="item.created_at">
        {{ formatDate(item.created_at) }}
      </time>
    </div>

    <MarkdownRenderer :content="content" />
  </div>
</template>

<script setup>
import MarkdownRenderer from '@primitives/MarkdownRenderer.vue';

const props = defineProps({
  item: { type: Object, required: true }
});

// Get content from either content field or data.content
const content = props.item.content || props.item.data.content || '';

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
.log-detail {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.log-detail__meta {
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--vp-c-divider);
}
</style>
