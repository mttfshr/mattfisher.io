<template>
  <div class="post-preview" @click="$emit('click')">
    <div v-if="item.data.excerpt" class="post-preview__excerpt">
      {{ item.data.excerpt }}
    </div>
    
    <div v-else-if="item.data.content" class="post-preview__excerpt">
      {{ truncateContent(item.data.content) }}
    </div>
    
    <div v-if="item.data.publish_date" class="post-preview__date">
      {{ formatDate(item.data.publish_date) }}
    </div>
  </div>
</template>

<script setup>
defineProps({
  item: { type: Object, required: true }
});

defineEmits(['click']);

function truncateContent(content) {
  // Remove markdown headings and get first 150 chars
  const plain = content.replace(/^#+\s+/gm, '').replace(/\n/g, ' ');
  return plain.length > 150 ? plain.substring(0, 150) + '...' : plain;
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
}
</script>


<style scoped>
.post-preview {
  padding: 1.5rem;
  cursor: pointer;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.post-preview__excerpt {
  color: var(--vp-c-text-2);
  line-height: 1.6;
  margin-bottom: 1rem;
}

.post-preview__date {
  color: var(--vp-c-text-3);
  font-size: 0.875rem;
  font-style: italic;
}
</style>
