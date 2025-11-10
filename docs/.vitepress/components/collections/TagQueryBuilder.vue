<!--
  TagQueryBuilder Component (Full Version)
  Spec: 007-collection-visibility-model
  Task: T046
  
  Advanced tag query builder with boolean operators (AND/OR/NOT).
  Builds Abstract Syntax Tree (AST) for complex tag queries.
  
  Props:
  - modelValue: Current tag query AST
  
  Emits:
  - update:modelValue: When query changes
-->

<template>
  <div class="tag-query-builder">
    <h4>Build Tag Query</h4>
    
    <!-- Query Type Selection -->
    <div class="query-type-selector">
      <label>
        <input 
          type="radio" 
          :value="false" 
          v-model="isCompoundQuery"
          @change="handleQueryTypeChange"
        />
        <span>Simple Tag</span>
      </label>
      <label>
        <input 
          type="radio" 
          :value="true" 
          v-model="isCompoundQuery"
          @change="handleQueryTypeChange"
        />
        <span>Complex Query (AND/OR/NOT)</span>
      </label>
    </div>

    <!-- Simple Tag Input -->
    <div v-if="!isCompoundQuery" class="simple-query">
      <TagInput 
        v-model="simpleTag"
        @update:modelValue="updateSimpleQuery"
        placeholder="Enter a tag (e.g., #music)"
      />
    </div>

    <!-- Complex Query Builder -->
    <div v-else class="complex-query">
      <QueryNode
        v-model="internalQuery"
        @update:modelValue="updateComplexQuery"
        :depth="0"
      />
    </div>

    <!-- Query Summary -->
    <div v-if="modelValue" class="query-summary">
      <strong>Query:</strong>
      <code>{{ formatQuery(modelValue) }}</code>
    </div>

    <!-- Live Preview Counter -->
    <div v-if="!validationError && matchingItemsCount > 0" class="preview-counter">
      <div class="preview-header" @click="showPreview = !showPreview">
        <span v-if="isLoadingPreview" class="loading">
          Loading preview...
        </span>
        <span v-else class="count">
          <strong>{{ matchingItemsCount }}</strong> item{{ matchingItemsCount !== 1 ? 's' : '' }} match{{ matchingItemsCount === 1 ? 'es' : '' }} this query
        </span>
        <button type="button" class="toggle-preview">
          <ChevronDown v-if="showPreview" :size="18" />
          <ChevronRight v-else :size="18" />
          {{ showPreview ? 'Hide' : 'Show' }} items
        </button>
      </div>
      
      <!-- Item List Preview -->
      <div v-if="showPreview && matchingItems.length > 0" class="preview-items">
        <div 
          v-for="item in matchingItems" 
          :key="item.id"
          class="preview-item"
        >
          <span class="item-type">{{ item.type }}</span>
          <span class="item-title">{{ item.data?.title || item.slug }}</span>
          <div v-if="item.data?.tags && item.data.tags.length > 0" class="item-tags">
            <span v-for="tag in item.data.tags.slice(0, 3)" :key="tag" class="tag">
              {{ tag }}
            </span>
            <span v-if="item.data.tags.length > 3" class="tag-more">
              +{{ item.data.tags.length - 3 }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Validation Feedback -->
    <div v-if="validationError" class="validation-error">
      <AlertTriangle :size="16" />
      <span>{{ validationError }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { AlertTriangle, ChevronDown, ChevronRight } from 'lucide-vue-next';
import { validateTagQueryAST } from '../../utils/tagQueryUtils.js';
import { collectionAPI } from '../../api/collectionAPI.js';
import TagInput from './TagInput.vue';
import QueryNode from './QueryNode.vue';

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ type: 'tag', value: '' })
  }
});

const emit = defineEmits(['update:modelValue']);

// Track if we're in simple or compound mode
const isCompoundQuery = ref(isCompound(props.modelValue));

// Internal state
const simpleTag = ref(
  props.modelValue?.type === 'tag' ? props.modelValue.value : ''
);
const internalQuery = ref(props.modelValue);

// Live preview
const matchingItemsCount = ref(0);
const matchingItems = ref([]);
const isLoadingPreview = ref(false);
const showPreview = ref(false);

// Validation
const validationError = computed(() => {
  if (!internalQuery.value) return null;
  
  const result = validateTagQueryAST(internalQuery.value);
  return result.valid ? null : result.error;
});

/**
 * Load matching items count for live preview
 */
async function loadMatchingCount() {
  if (!internalQuery.value || validationError.value) {
    matchingItemsCount.value = 0;
    matchingItems.value = [];
    return;
  }

  isLoadingPreview.value = true;
  
  try {
    const items = await collectionAPI.getItemsByTagQuery(internalQuery.value);
    matchingItemsCount.value = items.length;
    matchingItems.value = items;
  } catch (error) {
    console.error('Error loading preview:', error);
    matchingItemsCount.value = 0;
    matchingItems.value = [];
  } finally {
    isLoadingPreview.value = false;
  }
}

// Watch query changes for live preview
watch(internalQuery, () => {
  loadMatchingCount();
}, { deep: true });

// Load initial count
loadMatchingCount();

/**
 * Check if query is compound (has operators)
 */
function isCompound(query) {
  if (!query) return false;
  return query.operator !== undefined;
}

/**
 * Handle query type change (simple <-> complex)
 */
function handleQueryTypeChange() {
  if (isCompoundQuery.value) {
    // Switching to complex: wrap simple tag in AND
    internalQuery.value = {
      operator: 'AND',
      operands: [
        { type: 'tag', value: simpleTag.value || '' }
      ]
    };
  } else {
    // Switching to simple: extract first tag if exists
    if (internalQuery.value?.operands?.[0]?.type === 'tag') {
      simpleTag.value = internalQuery.value.operands[0].value;
    }
    internalQuery.value = {
      type: 'tag',
      value: simpleTag.value
    };
  }
  emit('update:modelValue', internalQuery.value);
}

/**
 * Update simple query
 */
function updateSimpleQuery(tag) {
  internalQuery.value = { type: 'tag', value: tag };
  emit('update:modelValue', internalQuery.value);
}

/**
 * Update complex query
 */
function updateComplexQuery(query) {
  internalQuery.value = query;
  emit('update:modelValue', query);
}

/**
 * Format query for human-readable display
 */
function formatQuery(query) {
  if (!query) return '';
  
  if (query.type === 'tag') {
    return query.value;
  }
  
  if (query.operator === 'NOT') {
    return `NOT (${formatQuery(query.operand)})`;
  }
  
  if (query.operator === 'AND' || query.operator === 'OR') {
    const parts = query.operands.map(op => formatQuery(op));
    return `(${parts.join(` ${query.operator} `)})`;
  }
  
  return JSON.stringify(query);
}

// Watch for external changes
watch(() => props.modelValue, (newVal) => {
  internalQuery.value = newVal;
  isCompoundQuery.value = isCompound(newVal);
  if (newVal?.type === 'tag') {
    simpleTag.value = newVal.value;
  }
}, { deep: true });

</script>

<style scoped>
.tag-query-builder {
  padding: 1.5rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}

.tag-query-builder h4 {
  margin: 0 0 1rem 0;
  color: var(--vp-c-text-1);
  font-size: 1rem;
}

.query-type-selector {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.query-type-selector label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.9375rem;
  color: var(--vp-c-text-2);
}

.query-type-selector input[type="radio"] {
  cursor: pointer;
}

.simple-query,
.complex-query {
  margin-bottom: 1rem;
}

.query-summary {
  margin-top: 1.5rem;
  padding: 1rem;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 0.875rem;
}

.query-summary strong {
  color: var(--vp-c-text-2);
  margin-right: 0.5rem;
}

.query-summary code {
  color: var(--vp-c-text-1);
  font-family: monospace;
  font-size: 0.875rem;
}

.preview-counter {
  margin-top: 1rem;
  background: var(--vp-c-brand-soft);
  border: 1px solid var(--vp-c-brand);
  border-radius: 6px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.875rem 1rem;
  cursor: pointer;
  font-size: 0.9375rem;
}

.preview-header:hover {
  background: var(--vp-c-brand-dimm);
}

.preview-counter .loading {
  color: var(--vp-c-text-2);
  font-style: italic;
}

.preview-counter .count {
  color: var(--vp-c-text-1);
}

.preview-counter .count strong {
  color: var(--vp-c-brand);
  font-size: 1.125rem;
}

.toggle-preview {
  padding: 0.25rem 0.75rem;
  background: transparent;
  border: 1px solid var(--vp-c-brand);
  border-radius: 4px;
  color: var(--vp-c-brand);
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.toggle-preview:hover {
  background: var(--vp-c-brand);
  color: white;
}

.preview-items {
  border-top: 1px solid var(--vp-c-brand);
  padding: 0.5rem;
  max-height: 300px;
  overflow-y: auto;
}

.preview-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  background: var(--vp-c-bg);
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.preview-item:last-child {
  margin-bottom: 0;
}

.item-type {
  padding: 0.25rem 0.5rem;
  background: var(--vp-c-brand);
  color: white;
  border-radius: 3px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  white-space: nowrap;
}

.item-title {
  flex: 1;
  font-weight: 500;
  color: var(--vp-c-text-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-tags {
  display: flex;
  gap: 0.375rem;
  flex-shrink: 0;
}

.item-tags .tag {
  padding: 0.125rem 0.375rem;
  background: var(--vp-c-bg-soft);
  border-radius: 3px;
  font-size: 0.75rem;
  color: var(--vp-c-text-2);
}

.item-tags .tag-more {
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}

.validation-error {
  margin-top: 1rem;
  padding: 0.75rem;
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
  border-radius: 6px;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

.validation-error span {
  flex: 1;
}
</style>
