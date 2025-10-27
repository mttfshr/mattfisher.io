<template>
  <div class="tag-query-builder">
    <h3>Build Tag Query</h3>

    <!-- Simple: Single tag for MVP -->
    <div class="tag-input-group">
      <label for="tag-input">Tag:</label>
      <input
        id="tag-input"
        v-model="tagValue"
        placeholder="music (without # prefix)"
        @input="updateQuery"
        type="text"
      />
      <p class="hint">Enter tag without # prefix (e.g., "music", "jazz")</p>
    </div>

    <!-- Preview -->
    <div class="preview">
      <strong>Preview:</strong> {{ matchingCount }} items match
    </div>

    <!-- Query AST (for debugging) -->
    <details class="ast-debug">
      <summary>Query AST (debug)</summary>
      <pre>{{ JSON.stringify(currentQuery, null, 2) }}</pre>
    </details>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { collectionService } from '../../services/collectionService.js';

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ type: 'tag', value: 'music' })
  }
});

const emit = defineEmits(['update:modelValue']);

const tagValue = ref(props.modelValue?.value || 'music');
const matchingCount = ref(0);

const currentQuery = computed(() => ({
  type: 'tag',
  value: tagValue.value
}));

function updateQuery() {
  emit('update:modelValue', currentQuery.value);
  updatePreview();
}

function updatePreview() {
  try {
    const items = collectionService.getItemsByTagQuery(currentQuery.value);
    matchingCount.value = items.length;
  } catch (error) {
    console.error('Error evaluating query:', error);
    matchingCount.value = 0;
  }
}

// Initialize preview
watch(() => props.modelValue, (newVal) => {
  if (newVal?.value) {
    tagValue.value = newVal.value;
  }
}, { immediate: true });

// Update preview on mount
updatePreview();
</script>

<style scoped>
.tag-query-builder {
  padding: 1.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}

.tag-query-builder h3 {
  margin-top: 0;
  font-size: 1.125rem;
  color: var(--vp-c-text-1);
}

.tag-input-group {
  margin-bottom: 1rem;
}

.tag-input-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.tag-input-group input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  font-size: 1rem;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}

.tag-input-group input:focus {
  outline: none;
  border-color: var(--vp-c-brand);
}

.hint {
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: var(--vp-c-text-3);
}

.preview {
  margin-top: 1rem;
  padding: 0.75rem;
  background: var(--vp-c-bg);
  border-radius: 4px;
  border: 1px solid var(--vp-c-divider);
}

.preview strong {
  color: var(--vp-c-text-1);
}

.ast-debug {
  margin-top: 1rem;
  font-size: 0.875rem;
}

.ast-debug summary {
  cursor: pointer;
  color: var(--vp-c-text-3);
}

.ast-debug pre {
  margin-top: 0.5rem;
  padding: 0.75rem;
  background: var(--vp-c-bg);
  border-radius: 4px;
  overflow-x: auto;
  font-size: 0.8125rem;
}
</style>
