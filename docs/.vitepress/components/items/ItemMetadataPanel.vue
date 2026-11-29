<template>
  <transition name="metadata-expand">
    <div v-if="isVisible" class="metadata-card">
      <!-- Panel content -->
      <div class="metadata-content">
          <!-- Title -->
          <div class="metadata-section">
            <h2 class="item-title">{{ item.title }}</h2>
          </div>

          <!-- Type badge -->
          <div class="metadata-section">
            <span class="type-badge">
              {{ formatType(item.type) }}
            </span>
          </div>

          <!-- Description -->
          <div v-if="item.description || item.data.description" class="metadata-section">
            <h3 class="section-label">Description</h3>
            <p class="description-text">{{ item.description || item.data.description }}</p>
          </div>

          <!-- Tags -->
          <div v-if="item.data.tags && item.data.tags.length > 0" class="metadata-section">
            <h3 class="section-label">Tags</h3>
            <div class="tags-container">
              <a
                v-for="tag in item.data.tags"
                :key="tag"
                :href="getTagUrl(tag)"
                class="tag-chip"
              >
                {{ tag }}
              </a>
            </div>
          </div>

          <!-- Dates -->
          <div class="metadata-section">
            <h3 class="section-label">Dates</h3>
            <div class="dates-container">
              <div class="date-item">
                <span class="date-label">Created:</span>
                <time :datetime="item.created_at" class="date-value">
                  {{ formatDate(item.created_at) }}
                </time>
              </div>
              <div v-if="item.updated_at && item.updated_at !== item.created_at" class="date-item">
                <span class="date-label">Updated:</span>
                <time :datetime="item.updated_at" class="date-value">
                  {{ formatDate(item.updated_at) }}
                </time>
              </div>
            </div>
          </div>

          <!-- Source URL (for external items like pins) -->
          <div v-if="item.data.url" class="metadata-section">
            <h3 class="section-label">Source</h3>
            <a
              :href="item.data.url"
              target="_blank"
              rel="noopener noreferrer"
              class="source-link"
            >
              <ExternalLink :size="16" class="link-icon" />
              Visit Original
            </a>
            <p v-if="item.data.domain" class="source-domain">
              {{ item.data.domain }}
            </p>
          </div>

          <!-- Collections -->
          <div v-if="collections.length > 0" class="metadata-section">
            <h3 class="section-label">Part of Collections</h3>
            <div class="collections-container">
              <a
                v-for="collection in collections"
                :key="collection.slug"
                :href="`/collections/${collection.slug}`"
                class="collection-chip"
              >
                {{ collection.name }}
              </a>
            </div>
          </div>
        </div>
    </div>
  </transition>
</template>

<script setup>
import { ExternalLink } from 'lucide-vue-next';

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  isVisible: {
    type: Boolean,
    default: false
  },
  collections: {
    type: Array,
    default: () => []
  }
});

function formatType(type) {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function getTagUrl(tag) {
  return '/tags/' + encodeURIComponent(tag);
}
</script>

<style scoped>
.metadata-card {
  margin-top: 2rem;
  padding: 0.25rem 0 0;
  max-width: 560px;
  font-size: var(--text-dense, 0.875rem);
  line-height: 1.5;
}

.metadata-content { display: flex; flex-direction: column; }

.metadata-section {
  display: grid;
  grid-template-columns: 5.5rem 1fr;
  gap: 0 0.75rem;
  padding: 0.45rem 0;
  border-bottom: 1px solid var(--vibrant-line);
}

.metadata-section:first-child { border-top: 1px solid var(--vibrant-line); }

.item-title { font-size: 0.875rem; font-weight: 500; margin: 0; grid-column: 1 / -1; color: var(--vibrant-text-primary); }
.type-badge { grid-column: 2; justify-self: start; padding: 0 0.45rem; border: 1px solid var(--vibrant-line); border-radius: 9px; color: var(--vibrant-text-tertiary); font-size: 0.6875rem; }
.section-label { margin: 0; padding-top: 0.1rem; font-size: 0.75rem; font-weight: 400; color: var(--vibrant-text-tertiary); text-transform: none; letter-spacing: 0; }
.description-text { margin: 0; color: var(--vibrant-text-secondary); overflow-wrap: anywhere; }

.tags-container, .collections-container { display: flex; flex-wrap: wrap; gap: 0.3rem; }
.tag-chip, .collection-chip {
  padding: 0 0.45rem; border-radius: 9px; font-size: 0.6875rem; line-height: 1.6; text-decoration: none;
  color: var(--vibrant-cyan); background: color-mix(in srgb, var(--vibrant-cyan) 10%, transparent); border: 0;
}
.tag-chip:hover, .collection-chip:hover { background: color-mix(in srgb, var(--vibrant-cyan) 18%, transparent); }

.dates-container { display: flex; flex-direction: column; gap: 0.1rem; }
.date-item { display: flex; gap: 0.5rem; }
.date-label { color: var(--vibrant-text-tertiary); font-size: 0.75rem; }
.date-value { color: var(--vibrant-text-secondary); }

.source-link { display: inline-flex; align-items: center; gap: 0.35rem; color: var(--vibrant-link); text-decoration: none; }
.source-link:hover { text-decoration: underline; }
.link-icon { flex-shrink: 0; }
.source-domain { margin: 0.1rem 0 0; font-size: 0.75rem; color: var(--vibrant-text-tertiary); grid-column: 2; }

.metadata-expand-enter-active,
.metadata-expand-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}

.metadata-expand-enter-from,
.metadata-expand-leave-to {
  opacity: 0;
  max-height: 0;
  margin-top: 0;
  padding-top: 0;
  padding-bottom: 0;
}

.metadata-expand-enter-to,
.metadata-expand-leave-from {
  opacity: 1;
  max-height: 2000px;
}
</style>
