<template>
  <div class="sync-manager">
    <h2>Social Bookmark Sync</h2>
    <p class="description">
      Import bookmarks and saved items from your connected social media accounts.
    </p>

    <!-- Sync All Button -->
    <div class="sync-all-section">
      <button
        class="btn-primary btn-large"
        @click="syncAll"
        :disabled="isSyncing"
      >
        <RefreshCw :size="20" class="icon" />
        Sync All Platforms
      </button>
    </div>

    <!-- Platform Cards -->
    <div class="platforms-grid">
      <!-- YouTube -->
      <div class="platform-card">
        <div class="platform-header">
          <div class="platform-info">
            <div class="platform-icon youtube">
              <Play :size="24" />
            </div>
            <div>
              <h3>YouTube</h3>
              <p class="platform-desc">Liked videos</p>
            </div>
          </div>
          <span v-if="syncStatus.youtube === 'syncing'" class="spinner"></span>
          <Check v-else-if="syncStatus.youtube === 'success'" :size="20" class="status-icon success" />
          <X v-else-if="syncStatus.youtube === 'error'" :size="20" class="status-icon error" />
        </div>

        <div v-if="syncResults.youtube" class="sync-result">
          <p class="result-text">{{ syncResults.youtube }}</p>
          <p v-if="lastSync.youtube" class="last-sync">
            Last synced: {{ formatTime(lastSync.youtube) }}
          </p>
        </div>

        <button
          class="btn-sync"
          @click="syncPlatform('youtube')"
          :disabled="syncStatus.youtube === 'syncing'"
        >
          {{ syncStatus.youtube === 'syncing' ? 'Syncing...' : 'Sync Now' }}
        </button>
      </div>

      <!-- Spotify -->
      <div class="platform-card">
        <div class="platform-header">
          <div class="platform-info">
            <div class="platform-icon spotify">
              <Music :size="24" />
            </div>
            <div>
              <h3>Spotify</h3>
              <p class="platform-desc">Saved tracks</p>
            </div>
          </div>
          <span v-if="syncStatus.spotify === 'syncing'" class="spinner"></span>
          <Check v-else-if="syncStatus.spotify === 'success'" :size="20" class="status-icon success" />
          <X v-else-if="syncStatus.spotify === 'error'" :size="20" class="status-icon error" />
        </div>

        <div v-if="syncResults.spotify" class="sync-result">
          <p class="result-text">{{ syncResults.spotify }}</p>
          <p v-if="lastSync.spotify" class="last-sync">
            Last synced: {{ formatTime(lastSync.spotify) }}
          </p>
        </div>

        <button
          class="btn-sync"
          @click="syncPlatform('spotify')"
          :disabled="syncStatus.spotify === 'syncing'"
        >
          {{ syncStatus.spotify === 'syncing' ? 'Syncing...' : 'Sync Now' }}
        </button>
      </div>

      <!-- Vimeo -->
      <div class="platform-card">
        <div class="platform-header">
          <div class="platform-info">
            <div class="platform-icon vimeo">
              <Film :size="24" />
            </div>
            <div>
              <h3>Vimeo</h3>
              <p class="platform-desc">Liked videos</p>
            </div>
          </div>
          <span v-if="syncStatus.vimeo === 'syncing'" class="spinner"></span>
          <Check v-else-if="syncStatus.vimeo === 'success'" :size="20" class="status-icon success" />
          <X v-else-if="syncStatus.vimeo === 'error'" :size="20" class="status-icon error" />
        </div>

        <div v-if="syncResults.vimeo" class="sync-result">
          <p class="result-text">{{ syncResults.vimeo }}</p>
          <p v-if="lastSync.vimeo" class="last-sync">
            Last synced: {{ formatTime(lastSync.vimeo) }}
          </p>
        </div>

        <button
          class="btn-sync"
          @click="syncPlatform('vimeo')"
          :disabled="syncStatus.vimeo === 'syncing'"
        >
          {{ syncStatus.vimeo === 'syncing' ? 'Syncing...' : 'Sync Now' }}
        </button>
      </div>

      <!-- Pinterest -->
      <div class="platform-card">
        <div class="platform-header">
          <div class="platform-info">
            <div class="platform-icon pinterest">
              <Pin :size="24" />
            </div>
            <div>
              <h3>Pinterest</h3>
              <p class="platform-desc">Saved pins</p>
            </div>
          </div>
          <span v-if="syncStatus.pinterest === 'syncing'" class="spinner"></span>
          <Check v-else-if="syncStatus.pinterest === 'success'" :size="20" class="status-icon success" />
          <X v-else-if="syncStatus.pinterest === 'error'" :size="20" class="status-icon error" />
        </div>

        <div v-if="syncResults.pinterest" class="sync-result">
          <p class="result-text">{{ syncResults.pinterest }}</p>
          <p v-if="lastSync.pinterest" class="last-sync">
            Last synced: {{ formatTime(lastSync.pinterest) }}
          </p>
        </div>

        <button
          class="btn-sync"
          @click="syncPlatform('pinterest')"
          :disabled="syncStatus.pinterest === 'syncing'"
        >
          {{ syncStatus.pinterest === 'syncing' ? 'Syncing...' : 'Sync Now' }}
        </button>
      </div>

      <!-- GitHub -->
      <div class="platform-card">
        <div class="platform-header">
          <div class="platform-info">
            <div class="platform-icon github">
              <Star :size="24" />
            </div>
            <div>
              <h3>GitHub</h3>
              <p class="platform-desc">Starred repos</p>
            </div>
          </div>
          <span v-if="syncStatus.github === 'syncing'" class="spinner"></span>
          <Check v-else-if="syncStatus.github === 'success'" :size="20" class="status-icon success" />
          <X v-else-if="syncStatus.github === 'error'" :size="20" class="status-icon error" />
        </div>

        <div v-if="syncResults.github" class="sync-result">
          <p class="result-text">{{ syncResults.github }}</p>
          <p v-if="lastSync.github" class="last-sync">
            Last synced: {{ formatTime(lastSync.github) }}
          </p>
        </div>

        <button
          class="btn-sync"
          @click="syncPlatform('github')"
          :disabled="syncStatus.github === 'syncing'"
        >
          {{ syncStatus.github === 'syncing' ? 'Syncing...' : 'Sync Now' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useToast } from '../../composables/useToast.js'
import { Music, Film, Pin, Star, Play, RefreshCw, Check, X } from 'lucide-vue-next'

const { success, error, info } = useToast()

const platforms = ['youtube', 'spotify', 'vimeo', 'pinterest', 'github']

const syncStatus = reactive({
  youtube: 'idle',
  spotify: 'idle',
  vimeo: 'idle',
  pinterest: 'idle',
  github: 'idle'
})

const syncResults = reactive({
  youtube: null,
  spotify: null,
  vimeo: null,
  pinterest: null,
  github: null
})

const lastSync = reactive({
  youtube: null,
  spotify: null,
  vimeo: null,
  pinterest: null,
  github: null
})

const isSyncing = computed(() => {
  return Object.values(syncStatus).some(status => status === 'syncing')
})

async function syncPlatform(platform) {
  syncStatus[platform] = 'syncing'
  syncResults[platform] = null

  try {
    const response = await fetch(`/api/sync/${platform}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    const data = await response.json()

    if (data.success) {
      syncStatus[platform] = 'success'
      lastSync[platform] = data.timestamp

      // Parse output for summary
      const output = data.output || ''
      const newPinsMatch = output.match(/New pins: (\d+)/)
      const duplicatesMatch = output.match(/Duplicates skipped: (\d+)/)
      const errorsMatch = output.match(/Errors: (\d+)/)

      const newPins = newPinsMatch ? parseInt(newPinsMatch[1]) : 0
      const duplicates = duplicatesMatch ? parseInt(duplicatesMatch[1]) : 0
      const errors = errorsMatch ? parseInt(errorsMatch[1]) : 0

      syncResults[platform] = `${newPins} new pins, ${duplicates} skipped${errors > 0 ? `, ${errors} errors` : ''}`

      success(`${platform.charAt(0).toUpperCase() + platform.slice(1)} sync complete! ${newPins} new pins imported.`)
    } else {
      syncStatus[platform] = 'error'
      syncResults[platform] = data.error || 'Sync failed'
      error(`${platform.charAt(0).toUpperCase() + platform.slice(1)} sync failed: ${data.error}`)
    }
  } catch (err) {
    syncStatus[platform] = 'error'
    syncResults[platform] = err.message
    error(`${platform.charAt(0).toUpperCase() + platform.slice(1)} sync error: ${err.message}`)
  }

  // Reset status after 5 seconds
  setTimeout(() => {
    if (syncStatus[platform] !== 'syncing') {
      syncStatus[platform] = 'idle'
    }
  }, 5000)
}

async function syncAll() {
  info('Starting sync for all platforms...')

  try {
    const response = await fetch('/api/sync/all', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    const data = await response.json()

    // Update all platform statuses
    platforms.forEach(platform => {
      syncStatus[platform] = 'syncing'
    })

    if (data.success) {
      platforms.forEach(platform => {
        syncStatus[platform] = 'success'
        lastSync[platform] = data.timestamp
      })

      success('All platforms synced successfully!')
    } else {
      platforms.forEach(platform => {
        syncStatus[platform] = 'error'
      })
      error(`Sync failed: ${data.error}`)
    }
  } catch (err) {
    platforms.forEach(platform => {
      syncStatus[platform] = 'error'
    })
    error(`Sync error: ${err.message}`)
  }

  // Reset statuses after 5 seconds
  setTimeout(() => {
    platforms.forEach(platform => {
      if (syncStatus[platform] !== 'syncing') {
        syncStatus[platform] = 'idle'
      }
    })
  }, 5000)
}

function formatTime(timestamp) {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return date.toLocaleString()
}
</script>

<style scoped>
.sync-manager {
  max-width: 1200px;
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

.sync-all-section {
  margin-bottom: 32px;
  text-align: center;
}

.btn-primary {
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: background 0.2s;
}

.btn-primary:hover:not(:disabled) {
  background: #357abd;
}

.btn-primary:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.btn-large {
  padding: 16px 32px;
  font-size: 18px;
}

.icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.platforms-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

.platform-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 24px;
  transition: box-shadow 0.2s;
}

.platform-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.platform-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.platform-info {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.platform-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: #f3f4f6;
}

.platform-icon.youtube {
  background: #fee;
}

.platform-icon.spotify {
  background: #efe;
}

.platform-icon.vimeo {
  background: #eef;
}

.platform-icon.pinterest {
  background: #fee;
}

.platform-icon.github {
  background: #f5f5f5;
}

.platform-card h3 {
  margin: 0;
  font-size: 18px;
  color: #1f2937;
}

.platform-desc {
  margin: 4px 0 0 0;
  font-size: 14px;
  color: #6b7280;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #4a90e2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.status-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.status-icon.success {
  color: #10b981;
}

.status-icon.error {
  color: #ef4444;
}

.sync-result {
  margin-bottom: 16px;
  padding: 12px;
  background: #f9fafb;
  border-radius: 6px;
}

.result-text {
  margin: 0;
  font-size: 14px;
  color: #374151;
}

.last-sync {
  margin: 8px 0 0 0;
  font-size: 12px;
  color: #9ca3af;
}

.btn-sync {
  width: 100%;
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-sync:hover:not(:disabled) {
  background: #e5e7eb;
  border-color: #9ca3af;
}

.btn-sync:disabled {
  background: #f9fafb;
  color: #9ca3af;
  cursor: not-allowed;
}
</style>
