<template>
  <div class="log-feed">
    <!-- Create button (dev mode only) -->
    <button
      v-if="meta.isDevelopment"
      class="create-button"
      @click="showEditor = true"
      title="Create new log entry"
    >
      + New Entry
    </button>

    <!-- Editor modal (dev mode only) -->
    <div v-if="showEditor && meta.isDevelopment" class="editor-modal">
      <div class="editor-overlay" @click="closeEditor"></div>
      <div class="editor-container">
        <LogEditor
          @close="closeEditor"
          @saved="handleSaved"
        />
      </div>
    </div>

    <!-- Empty state -->
    <div v-if="entries.length === 0" class="empty-state">
      <p class="empty-message">No log entries yet</p>
      <p v-if="meta.isDevelopment" class="empty-hint">
        Create your first log entry using the "New Entry" button
      </p>
    </div>

    <!-- Feed list -->
    <div v-else class="feed-list">
      <!-- Metadata header -->
      <div class="feed-meta">
        <p class="entry-count">
          {{ paginatedEntries.length }} of {{ displayEntries.length }} entries
          <span v-if="!meta.isDevelopment" class="mode-badge">(public)</span>
          <span v-else class="mode-badge mode-dev">(all)</span>
          <span v-if="isLoading" class="loading-badge">Loading...</span>
        </p>
      </div>

      <!-- Entry cards -->
      <article
        v-for="entry in paginatedEntries"
        :key="entry.id"
        class="feed-entry"
        :class="{ 'is-draft': !entry.public }"
      >
        <!-- Draft badge (dev mode only) -->
        <span v-if="meta.isDevelopment && !entry.public" class="draft-badge">
          DRAFT
        </span>

        <!-- Entry link -->
        <a :href="`/log/${entry.slug}`" class="entry-link">
          <!-- Date -->
          <time class="entry-date" :datetime="entry.created_at">
            {{ formatDate(entry.created_at) }}
          </time>

          <!-- Title (if available) -->
          <h2 v-if="entry.title" class="entry-title">
            {{ entry.title }}
          </h2>

          <!-- Excerpt -->
          <p class="entry-excerpt">
            {{ getExcerpt(entry) }}
          </p>

          <!-- Tags (if available) -->
          <div v-if="entry.data.tags && entry.data.tags.length > 0" class="entry-tags">
            <span
              v-for="tag in entry.data.tags"
              :key="tag"
              class="tag"
            >
              {{ tag }}
            </span>
          </div>
        </a>
      </article>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="pagination">
        <button
          class="page-button"
          :disabled="currentPage === 1"
          @click="goToPage(currentPage - 1)"
        >
          <ArrowLeft :size="16" />
          Previous
        </button>

        <span class="page-info">
          Page {{ currentPage }} of {{ totalPages }}
        </span>

        <button
          class="page-button"
          :disabled="currentPage === totalPages"
          @click="goToPage(currentPage + 1)"
        >
          Next
          <ArrowRight :size="16" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { ArrowLeft, ArrowRight } from 'lucide-vue-next';
import LogEditor from './LogEditor.vue';

const props = defineProps({
  entries: {
    type: Array,
    required: true
  },
  meta: {
    type: Object,
    required: true
  }
});

// Editor state
const showEditor = ref(false);

// Live data for dev mode
const liveEntries = ref(props.entries);
const isLoading = ref(false);

// Fetch fresh data in dev mode
onMounted(async () => {
  if (props.meta.isDevelopment) {
    try {
      isLoading.value = true;
      const response = await fetch('/api/log');
      const data = await response.json();
      if (data.success) {
        liveEntries.value = data.entries;
      }
    } catch (err) {
      console.error('Failed to fetch log entries:', err);
    } finally {
      isLoading.value = false;
    }
  }
});

// Use live entries in dev mode, static entries in production
const displayEntries = computed(() => {
  return props.meta.isDevelopment ? liveEntries.value : props.entries;
});

// Pagination state
const currentPage = ref(1);
const entriesPerPage = 50;

// Computed pagination
const totalPages = computed(() => {
  return Math.ceil(displayEntries.value.length / entriesPerPage);
});

const paginatedEntries = computed(() => {
  const start = (currentPage.value - 1) * entriesPerPage;
  const end = start + entriesPerPage;
  return displayEntries.value.slice(start, end);
});

// Methods
function goToPage(page) {
  currentPage.value = page;
  // Scroll to top of feed
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function getExcerpt(entry) {
  // Use explicit excerpt if available
  if (entry.data.excerpt) {
    return entry.data.excerpt;
  }

  // Otherwise generate from content (first 200 chars)
  const content = entry.data.content || entry.content || '';

  // Strip markdown and get plain text
  const plainText = content
    .replace(/^#+\s+/gm, '') // Remove headings
    .replace(/\*\*(.+?)\*\*/g, '$1') // Remove bold
    .replace(/\*(.+?)\*/g, '$1') // Remove italic
    .replace(/\[(.+?)\]\(.+?\)/g, '$1') // Remove links
    .replace(/`(.+?)`/g, '$1') // Remove code
    .trim();

  // Return first 200 chars with ellipsis
  return plainText.length > 200
    ? plainText.substring(0, 200) + '...'
    : plainText;
}

// Editor methods
function closeEditor() {
  showEditor.value = false;
}

function handleSaved(result) {
  showEditor.value = false;
  // Reload page - component will fetch fresh data on mount
  window.location.reload();
}
</script>

<style scoped>
.log-feed {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

/* Empty state */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
}

.empty-message {
  font-size: 1.5rem;
  color: var(--vp-c-text-2);
  margin-bottom: 1rem;
}

.empty-hint {
  color: var(--vp-c-text-3);
  font-size: 0.9rem;
}

/* Feed metadata */
.feed-meta {
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--vp-c-divider);
}

.entry-count {
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
}

.mode-badge {
  font-size: 0.8rem;
  color: var(--vp-c-text-3);
}

.mode-dev {
  color: var(--vp-c-brand);
}

/* Feed entry cards */
.feed-list {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.feed-entry {
  position: relative;
  padding: 1.5rem;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  transition: all 0.2s ease;
}

.feed-entry:hover {
  border-color: var(--vp-c-brand);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.feed-entry.is-draft {
  opacity: 0.7;
  border-style: dashed;
}

.draft-badge {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: var(--vp-c-warning);
  color: white;
  font-size: 0.7rem;
  font-weight: bold;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.entry-link {
  display: block;
  color: inherit;
  text-decoration: none;
}

.entry-date {
  display: block;
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
  margin-bottom: 0.5rem;
}

.entry-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
  margin: 0 0 0.5rem 0;
}

.entry-excerpt {
  color: var(--vp-c-text-2);
  line-height: 1.6;
  margin: 0.5rem 0;
}

.entry-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}

.tag {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  border-radius: 4px;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid var(--vp-c-divider);
}

.page-button {
  padding: 0.5rem 1rem;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.page-button:hover:not(:disabled) {
  background: var(--vp-c-brand);
  color: white;
  border-color: var(--vp-c-brand);
}

.page-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
}

/* Create button (dev mode) */
.create-button {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  padding: 0.75rem 1.5rem;
  background: var(--vp-c-brand);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  transition: all 0.2s ease;
  z-index: 100;
}

.create-button:hover {
  background: var(--vp-c-brand-dark);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
}

/* Editor modal */
.editor-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.editor-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
}

.editor-container {
  position: relative;
  width: 100%;
  max-width: 900px;
  max-height: 90vh;
  overflow-y: auto;
  z-index: 1;
}

/* Responsive */
@media (max-width: 768px) {
  .log-feed {
    padding: 1rem 0.5rem;
  }

  .feed-entry {
    padding: 1rem;
  }

  .entry-title {
    font-size: 1.1rem;
  }

  .pagination {
    flex-direction: column;
    gap: 0.5rem;
  }

  .page-button {
    width: 100%;
  }

  .create-button {
    bottom: 1rem;
    right: 1rem;
    padding: 0.5rem 1rem;
    font-size: 0.9rem;
  }

  .editor-modal {
    padding: 1rem;
  }

  .editor-container {
    max-height: 95vh;
  }
}
</style>
