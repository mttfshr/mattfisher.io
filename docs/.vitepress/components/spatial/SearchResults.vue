<template>
  <div class="search-results" :class="{ expanded: isExpanded }">
    <div v-if="results.length > 0" class="results-container">
      <div
        v-for="result in results"
        :key="result.id"
        class="result-item"
        @click="handleResultClick(result)"
        @mouseenter="handleResultHover(result)"
        @mouseleave="handleResultLeave"
      >
        <!-- Type Icon -->
        <div class="result-icon">
          <svg v-if="result.type === 'video'" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/>
            <line x1="7" y1="2" x2="7" y2="22"/>
            <line x1="17" y1="2" x2="17" y2="22"/>
            <line x1="2" y1="12" x2="22" y2="12"/>
            <line x1="2" y1="7" x2="7" y2="7"/>
            <line x1="2" y1="17" x2="7" y2="17"/>
            <line x1="17" y1="17" x2="22" y2="17"/>
            <line x1="17" y1="7" x2="22" y2="7"/>
          </svg>
          <svg v-else-if="result.type === 'pin'" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          <svg v-else-if="result.type === 'writing'" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>

        <!-- Result Content -->
        <div class="result-content">
          <h4 class="result-title" v-html="sanitizeSnippet(result.title_snippet || escapeHtml(result.title))"></h4>
          <p v-if="result.description_snippet" class="result-snippet" v-html="sanitizeSnippet(result.description_snippet)"></p>

          <!-- Metadata -->
          <div class="result-meta">
            <span class="result-type">{{ result.type }}</span>
            <span v-if="result.data.tags && result.data.tags.length > 0" class="result-tags">
              {{ result.data.tags.slice(0, 3).join(', ') }}
              <span v-if="result.data.tags.length > 3">+{{ result.data.tags.length - 3 }}</span>
            </span>
          </div>
        </div>

        <!-- Pan to item indicator -->
        <div class="result-action">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="hasSearched" class="empty-results">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.35-4.35"/>
      </svg>
      <p>No results found</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { sanitizeSnippet } from '../../utils/sanitize.js'

const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

const props = defineProps({
  results: {
    type: Array,
    default: () => []
  },
  hasSearched: {
    type: Boolean,
    default: false
  },
  maxResults: {
    type: Number,
    default: 10
  }
})

const emit = defineEmits(['result-click', 'result-hover', 'result-leave'])

// State
const isExpanded = computed(() => props.results.length > 0 || props.hasSearched)

// Methods
function handleResultClick(result) {
  emit('result-click', result)
}

function handleResultHover(result) {
  emit('result-hover', result)
}

function handleResultLeave() {
  emit('result-leave')
}
</script>

<style scoped>
.search-results {
  position: absolute;
  top: 70px;
  left: 20px;
  width: 0;
  max-width: 400px;
  max-height: calc(100vh - 200px);
  max-height: calc(100dvh - 200px);
  overflow: hidden;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: width 0.3s, padding 0.3s;
  z-index: 100;
}

.search-results.expanded {
  width: 400px;
  padding: 12px;
}

.results-container {
  overflow-y: auto;
  max-height: calc(100vh - 220px);
  max-height: calc(100dvh - 220px);
}

.result-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  margin-bottom: 8px;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.result-item:hover {
  background: #f8f9fa;
  border-color: #4a90e2;
  box-shadow: 0 2px 8px rgba(74, 144, 226, 0.1);
}

.result-item:last-child {
  margin-bottom: 0;
}

.result-icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  border-radius: 6px;
}

.result-icon svg {
  width: 20px;
  height: 20px;
  color: #666;
  stroke-width: 2;
}

.result-content {
  flex: 1;
  min-width: 0;
}

.result-title {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result-title :deep(mark) {
  background: #ffd54f;
  color: #000;
  padding: 0 2px;
  border-radius: 2px;
}

.result-snippet {
  margin: 0 0 8px 0;
  font-size: 12px;
  color: #666;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.result-snippet :deep(mark) {
  background: #ffd54f;
  color: #000;
  padding: 0 2px;
  border-radius: 2px;
}

.result-meta {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 11px;
  color: #999;
}

.result-type {
  padding: 2px 6px;
  background: #e9ecef;
  border-radius: 3px;
  text-transform: uppercase;
  font-weight: 600;
}

.result-tags {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result-action {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.4;
  transition: opacity 0.2s;
}

.result-item:hover .result-action {
  opacity: 1;
}

.result-action svg {
  width: 16px;
  height: 16px;
  color: #4a90e2;
  stroke-width: 2;
}

.empty-results {
  padding: 40px 20px;
  text-align: center;
  color: #999;
}

.empty-results svg {
  width: 48px;
  height: 48px;
  margin: 0 auto 12px;
  color: #ccc;
  stroke-width: 2;
}

.empty-results p {
  margin: 0;
  font-size: 14px;
}

/* Scrollbar styling */
.results-container {
  scrollbar-width: thin;
  scrollbar-color: #ccc #f1f1f1;
}

/* Responsive */
@media (max-width: 768px) {
  .search-results {
    left: 10px;
    right: 10px;
    max-width: none;
  }

  .search-results.expanded {
    width: calc(100vw - 20px);
  }
}
</style>
