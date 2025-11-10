<template>
  <div class="note-preview" @click="$emit('click')">
    <div class="note-preview__content">
      {{ truncateContent(item.data.content) }}
    </div>

    <div class="note-preview__footer">
      <FileText :size="18" class="note-preview__icon" />
      <span class="note-preview__label">Note</span>
    </div>
  </div>
</template>

<script setup>
import { FileText } from 'lucide-vue-next';

defineProps({
  item: { type: Object, required: true }
});

defineEmits(['click']);

function truncateContent(content) {
  if (!content) return '';
  return content.length > 120 ? content.substring(0, 120) + '...' : content;
}
</script>

<style scoped>
.note-preview {
  padding: 1.5rem;
  cursor: pointer;
  min-height: 140px;
  background: linear-gradient(135deg, var(--vp-c-yellow-soft) 0%, var(--vp-c-bg-soft) 100%);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.note-preview__content {
  color: var(--vp-c-text-2);
  line-height: 1.5;
  font-size: 0.9375rem;
  margin-bottom: 1rem;
}

.note-preview__footer {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--vp-c-text-3);
  font-size: 0.875rem;
}

.note-preview__icon {
  flex-shrink: 0;
}
</style>
