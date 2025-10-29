<!--
  TagInput Component
  Spec: 007-collection-visibility-model
  Task: T047
  
  Input field for entering tags with autocomplete suggestions.
  Fetches available tags from items and shows matches as user types.
  
  Props:
  - modelValue: Current tag value
  - placeholder: Input placeholder text
  
  Emits:
  - update:modelValue: When tag value changes
-->

<template>
  <div class="tag-input-wrapper">
    <input
      ref="inputRef"
      type="text"
      :value="modelValue"
      @input="handleInput"
      @focus="showSuggestions = true"
      @blur="handleBlur"
      :placeholder="placeholder"
      class="tag-input"
    />
    
    <!-- Autocomplete Dropdown -->
    <div v-if="showSuggestions && filteredTags.length > 0" class="suggestions">
      <div
        v-for="(tag, index) in filteredTags"
        :key="tag"
        :class="['suggestion-item', { active: index === selectedIndex }]"
        @mousedown.prevent="selectTag(tag)"
        @mouseenter="selectedIndex = index"
      >
        {{ tag }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: 'Enter a tag (without #)'
  }
});

const emit = defineEmits(['update:modelValue']);

const inputRef = ref(null);
const availableTags = ref([]);
const showSuggestions = ref(false);
const selectedIndex = ref(0);

// Fetch available tags on mount
onMounted(async () => {
  await fetchAvailableTags();
});

/**
 * Fetch all unique tags from items
 */
async function fetchAvailableTags() {
  try {
    // Always use API endpoint (works in both dev and production if available)
    const response = await fetch('/api/items');
    const data = await response.json();
    
    if (data.success) {
      const tagSet = new Set();
      data.items.forEach(item => {
        const tags = item.data?.tags || [];
        tags.forEach(tag => tagSet.add(tag));
      });
      availableTags.value = Array.from(tagSet).sort();
    }
  } catch (error) {
    // Silently fail if API not available (production without API)
    console.warn('Could not fetch tags for autocomplete:', error.message);
    availableTags.value = [];
  }
}

/**
 * Filter tags based on input
 */
const filteredTags = computed(() => {
  if (!props.modelValue) return [];
  
  const searchTerm = props.modelValue.toLowerCase().replace(/^#/, '');
  
  return availableTags.value
    .filter(tag => {
      const tagWithoutHash = tag.toLowerCase().replace(/^#/, '');
      return tagWithoutHash.includes(searchTerm);
    })
    .slice(0, 10); // Limit to 10 suggestions
});

/**
 * Handle input change
 */
function handleInput(event) {
  const value = event.target.value;
  emit('update:modelValue', value);
  selectedIndex.value = 0;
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
 * Select a tag from suggestions
 */
function selectTag(tag) {
  // Tags are stored without # prefix in the database
  const cleanTag = tag.startsWith('#') ? tag.substring(1) : tag;
  emit('update:modelValue', cleanTag);
  showSuggestions.value = false;
}
</script>

<style scoped>
.tag-input-wrapper {
  position: relative;
}

.tag-input {
  width: 100%;
  padding: 0.625rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 0.9375rem;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: inherit;
  transition: border-color 0.2s;
}

.tag-input:focus {
  outline: none;
  border-color: var(--vp-c-brand);
}

.tag-input::placeholder {
  color: var(--vp-c-text-3);
}

.suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 0.25rem;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  max-height: 240px;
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

.suggestion-item:first-child {
  border-top-left-radius: 6px;
  border-top-right-radius: 6px;
}

.suggestion-item:last-child {
  border-bottom-left-radius: 6px;
  border-bottom-right-radius: 6px;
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
