---
title: Social Bookmark Sync
description: Import bookmarks from YouTube, Spotify, Vimeo, and Pinterest
---

<script setup>
import { useDevMode } from '../.vitepress/composables/useDevMode.js'
import SyncManager from '../.vitepress/components/admin/SyncManager.vue'
import ToastContainer from '../.vitepress/components/ToastContainer.vue'

const { isDevMode } = useDevMode()
</script>

# Social Bookmark Sync

<div v-if="!isDevMode" class="warning">
  <p>⚠️ This page is only available in development mode.</p>
  <p>Run <code>npm run dev</code> to access sync features.</p>
</div>

<div v-if="isDevMode">
  <SyncManager />
  <ToastContainer />
</div>

## About

This tool syncs bookmarks and saved items from your connected social media accounts:

- **YouTube**: Imports your liked videos as pins
- **Spotify**: Imports your saved tracks as pins
- **Vimeo**: Imports your liked videos as pins
- **Pinterest**: Imports your saved pins as pins

All imported items:
- Are created as **private** by default
- Include source attribution (platform, URL, ID)
- Are checked for duplicates (won't import the same URL twice)
- Include thumbnails from the source platform

## Setup

OAuth tokens must be configured in `.env`:

```bash
# YouTube
YOUTUBE_CLIENT_ID=your-client-id
YOUTUBE_CLIENT_SECRET=your-client-secret
YOUTUBE_REFRESH_TOKEN=your-refresh-token

# Spotify
SPOTIFY_CLIENT_ID=your-client-id
SPOTIFY_CLIENT_SECRET=your-client-secret
SPOTIFY_REFRESH_TOKEN=your-refresh-token

# Vimeo
VIMEO_ACCESS_TOKEN=your-access-token

# Pinterest
PINTEREST_APP_ID=your-app-id
PINTEREST_ACCESS_TOKEN=your-access-token
```

## CLI Alternative

You can also run sync scripts from the command line:

```bash
# Sync individual platforms
node scripts/sync-youtube.js
node scripts/sync-spotify.js
node scripts/sync-vimeo.js
node scripts/sync-pinterest.js

# Sync all platforms
node scripts/sync-all.js

# Dry run (don't save to database)
node scripts/sync-youtube.js --dry-run
```

<style scoped>
.warning {
  background: #fef3c7;
  border-left: 4px solid #f59e0b;
  padding: 16px;
  margin: 24px 0;
  border-radius: 4px;
}

.warning p {
  margin: 8px 0;
}

.warning code {
  background: #fbbf24;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: monospace;
}
</style>
