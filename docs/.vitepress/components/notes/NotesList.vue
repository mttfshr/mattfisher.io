<template>
  <div class="notes-list">
    <!-- Create button (dev mode only) -->
    <button
      v-if="meta.isDevelopment"
      class="create-button"
      @click="showEditor = true"
      title="Create new note"
    >
      + New Note
    </button>

    <!-- Editor modal (dev mode only) -->
    <div v-if="showEditor && meta.isDevelopment" class="editor-modal">
      <div class="editor-overlay" @click="closeEditor"></div>
      <div class="editor-container">
        <NoteEditor
          @close="closeEditor"
          @saved="handleSaved"
        />
      </div>
    </div>

    <!-- Empty state -->
    <div v-if="notes.length === 0" class="empty-state">
      <p class="empty-message">No notes yet</p>
      <p v-if="meta.isDevelopment" class="empty-hint">
        Create your first note using the "New Note" button
      </p>
    </div>

    <!-- List view (Finder-style) -->
    <div v-else class="list-container">
      <!-- Metadata header -->
      <div class="list-meta">
        <p class="note-count">
          {{ paginatedNotes.length }} of {{ displayNotes.length }} notes
          <span v-if="!meta.isDevelopment" class="mode-badge">(public)</span>
          <span v-else class="mode-badge mode-dev">(all)</span>
          <span v-if="isLoading" class="loading-badge">Loading...</span>
        </p>
      </div>

      <!-- Table header -->
      <div class="list-header">
        <div class="col-title">Title</div>
        <div class="col-tags">Tags</div>
        <div class="col-modified">Last Modified</div>
        <div class="col-excerpt">Excerpt</div>
      </div>

      <!-- Table rows -->
      <div class="list-body">
        <a
          v-for="note in paginatedNotes"
          :key="note.id"
          :href="`/notes/${note.slug}`"
          class="list-row"
          :class="{ 'is-draft': !note.public }"
        >
          <!-- Draft badge (dev mode only) -->
          <span v-if="meta.isDevelopment && !note.public" class="draft-badge">
            DRAFT
          </span>

          <div class="col-title">
            {{ note.title || 'Untitled Note' }}
          </div>

          <div class="col-tags">
            <span
              v-for="tag in (note.data.tags || [])"
              :key="tag"
              class="tag"
            >
              {{ tag }}
            </span>
          </div>

          <div class="col-modified">
            <time :datetime="note.updated_at" class="modified-time">
              {{ formatRelativeTime(note.updated_at) }}
            </time>
          </div>

          <div class="col-excerpt">
            {{ getExcerpt(note) }}
          </div>
        </a>
      </div>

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
import NoteEditor from './NoteEditor.vue';

const props = defineProps({
  notes: {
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
const liveNotes = ref(props.notes);
const isLoading = ref(false);

// Fetch fresh data in dev mode
onMounted(async () => {
  if (props.meta.isDevelopment) {
    try {
      isLoading.value = true;
      const response = await fetch('/api/notes');
      const data = await response.json();
      if (data.success) {
        liveNotes.value = data.notes;
      }
    } catch (err) {
      console.error('Failed to fetch notes:', err);
    } finally {
      isLoading.value = false;
    }
  }
});

// Use live notes in dev mode, static notes in production
const displayNotes = computed(() => {
  return props.meta.isDevelopment ? liveNotes.value : props.notes;
});

// Pagination state
const currentPage = ref(1);
const notesPerPage = 50;

// Computed pagination
const totalPages = computed(() => {
  return Math.ceil(displayNotes.value.length / notesPerPage);
});

const paginatedNotes = computed(() => {
  const start = (currentPage.value - 1) * notesPerPage;
  const end = start + notesPerPage;
  return displayNotes.value.slice(start, end);
});

// Methods
function goToPage(page) {
  currentPage.value = page;
  // Scroll to top of list
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function formatRelativeTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  const diffWeeks = Math.floor(diffMs / 604800000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  if (diffWeeks < 4) return `${diffWeeks} week${diffWeeks > 1 ? 's' : ''} ago`;

  // Fall back to absolute date for older notes
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function getExcerpt(note) {
  // Use explicit excerpt if available
  if (note.data.excerpt) {
    return note.data.excerpt;
  }

  // Otherwise generate from content (first 150 chars for table)
  const content = note.data.content || note.content || '';

  // Strip markdown and get plain text
  const plainText = content
    .replace(/^#+\s+/gm, '') // Remove headings
    .replace(/\*\*(.+?)\*\*/g, '$1') // Remove bold
    .replace(/\*(.+?)\*/g, '$1') // Remove italic
    .replace(/\[(.+?)\]\(.+?\)/g, '$1') // Remove links
    .replace(/`(.+?)`/g, '$1') // Remove code
    .trim();

  // Return first 150 chars with ellipsis (shorter for table)
  return plainText.length > 150
    ? plainText.substring(0, 150) + '...'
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
.notes-list {
  max-width: 1200px;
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

/* List metadata */
.list-meta {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--vp-c-divider);
}

.note-count {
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

.loading-badge {
  color: var(--vp-c-brand);
  font-style: italic;
}

/* Table layout (Finder-style) */
.list-container {
  display: flex;
  flex-direction: column;
}

.list-header {
  display: grid;
  grid-template-columns: 2fr 1.5fr 1fr 2fr;
  gap: 1rem;
  padding: 0.75rem 1rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-bottom: none;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--vp-c-text-2);
  border-radius: 8px 8px 0 0;
}

.list-body {
  border: 1px solid var(--vp-c-divider);
  border-radius: 0 0 8px 8px;
}

.list-row {
  position: relative;
  display: grid;
  grid-template-columns: 2fr 1.5fr 1fr 2fr;
  gap: 1rem;
  padding: 1rem;
  border-bottom: 1px solid var(--vp-c-divider);
  text-decoration: none;
  color: inherit;
  transition: all 0.15s ease;
}

.list-row:last-child {
  border-bottom: none;
}

.list-row:hover {
  background: var(--vp-c-bg-soft);
  cursor: pointer;
}

.list-row.is-draft {
  opacity: 0.6;
  background: var(--vp-c-bg-mute);
}

.list-row.is-draft:hover {
  opacity: 0.8;
}

.draft-badge {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: var(--vp-c-warning);
  color: white;
  font-size: 0.65rem;
  font-weight: bold;
  padding: 0.2rem 0.4rem;
  border-radius: 3px;
  z-index: 1;
}

/* Column styles */
.col-title {
  font-weight: 600;
  color: var(--vp-c-text-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.col-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  align-items: flex-start;
}

.tag {
  font-size: 0.7rem;
  padding: 0.2rem 0.4rem;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  border-radius: 3px;
  white-space: nowrap;
}

.col-modified {
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
}

.modified-time {
  white-space: nowrap;
}

.col-excerpt {
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 2rem;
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

/* Responsive - stack on mobile */
@media (max-width: 768px) {
  .notes-list {
    padding: 1rem 0.5rem;
  }

  .list-header {
    display: none; /* Hide header on mobile */
  }

  .list-row {
    grid-template-columns: 1fr;
    gap: 0.5rem;
    padding: 1rem 0.75rem;
  }

  .col-title {
    font-size: 1rem;
    white-space: normal;
    margin-bottom: 0.5rem;
  }

  .col-tags {
    margin-bottom: 0.25rem;
  }

  .col-modified {
    font-size: 0.75rem;
  }

  .col-excerpt {
    white-space: normal;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    font-size: 0.8rem;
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
