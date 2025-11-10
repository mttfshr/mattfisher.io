<!--
  TagListInput Component
  Spec: 015-tag-management

  Multi-tag input with chips/pills display and autocomplete
  Shows existing tags as removable chips
  Allows adding new tags with autocomplete

  Props:
  - modelValue: Array of tag strings
  - availableTags: Array of all available tags for autocomplete (optional)
  - placeholder: Input placeholder text
  - maxTags: Maximum number of tags allowed (default: 50)

  Emits:
  - update:modelValue: When tags array changes
  - add: When a tag is added (with tag value)
  - remove: When a tag is removed (with tag value)
-->

<template>
  <div class="tag-list-input">
    <!-- Tag Pills -->
    <div class="tags-container">
      <div
        v-for="tag in modelValue"
        :key="tag"
        class="tag-pill"
      >
        <span class="tag-text">{{ formatTagForDisplay(tag) }}</span>
        <button
          type="button"
          class="tag-remove"
          @click="removeTag(tag)"
          :aria-label="`Remove ${tag} tag`"
        >
          <X :size="18" />
        </button>
      </div>

      <!-- Input for adding new tags -->
      <div class="tag-input-wrapper">
        <input
          ref="inputRef"
          v-model="inputValue"
          type="text"
          :placeholder="placeholder"
          class="tag-input"
          @keydown.enter.prevent="addTag"
          @keydown.backspace="handleBackspace"
          @keydown.tab="handleTab"
          @keydown.down.prevent="navigateDown"
          @keydown.up.prevent="navigateUp"
          @focus="showSuggestions = true"
          @blur="handleBlur"
        />

        <!-- Autocomplete Dropdown -->
        <div v-if="showSuggestions && filteredSuggestions.length > 0" class="suggestions">
          <div
            v-for="(suggestion, index) in filteredSuggestions"
            :key="suggestion"
            :class="['suggestion-item', { active: index === selectedIndex }]"
            @mousedown.prevent="selectSuggestion(suggestion)"
            @mouseenter="selectedIndex = index"
          >
            {{ formatTagForDisplay(suggestion) }}
          </div>
        </div>
      </div>
    </div>

    <!-- Validation Error -->
    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>

    <!-- Tag Count -->
    <div v-if="modelValue.length > 0" class="tag-count">
      {{ modelValue.length }} tag{{ modelValue.length === 1 ? '' : 's' }}
      <span v-if="modelValue.length > 20" class="warning">(Consider reducing tags for better organization)</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { normalizeTag, validateTag, formatTagForDisplay } from '../utils/tagUtils.js';
import { X } from 'lucide-vue-next';

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  },
  availableTags: {
    type: Array,
    default: () => []
  },
  placeholder: {
    type: String,
    default: 'Add tags...'
  },
  maxTags: {
    type: Number,
    default: 50
  }
});

const emit = defineEmits(['update:modelValue', 'add', 'remove']);

const inputRef = ref(null);
const inputValue = ref('');
const errorMessage = ref('');
const showSuggestions = ref(false);
const selectedIndex = ref(0);

/**
 * Filter autocomplete suggestions
 * - Exclude already selected tags
 * - Match input value
 * - Limit to 10 results
 */
const filteredSuggestions = computed(() => {
  if (!inputValue.value) return [];

  const searchTerm = normalizeTag(inputValue.value);
  if (!searchTerm) return [];

  return props.availableTags
    .filter(tag => {
      // Don't suggest tags that are already added
      if (props.modelValue.includes(tag)) return false;

      // Match search term
      return tag.toLowerCase().includes(searchTerm);
    })
    .slice(0, 10);
});

/**
 * Clear error when input changes
 */
watch(inputValue, () => {
  if (errorMessage.value) {
    errorMessage.value = '';
  }
});

/**
 * Add a new tag
 */
function addTag() {
  const tag = normalizeTag(inputValue.value);

  if (!tag) {
    return; // Empty input, do nothing
  }

  // Validate tag
  const validationError = validateTag(tag);
  if (validationError) {
    errorMessage.value = validationError;
    return;
  }

  // Check if already exists
  if (props.modelValue.includes(tag)) {
    errorMessage.value = 'Tag already added';
    return;
  }

  // Check max tags
  if (props.modelValue.length >= props.maxTags) {
    errorMessage.value = `Maximum ${props.maxTags} tags allowed`;
    return;
  }

  // Add tag
  const newTags = [...props.modelValue, tag];
  emit('update:modelValue', newTags);
  emit('add', tag);

  // Clear input
  inputValue.value = '';
  selectedIndex.value = 0;
}

/**
 * Remove a tag
 */
function removeTag(tag) {
  const newTags = props.modelValue.filter(t => t !== tag);
  emit('update:modelValue', newTags);
  emit('remove', tag);
}

/**
 * Handle backspace key
 * If input is empty, remove last tag
 */
function handleBackspace(event) {
  if (inputValue.value === '' && props.modelValue.length > 0) {
    event.preventDefault();
    const lastTag = props.modelValue[props.modelValue.length - 1];
    removeTag(lastTag);
  }
}

/**
 * Handle tab key
 * Add tag if there's input
 */
function handleTab(event) {
  if (inputValue.value.trim()) {
    event.preventDefault();
    addTag();
  }
}

/**
 * Navigate suggestions with arrow keys
 */
function navigateDown() {
  if (filteredSuggestions.value.length === 0) return;
  selectedIndex.value = (selectedIndex.value + 1) % filteredSuggestions.value.length;
}

function navigateUp() {
  if (filteredSuggestions.value.length === 0) return;
  selectedIndex.value = selectedIndex.value === 0
    ? filteredSuggestions.value.length - 1
    : selectedIndex.value - 1;
}

/**
 * Select a suggestion from autocomplete
 */
function selectSuggestion(tag) {
  inputValue.value = tag;
  addTag();
  showSuggestions.value = false;
}

/**
 * Handle blur with delay for click
 */
function handleBlur() {
  setTimeout(() => {
    showSuggestions.value = false;
  }, 200);
}

/**
 * Focus input (exposed for parent components)
 */
function focus() {
  inputRef.value?.focus();
}

defineExpose({ focus });
</script>

<style scoped>
.tag-list-input {
  width: 100%;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  min-height: 2.5rem;
  padding: 0.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  transition: border-color 0.2s;
}

.tags-container:focus-within {
  border-color: var(--vp-c-brand);
}

.tag-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.625rem;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-dark);
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 500;
  transition: background 0.2s;
}

.tag-pill:hover {
  background: var(--vp-c-brand);
  color: white;
}

.tag-text {
  line-height: 1;
}

.tag-remove {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.125rem;
  height: 1.125rem;
  padding: 0;
  border: none;
  background: transparent;
  color: currentColor;
  cursor: pointer;
  border-radius: 50%;
  transition: background 0.2s;
}

.tag-remove:hover {
  background: rgba(255, 255, 255, 0.2);
}

.tag-input-wrapper {
  position: relative;
  flex: 1;
  min-width: 120px;
}

.tag-input {
  width: 100%;
  padding: 0.25rem 0.5rem;
  border: none;
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 0.9375rem;
  font-family: inherit;
  outline: none;
}

.tag-input::placeholder {
  color: var(--vp-c-text-3);
}

.suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 0.5rem;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  max-height: 200px;
  overflow-y: auto;
  z-index: 100;
}

.suggestion-item {
  padding: 0.625rem 0.875rem;
  cursor: pointer;
  font-size: 0.9375rem;
  color: var(--vp-c-text-1);
  transition: background-color 0.15s;
}

.suggestion-item:hover,
.suggestion-item.active {
  background: var(--vp-c-bg-soft);
}

.error-message {
  margin-top: 0.5rem;
  padding: 0.5rem;
  background: rgba(239, 68, 68, 0.1);
  border-left: 3px solid #ef4444;
  border-radius: 4px;
  color: #ef4444;
  font-size: 0.875rem;
}

.tag-count {
  margin-top: 0.5rem;
  font-size: 0.8125rem;
  color: var(--vp-c-text-2);
}

.tag-count .warning {
  color: #f59e0b;
  margin-left: 0.5rem;
}

/* Scrollbar styling */
.suggestions::-webkit-scrollbar {
  width: 6px;
}

.suggestions::-webkit-scrollbar-track {
  background: transparent;
}

.suggestions::-webkit-scrollbar-thumb {
  background: var(--vp-c-divider);
  border-radius: 3px;
}

.suggestions::-webkit-scrollbar-thumb:hover {
  background: var(--vp-c-text-3);
}
</style>
