<template>
  <div class="search-bar" :class="{ expanded: isExpanded }">
    <div class="search-input-wrapper">
      <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.35-4.35"/>
      </svg>

      <input
        ref="inputRef"
        type="text"
        v-model="searchQuery"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
        @keydown.escape="handleEscape"
        @keydown.enter="handleEnter"
        placeholder="Search items..."
        class="search-input"
        :aria-label="'Search items'"
      />

      <button
        v-if="searchQuery"
        @click="clearSearch"
        class="clear-button"
        :aria-label="'Clear search'"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>

    <div v-if="isSearching" class="search-status">
      <div class="spinner-small"></div>
      <span>Searching...</span>
    </div>

    <div v-if="showResultsCount && !isSearching" class="search-status">
      <span>{{ results.length }} result{{ results.length !== 1 ? 's' : '' }}</span>
      <span v-if="searchDuration" class="duration">({{ searchDuration }}ms)</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  collectionId: {
    type: Number,
    default: null
  },
  results: {
    type: Array,
    default: () => []
  },
  isSearching: {
    type: Boolean,
    default: false
  },
  searchDuration: {
    type: Number,
    default: null
  }
})

const emit = defineEmits(['search', 'clear'])

// State
const inputRef = ref(null)
const searchQuery = ref('')
const isExpanded = ref(false)
let debounceTimer = null

// Computed
const showResultsCount = computed(() => searchQuery.value.length > 0 && props.results.length > 0)

// Methods
function handleInput(e) {
  const query = e.target.value

  // Clear existing timer
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  // Debounce search by 300ms
  debounceTimer = setTimeout(() => {
    if (query.trim().length > 0) {
      emit('search', query.trim())
    } else {
      emit('clear')
    }
  }, 300)
}

function handleFocus() {
  isExpanded.value = true
}

function handleBlur() {
  // Delay collapse to allow clicking on results
  setTimeout(() => {
    if (!searchQuery.value) {
      isExpanded.value = false
    }
  }, 200)
}

function handleEscape() {
  clearSearch()
  inputRef.value?.blur()
}

function handleEnter() {
  // Immediate search on Enter (bypass debounce)
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  if (searchQuery.value.trim().length > 0) {
    emit('search', searchQuery.value.trim())
  }
}

function clearSearch() {
  searchQuery.value = ''

  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  emit('clear')
}

// Cleanup
watch(() => {}, () => {
  return () => {
    if (debounceTimer) {
      clearTimeout(debounceTimer)
    }
  }
})
</script>

<style scoped>
.search-bar {
  position: relative;
  width: 100%;
  max-width: 400px;
  transition: max-width 0.2s;
}

.search-bar.expanded {
  max-width: 500px;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: white;
  border: 2px solid #ddd;
  border-radius: 8px;
  padding: 0 12px;
  transition: border-color 0.2s;
}

.search-input-wrapper:focus-within {
  border-color: #4a90e2;
  box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.1);
}

.search-icon {
  width: 20px;
  height: 20px;
  color: #999;
  stroke-width: 2;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  padding: 10px 12px;
  font-size: 14px;
  color: #333;
  background: transparent;
}

.search-input::placeholder {
  color: #999;
}

.clear-button {
  padding: 4px;
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background 0.2s;
  flex-shrink: 0;
}

.clear-button:hover {
  background: #f0f0f0;
}

.clear-button svg {
  width: 16px;
  height: 16px;
  color: #666;
  stroke-width: 2;
}

.search-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  font-size: 13px;
  color: #666;
}

.spinner-small {
  width: 14px;
  height: 14px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #4a90e2;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.duration {
  color: #999;
  font-size: 12px;
}

/* Responsive */
@media (max-width: 768px) {
  .search-bar {
    max-width: 100%;
  }

  .search-bar.expanded {
    max-width: 100%;
  }
}
</style>
