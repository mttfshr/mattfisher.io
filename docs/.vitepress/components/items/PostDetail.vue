<template>
  <div class="post-detail">
    <div class="post-detail__meta" v-if="item.data.publish_date">
      <time :datetime="item.data.publish_date">
        {{ formatDate(item.data.publish_date) }}
      </time>
    </div>
    
    <div class="post-detail__excerpt" v-if="item.data.excerpt">
      <p class="excerpt">{{ item.data.excerpt }}</p>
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
.post-detail {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.post-detail__meta {
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
}

.post-detail__excerpt .excerpt {
  font-size: 1.125rem;
  color: var(--vp-c-text-2);
  font-style: italic;
  margin: 0;
}
</style>
