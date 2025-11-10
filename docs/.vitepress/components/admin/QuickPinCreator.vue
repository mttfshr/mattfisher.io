<template>
  <div class="quick-pin-creator">
    <h2>Quick Pin Creator</h2>
    <p class="description">
      Paste an ISBN, IMDb ID, URL, or other identifier to instantly create a pin with metadata.
    </p>

    <!-- Single Input Field -->
    <div class="input-section">
      <div class="input-group">
        <input
          v-model="inputValue"
          type="text"
          placeholder="Paste ISBN, IMDb ID, URL, or identifier..."
          @keyup.enter="createPin"
          class="main-input"
          :disabled="isCreating"
        />
        <button
          @click="createPin"
          :disabled="!inputValue.trim() || isCreating"
          class="btn-create"
        >
          {{ isCreating ? 'Creating...' : 'Create Pin' }}
        </button>
      </div>

      <!-- Detected Type Indicator -->
      <div v-if="detectedType" class="detected-type">
        <span class="type-badge" :class="detectedType.platform">
          {{ detectedType.label }}
        </span>
        <span class="type-desc">{{ detectedType.description }}</span>
      </div>
    </div>

    <!-- Examples -->
    <div class="examples">
      <h3>Supported Formats</h3>
      <div class="examples-grid">
        <div class="example-card">
          <div class="example-icon">
            <BookMarked :size="24" />
          </div>
          <div class="example-title">Books (ISBN)</div>
          <code>9780142437247</code>
        </div>
        <div class="example-card">
          <div class="example-icon">
            <Film :size="24" />
          </div>
          <div class="example-title">Movies (IMDb)</div>
          <code>tt0111161</code>
        </div>
        <div class="example-card">
          <div class="example-icon">
            <Film :size="24" />
          </div>
          <div class="example-title">Movies (TMDB)</div>
          <code>tmdb:278</code>
        </div>
        <div class="example-card">
          <div class="example-icon">
            <Link :size="24" />
          </div>
          <div class="example-title">Web URLs</div>
          <code>https://example.com</code>
        </div>
        <div class="example-card">
          <div class="example-icon">
            <Star :size="24" />
          </div>
          <div class="example-title">GitHub Repos</div>
          <code>facebook/react</code>
        </div>
      </div>
    </div>

    <!-- Recent Pins -->
    <div v-if="recentPins.length > 0" class="recent-pins">
      <h3>Recently Created</h3>
      <div class="pins-list">
        <div
          v-for="pin in recentPins"
          :key="pin.id"
          class="pin-item"
        >
          <div v-if="pin.thumbnail" class="pin-thumbnail">
            <img :src="pin.thumbnail" :alt="pin.title" />
          </div>
          <div v-else class="pin-thumbnail placeholder">
            <component :is="getPlatformIcon(pin.platform)" :size="20" />
          </div>
          <div class="pin-info">
            <h4>{{ pin.title }}</h4>
            <p class="pin-meta">
              <span class="platform-tag" :class="pin.platform">
                {{ pin.platform }}
              </span>
              <span class="time-ago">{{ pin.timeAgo }}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useToast } from '../../composables/useToast.js'
import { BookMarked, Film, Link, Star } from 'lucide-vue-next'
import { getPlatformIcon } from '../../utils/iconRegistry.js'

const { success, error, info } = useToast()

const inputValue = ref('')
const isCreating = ref(false)
const recentPins = ref([])

// Type detection labels
const typeLabels = {
  isbn: { label: 'Book (ISBN)', description: 'Will fetch book metadata from Open Library', platform: 'book' },
  imdb: { label: 'Movie (IMDb)', description: 'Will fetch movie metadata from TMDB', platform: 'movie' },
  tmdb: { label: 'Movie (TMDB)', description: 'Will fetch movie metadata from TMDB', platform: 'movie' },
  github_repo: { label: 'GitHub Repo', description: 'Will fetch repository metadata', platform: 'github' },
  youtube_url: { label: 'YouTube Video', description: 'Will fetch video metadata', platform: 'youtube' },
  url: { label: 'Web URL', description: 'Will create a generic bookmark pin', platform: 'generic' },
  unknown: { label: 'Unknown', description: 'Unable to detect identifier type', platform: 'unknown' }
}

// Detect type as user types
const detectedType = computed(() => {
  const trimmed = inputValue.value.trim()
  if (!trimmed) return null

  // Simple client-side detection (mirrors server-side logic)
  if (/^(\d{10}|\d{13})$/.test(trimmed.replace(/[-\s]/g, ''))) {
    return typeLabels.isbn
  }
  if (/tt\d{7,}/.test(trimmed)) {
    return typeLabels.imdb
  }
  if (/^tmdb[:/]\d+$/i.test(trimmed)) {
    return typeLabels.tmdb
  }
  if (trimmed.includes('github.com') || /^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return typeLabels.github_repo
  }
  if (trimmed.includes('youtube.com') || trimmed.includes('youtu.be')) {
    return typeLabels.youtube_url
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return typeLabels.url
  }

  return null
})

async function createPin() {
  if (!inputValue.value.trim()) return

  isCreating.value = true

  try {
    const response = await fetch('/api/pins/quick-create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input: inputValue.value.trim()
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to create pin')
    }

    success(`Created pin: "${data.pin.title}"`)

    // Add to recent pins
    recentPins.value.unshift({
      id: data.pin.id,
      title: data.pin.title,
      platform: data.parsedInput.platform,
      thumbnail: data.pin.data.thumbnail,
      timeAgo: 'Just now'
    })

    // Keep only last 5
    if (recentPins.value.length > 5) {
      recentPins.value = recentPins.value.slice(0, 5)
    }

    // Clear input
    inputValue.value = ''
  } catch (err) {
    error(`Failed to create pin: ${err.message}`)
  } finally {
    isCreating.value = false
  }
}

</script>

<style scoped>
.quick-pin-creator {
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 16px;
}

h2 {
  font-size: 28px;
  margin: 0 0 12px 0;
  color: #1f2937;
}

.description {
  color: #6b7280;
  margin: 0 0 32px 0;
  font-size: 16px;
}

.input-section {
  margin-bottom: 48px;
}

.input-group {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.main-input {
  flex: 1;
  padding: 16px 20px;
  border: 2px solid #d1d5db;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.2s;
}

.main-input:focus {
  outline: none;
  border-color: #4a90e2;
}

.main-input:disabled {
  background: #f3f4f6;
  cursor: not-allowed;
}

.btn-create {
  padding: 16px 32px;
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.2s;
}

.btn-create:hover:not(:disabled) {
  background: #357abd;
}

.btn-create:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.detected-type {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #f0f9ff;
  border-left: 3px solid #4a90e2;
  border-radius: 4px;
}

.type-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
  background: #4a90e2;
  color: white;
}

.type-badge.book {
  background: #8b5cf6;
}

.type-badge.movie {
  background: #ef4444;
}

.type-badge.github {
  background: #1f2937;
}

.type-badge.youtube {
  background: #dc2626;
}

.type-desc {
  color: #374151;
  font-size: 14px;
}

.examples {
  margin-bottom: 48px;
}

.examples h3 {
  font-size: 18px;
  margin: 0 0 16px 0;
  color: #374151;
}

.examples-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
}

.example-card {
  padding: 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  text-align: center;
}

.example-icon {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 32px;
  margin-bottom: 8px;
  color: #374151;
}

.example-title {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
}

.example-card code {
  display: block;
  padding: 6px 8px;
  background: #f3f4f6;
  border-radius: 4px;
  font-size: 12px;
  color: #1f2937;
  word-break: break-all;
}

.recent-pins {
  margin-top: 48px;
}

.recent-pins h3 {
  font-size: 18px;
  margin: 0 0 16px 0;
  color: #374151;
}

.pins-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pin-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  transition: all 0.2s;
}

.pin-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.pin-thumbnail {
  width: 60px;
  height: 60px;
  flex-shrink: 0;
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pin-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pin-thumbnail.placeholder {
  background: #f3f4f6;
  color: #6b7280;
}

.pin-info {
  flex: 1;
  min-width: 0;
}

.pin-info h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: #1f2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pin-meta {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
}

.platform-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  background: #e5e7eb;
  color: #374151;
}

.platform-tag.book {
  background: #ede9fe;
  color: #6b21a8;
}

.platform-tag.movie {
  background: #fee2e2;
  color: #991b1b;
}

.platform-tag.github {
  background: #f3f4f6;
  color: #1f2937;
}

.time-ago {
  color: #9ca3af;
}
</style>
