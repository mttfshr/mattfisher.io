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
  margin-top: 3rem;
  padding: 2rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.metadata-content {
  max-width: 100%;
}

.metadata-section {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--vp-c-divider);
}

.metadata-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.item-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
  margin: 0;
  line-height: 1.3;
}

.type-badge {
  display: inline-block;
  padding: 0.5rem 1rem;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand);
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: capitalize;
}

.section-label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--vp-c-text-2);
  margin: 0 0 0.75rem 0;
}

.description-text {
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--vp-c-text-1);
  margin: 0;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag-chip {
  display: inline-block;
  padding: 0.5rem 1rem;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
  border-radius: 6px;
  font-size: 0.875rem;
  text-decoration: none;
  transition: all 0.2s ease;
}

.tag-chip:hover {
  background: var(--vp-c-brand);
  color: white;
  transform: translateY(-1px);
}

.dates-container {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.date-item {
  display: flex;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.date-label {
  color: var(--vp-c-text-2);
  font-weight: 500;
}

.date-value {
  color: var(--vp-c-text-1);
}

.source-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: var(--vp-c-brand);
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.95rem;
  transition: all 0.2s ease;
}

.source-link:hover {
  background: var(--vp-c-brand-dark);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.link-icon {
  flex-shrink: 0;
}

.source-domain {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
}

.collections-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.collection-chip {
  display: inline-block;
  padding: 0.5rem 1rem;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand);
  border: 1px solid var(--vp-c-brand);
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.2s ease;
}

.collection-chip:hover {
  background: var(--vp-c-brand);
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Expand animation */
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

@media (max-width: 768px) {
  .metadata-card {
    padding: 1.5rem;
    margin-top: 2rem;
  }

  .item-title {
    font-size: 1.25rem;
  }
}
</style>
