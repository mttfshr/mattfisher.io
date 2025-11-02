---
title: Quick Pin Creator
description: Instantly create pins from ISBNs, IMDb IDs, URLs, and more
---

<script setup>
import { isDevMode } from '../.vitepress/composables/useDevMode.js'
import QuickPinCreator from '../.vitepress/components/admin/QuickPinCreator.vue'
import ToastContainer from '../.vitepress/components/ToastContainer.vue'

const devMode = isDevMode()
</script>

# Quick Pin Creator

<div v-if="!devMode" class="warning">
  <p>⚠️ This page is only available in development mode.</p>
  <p>Run <code>npm run dev</code> to access this feature.</p>
</div>

<div v-if="devMode">
  <QuickPinCreator />
  <ToastContainer />
</div>

## How It Works

The Quick Pin Creator uses universal input detection to automatically identify what you're trying to add:

1. **Paste an identifier** - ISBN, IMDb ID, TMDB ID, GitHub repo, or URL
2. **Auto-detection** - The system detects what type of identifier it is
3. **Metadata fetching** - Automatically fetches cover art, titles, and metadata
4. **Pin creation** - Creates the pin instantly in your database

## Supported Input Types

### Books (ISBN)
- **Format**: 10 or 13 digits (with or without hyphens)
- **Examples**: `9780142437247`, `978-0-14-243724-7`, `0142437247`
- **Data Source**: Open Library API (free, no auth required)
- **Metadata**: Cover art, title, author, publisher, subjects

### Movies (IMDb ID)
- **Format**: `tt` followed by 7+ digits
- **Examples**: `tt0111161`, `https://www.imdb.com/title/tt0111161/`
- **Data Source**: TMDB API (requires API key)
- **Metadata**: Poster, title, director, cast, genres, ratings

### Movies (TMDB ID)
- **Format**: `tmdb:` or `tmdb/` followed by numeric ID
- **Examples**: `tmdb:278`, `tmdb/278`
- **Data Source**: TMDB API (requires API key)
- **Metadata**: Same as IMDb

### GitHub Repositories
- **Format**: `owner/repo` or GitHub URL
- **Examples**: `facebook/react`, `https://github.com/facebook/react`
- **Status**: Detected but not yet implemented
- **Future**: Will fetch repo metadata, stars, description

### Generic URLs
- **Format**: Any valid HTTP/HTTPS URL
- **Examples**: `https://example.com/article`
- **Status**: Detected but not yet implemented
- **Future**: Will create basic bookmark pins

## Setup Requirements

### Books (Open Library)
No setup required! Open Library API is completely free and open.

### Movies (TMDB)
Add TMDB API key to your `.env` file:

```bash
TMDB_API_KEY=your_api_key_here
```

Get your free API key from: https://www.themoviedb.org/settings/api

## Pin Data Structure

All pins are stored with structured metadata:

### Book Pin
```json
{
  "type": "pin",
  "source_platform": "book",
  "data": {
    "thumbnail": "https://covers.openlibrary.org/...",
    "tags": ["book", "read", "subject1", "author-name"],
    "book": {
      "isbn": "9780142437247",
      "authors": ["Author Name"],
      "publisher": "Publisher",
      "publishDate": "2000",
      "subjects": ["Subject 1", "Subject 2"]
    }
  }
}
```

### Movie Pin
```json
{
  "type": "pin",
  "source_platform": "movie",
  "data": {
    "thumbnail": "https://image.tmdb.org/t/p/w500/...",
    "tags": ["movie", "watched", "drama", "director-name"],
    "movie": {
      "tmdbId": 278,
      "imdbId": "tt0111161",
      "director": "Director Name",
      "cast": ["Actor 1", "Actor 2"],
      "genres": ["Drama", "Crime"],
      "runtime": 142,
      "releaseDate": "1994-09-23"
    }
  }
}
```

## Future Enhancements

The universal input detection can be extended to support:

- **Spotify URLs** - Music albums and playlists
- **YouTube URLs** - Videos and channels
- **Article URLs** - Extract title, description, Open Graph data
- **Twitter/X URLs** - Save tweets with metadata
- **Podcast RSS** - Add podcast episodes
- **Place names** - Geographic locations
- **Recipe URLs** - Food and cooking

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
