<template>
  <a :href="`/log/${item.slug}`" class="log-entry-card" :class="{ 'has-image': hasImage }">
    <!-- Image Preview (if available) -->
    <div v-if="hasImage" class="entry-image" :style="{ backgroundImage: `url(${firstImage})` }">
      <!-- Gradient overlay for text readability -->
      <div class="image-overlay"></div>

      <!-- Date badge on image -->
      <time class="entry-date-badge" :datetime="item.created_at">
        {{ formatDate(item.created_at) }}
      </time>
    </div>

    <!-- Text Preview (if no image) -->
    <div v-else class="entry-text-preview">
      <div class="text-gradient"></div>
      <p class="excerpt">{{ textExcerpt }}</p>
    </div>

    <!-- Entry Info -->
    <div class="entry-info">
      <!-- Date (for text-only cards) -->
      <time v-if="!hasImage" class="entry-date" :datetime="item.created_at">
        {{ formatDate(item.created_at) }}
      </time>

      <!-- Title (if available) -->
      <h3 v-if="item.title" class="entry-title">{{ item.title }}</h3>

      <!-- Excerpt (only for image cards) -->
      <p v-if="hasImage && textExcerpt" class="entry-excerpt">
        {{ textExcerpt }}
      </p>

      <!-- Tags -->
      <div v-if="item.data?.tags && item.data.tags.length > 0" class="entry-tags">
        <span v-for="tag in item.data.tags.slice(0, 3)" :key="tag" class="tag">
          {{ tag }}
        </span>
        <span v-if="item.data.tags.length > 3" class="tag-more">
          +{{ item.data.tags.length - 3 }}
        </span>
      </div>

      <!-- Draft badge (dev mode only) -->
      <span v-if="!item.public" class="draft-badge">Draft</span>
    </div>
  </a>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  item: {
    type: Object,
    required: true
    // Expected: { id, slug, title, created_at, public, data: { content, excerpt, tags } }
  }
});

// Extract first image from markdown content
const firstImage = computed(() => {
  const content = props.item.data?.content || props.item.content || '';

  // Match markdown image syntax: ![alt](url)
  const markdownImageMatch = content.match(/!\[.*?\]\((.*?)\)/);
  if (markdownImageMatch) {
    return markdownImageMatch[1];
  }

  // Match HTML img tag: <img src="url">
  const htmlImageMatch = content.match(/<img[^>]+src="([^">]+)"/);
  if (htmlImageMatch) {
    return htmlImageMatch[1];
  }

  // Check for explicit thumbnail in data
  if (props.item.data?.thumbnail) {
    return props.item.data.thumbnail;
  }

  return null;
});

const hasImage = computed(() => !!firstImage.value);

// Generate text excerpt
const textExcerpt = computed(() => {
  // Use explicit excerpt if available
  if (props.item.data?.excerpt) {
    return props.item.data.excerpt;
  }

  // Generate from content
  const content = props.item.data?.content || props.item.content || '';

  // Strip markdown formatting
  const plainText = content
    .replace(/^#+\s+/gm, '') // Remove headings
    .replace(/!\[.*?\]\(.*?\)/g, '') // Remove images
    .replace(/\[(.+?)\]\(.+?\)/g, '$1') // Remove links, keep text
    .replace(/\*\*(.+?)\*\*/g, '$1') // Remove bold
    .replace(/\*(.+?)\*/g, '$1') // Remove italic
    .replace(/`(.+?)`/g, '$1') // Remove code
    .replace(/<[^>]+>/g, '') // Remove HTML tags
    .trim();

  // Return first 150 chars
  return plainText.length > 150
    ? plainText.substring(0, 150) + '...'
    : plainText;
});

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}
</script>

<style scoped>
.log-entry-card {
  display: block;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
  text-decoration: none;
  transition: all 0.2s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.log-entry-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-color: var(--vp-c-brand);
}

/* Image Preview */
.entry-image {
  position: relative;
  width: 100%;
  padding-top: 56.25%; /* 16:9 aspect ratio */
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 50%);
}

.entry-date-badge {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  padding: 0.375rem 0.75rem;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  color: white;
  font-size: 0.75rem;
  font-weight: 500;
  border-radius: 4px;
  z-index: 1;
}

/* Text Preview (no image fallback) */
.entry-text-preview {
  position: relative;
  width: 100%;
  padding: 2rem 1.5rem;
  background: var(--vp-c-bg-mute);
  min-height: 180px;
  display: flex;
  align-items: center;
  overflow: hidden;
}

.text-gradient {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 50%;
  background: linear-gradient(180deg, rgba(0,0,0,0) 0%, var(--vp-c-bg-mute) 100%);
}

.excerpt {
  position: relative;
  z-index: 1;
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  margin: 0;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
}

/* Entry Info */
.entry-info {
  padding: 1rem;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  position: relative;
}

.entry-date {
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
  font-weight: 500;
}

.entry-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
  line-height: 1.4;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.entry-excerpt {
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--vp-c-text-2);
  margin: 0;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* Tags */
.entry-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-top: auto;
}

.tag {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  border-radius: 4px;
  white-space: nowrap;
}

.tag-more {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  color: var(--vp-c-text-3);
  font-weight: 500;
}

/* Draft Badge */
.draft-badge {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  padding: 0.25rem 0.5rem;
  background: var(--vp-c-warning);
  color: white;
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  border-radius: 4px;
}

/* Responsive */
@media (max-width: 768px) {
  .entry-text-preview {
    min-height: 140px;
    padding: 1.5rem 1rem;
  }

  .excerpt {
    font-size: 0.875rem;
    -webkit-line-clamp: 4;
  }

  .entry-title {
    font-size: 1rem;
  }

  .entry-excerpt {
    font-size: 0.8125rem;
  }
}
</style>
