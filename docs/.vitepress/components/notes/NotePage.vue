<template>
  <div class="note-page">
    <!-- Back link -->
    <nav class="breadcrumb">
      <a href="/notes/" class="back-link">
        <ArrowLeft :size="16" />
        Back to Notes
      </a>
    </nav>

    <!-- Note container -->
    <article class="note">
      <!-- Draft badge (dev mode only) -->
      <div v-if="isDev && !note.public" class="draft-notice">
        <span class="draft-badge">DRAFT</span>
        <p class="draft-text">
          This note is private and will not appear in the production build.
        </p>
      </div>

      <!-- Note header -->
      <header class="note-header">
        <!-- Title -->
        <h1 class="note-title">
          {{ note.title || 'Untitled Note' }}
        </h1>

        <!-- Metadata -->
        <div class="note-meta">
          <time class="meta-date modified" :datetime="note.updated_at">
            Last modified: {{ formatDate(note.updated_at) }}
          </time>
          <span class="meta-separator">•</span>
          <time class="meta-date created" :datetime="note.created_at">
            Created: {{ formatDate(note.created_at) }}
          </time>
        </div>

        <!-- Tags -->
        <div v-if="note.data.tags && note.data.tags.length > 0" class="note-tags">
          <span
            v-for="tag in note.data.tags"
            :key="tag"
            class="tag"
          >
            {{ tag }}
          </span>
        </div>
      </header>

      <!-- Note content (markdown rendered) -->
      <div class="note-content markdown-body" v-html="renderedContent"></div>

      <!-- Edit controls (dev mode only) -->
      <div v-if="isDev" class="dev-controls">
        <button class="control-button edit-button" @click="showEditor = true">
          Edit
        </button>
        <button class="control-button delete-button" @click="handleDelete">
          Delete
        </button>
      </div>
    </article>

    <!-- Editor modal (dev mode only) -->
    <div v-if="showEditor && isDev" class="editor-modal">
      <div class="editor-overlay" @click="closeEditor"></div>
      <div class="editor-container">
        <NoteEditor
          :note="note"
          @close="closeEditor"
          @saved="handleSaved"
          @deleted="handleDeleted"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useData } from 'vitepress';
import { useDevMode } from '../../composables/useDevMode.js';
import { renderMarkdown } from '../../utils/sanitize.js';
import { ArrowLeft } from 'lucide-vue-next';
import NoteEditor from './NoteEditor.vue';

const props = defineProps({
  note: {
    type: Object,
    required: true
  }
});

const { isDev } = useDevMode();
const { frontmatter, title } = useData();

// Editor state
const showEditor = ref(false);

// Set page title and metadata
onMounted(() => {
  const pageTitle = props.note.title || 'Untitled Note';
  document.title = pageTitle + ' | Matt Fisher';

  // Set Open Graph metadata
  const description = getDescription();
  setMetaTag('description', description);
  setMetaTag('og:title', pageTitle);
  setMetaTag('og:description', description);
  setMetaTag('og:url', `https://mattfisher.io/notes/${props.note.slug}`);
  setMetaTag('og:type', 'article');
  setMetaTag('article:modified_time', props.note.updated_at);
  setMetaTag('article:published_time', props.note.created_at);
});

function setMetaTag(property, content) {
  let meta = document.querySelector(`meta[property="${property}"]`) ||
             document.querySelector(`meta[name="${property}"]`);

  if (!meta) {
    meta = document.createElement('meta');
    if (property.startsWith('og:') || property.startsWith('article:')) {
      meta.setAttribute('property', property);
    } else {
      meta.setAttribute('name', property);
    }
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

function getDescription() {
  // Use excerpt if available, otherwise generate from content
  if (props.note.data.excerpt) {
    return props.note.data.excerpt;
  }

  const content = props.note.content || props.note.data.content || '';
  const plainText = content
    .replace(/^#+\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/\[(.+?)\]\(.+?\)/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .trim();

  return plainText.length > 200
    ? plainText.substring(0, 200) + '...'
    : plainText;
}

// Render markdown content
const renderedContent = computed(() => {
  const content = props.note.content || props.note.data.content || '';
  return renderMarkdown(content);
});

// Methods
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

// Editor methods
function closeEditor() {
  showEditor.value = false;
}

function handleSaved(result) {
  showEditor.value = false;
  // Reload page to show updated content
  window.location.reload();
}

async function handleDelete() {
  if (!confirm('Are you sure you want to delete this note? This cannot be undone.')) {
    return;
  }

  try {
    const response = await fetch(`/api/notes/${props.note.id}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete note');
    }

    // Redirect to notes list after successful delete
    window.location.href = '/notes/';
  } catch (err) {
    alert(`Error deleting note: ${err.message}`);
    console.error('Error deleting note:', err);
  }
}

function handleDeleted(id) {
  // Redirect to notes list after delete
  window.location.href = '/notes/';
}
</script>

<style scoped>
.note-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

/* Breadcrumb */
.breadcrumb {
  margin-bottom: 2rem;
}

.back-link {
  color: var(--vp-c-brand);
  text-decoration: none;
  font-size: 0.9rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.back-link:hover {
  text-decoration: underline;
}

/* Note container */
.note {
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
  padding: 2rem;
  border: 1px solid var(--vp-c-divider);
}

/* Draft notice */
.draft-notice {
  background: var(--vp-c-warning-soft);
  border: 1px solid var(--vp-c-warning);
  border-radius: 4px;
  padding: 1rem;
  margin-bottom: 2rem;
}

.draft-badge {
  display: inline-block;
  background: var(--vp-c-warning);
  color: white;
  font-size: 0.7rem;
  font-weight: bold;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.draft-text {
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  margin: 0;
}

/* Note header */
.note-header {
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--vp-c-divider);
}

.note-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
  margin: 0 0 1rem 0;
  line-height: 1.2;
}

/* Note metadata - emphasize modified date */
.note-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
  margin-bottom: 0.5rem;
}

.meta-date.modified {
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.meta-date.created {
  color: var(--vp-c-text-3);
  font-size: 0.85rem;
}

.meta-separator {
  color: var(--vp-c-divider);
}

.note-tags {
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

/* Note content - markdown styles */
.note-content {
  color: var(--vp-c-text-1);
  line-height: 1.7;
  font-size: 1rem;
}

/* Markdown body styles to match VitePress */
.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3),
.markdown-body :deep(h4) {
  font-weight: 600;
  line-height: 1.25;
  margin-top: 1.5rem;
  margin-bottom: 1rem;
}

.markdown-body :deep(h1) {
  font-size: 1.75rem;
  border-bottom: 1px solid var(--vp-c-divider);
  padding-bottom: 0.3rem;
}

.markdown-body :deep(h2) {
  font-size: 1.5rem;
}

.markdown-body :deep(h3) {
  font-size: 1.25rem;
}

.markdown-body :deep(p) {
  margin-top: 0;
  margin-bottom: 1rem;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  margin-bottom: 1rem;
  padding-left: 2rem;
}

.markdown-body :deep(li) {
  margin-bottom: 0.25rem;
}

.markdown-body :deep(a) {
  color: var(--vp-c-brand);
  text-decoration: none;
}

.markdown-body :deep(a:hover) {
  text-decoration: underline;
}

.markdown-body :deep(code) {
  background: var(--vp-c-default-soft);
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.9em;
}

.markdown-body :deep(pre) {
  background: var(--vp-c-default-soft);
  padding: 1rem;
  border-radius: 4px;
  overflow-x: auto;
  margin-bottom: 1rem;
}

.markdown-body :deep(pre code) {
  background: none;
  padding: 0;
}

.markdown-body :deep(blockquote) {
  border-left: 4px solid var(--vp-c-divider);
  padding-left: 1rem;
  margin: 1rem 0;
  color: var(--vp-c-text-2);
}

.markdown-body :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 4px;
  margin: 1rem 0;
}

/* Dev controls (dev mode only) */
.dev-controls {
  display: flex;
  gap: 0.5rem;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid var(--vp-c-divider);
}

.control-button {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s ease;
}

.control-button:hover {
  background: var(--vp-c-brand);
  color: white;
  border-color: var(--vp-c-brand);
}

.delete-button:hover {
  background: var(--vp-c-danger);
  border-color: var(--vp-c-danger);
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
  .note-page {
    padding: 1rem 0.5rem;
  }

  .note {
    padding: 1.5rem;
  }

  .note-title {
    font-size: 1.5rem;
  }

  .note-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }

  .meta-separator {
    display: none;
  }

  .markdown-body :deep(h1) {
    font-size: 1.5rem;
  }

  .markdown-body :deep(h2) {
    font-size: 1.25rem;
  }

  .markdown-body :deep(h3) {
    font-size: 1.1rem;
  }

  .editor-modal {
    padding: 1rem;
  }

  .editor-container {
    max-height: 95vh;
  }
}
</style>
