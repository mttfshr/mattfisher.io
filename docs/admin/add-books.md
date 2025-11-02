---
title: Add Books
description: Manually add books to your pin collection
---

<script setup>
import { useDevMode } from '../.vitepress/composables/useDevMode.js'
import ManualPinCreator from '../.vitepress/components/admin/ManualPinCreator.vue'
import ToastContainer from '../.vitepress/components/ToastContainer.vue'

const { isDevMode } = useDevMode()
</script>

# Add Books

<div v-if="!isDevMode" class="warning">
  <p>⚠️ This page is only available in development mode.</p>
  <p>Run <code>npm run dev</code> to access this feature.</p>
</div>

<div v-if="isDevMode">
  <ManualPinCreator />
  <ToastContainer />
</div>

## How It Works

This tool allows you to manually add books to your pin collection:

1. **Search for a book** using ISBN or title
2. **Select the book** from search results
3. **Add details** like reading status, rating, notes
4. **Create the pin** - it will be added to your collection

All book metadata (cover art, author, publisher, etc.) is automatically fetched from the Open Library API.

## Book Metadata

Books are stored as pins with structured metadata:

```json
{
  "type": "pin",
  "source_platform": "book",
  "data": {
    "book": {
      "isbn": "9780142437247",
      "authors": ["Charles Petzold"],
      "publisher": "Penguin Books",
      "publishDate": "2000",
      "subjects": ["Computer science", "Programming"],
      "status": "read|reading|want-to-read",
      "rating": 5,
      "notes": "Your thoughts...",
      "dateRead": "2025-01-15"
    }
  }
}
```

## Future Enhancements

This same pattern can be extended to other structured data types:
- **Movies/TV** - Search by title, add watch status and rating
- **Music Albums** - Search by artist/album, add listening notes
- **Podcasts** - Add episodes with timestamps
- **Places** - Add locations you've visited with photos
- **Recipes** - Add recipes with ingredients and instructions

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
