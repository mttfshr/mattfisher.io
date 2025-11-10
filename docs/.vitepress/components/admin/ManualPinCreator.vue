<template>
  <div class="manual-pin-creator">
    <h2>Add Books Manually</h2>
    <p class="description">
      Search for books by ISBN or title and add them to your collection.
    </p>

    <!-- Search Form -->
    <div class="search-form">
      <div class="search-tabs">
        <button
          :class="{ active: searchMode === 'isbn' }"
          @click="searchMode = 'isbn'"
        >
          Search by ISBN
        </button>
        <button
          :class="{ active: searchMode === 'title' }"
          @click="searchMode = 'title'"
        >
          Search by Title
        </button>
      </div>

      <!-- ISBN Search -->
      <div v-if="searchMode === 'isbn'" class="search-input-group">
        <input
          v-model="isbnInput"
          type="text"
          placeholder="Enter ISBN (e.g., 9780142437247)"
          @keyup.enter="searchBook"
          class="search-input"
        />
        <button @click="searchBook" :disabled="isSearching" class="btn-search">
          {{ isSearching ? 'Searching...' : 'Search' }}
        </button>
      </div>

      <!-- Title Search -->
      <div v-if="searchMode === 'title'" class="search-input-group">
        <input
          v-model="titleInput"
          type="text"
          placeholder="Book title"
          class="search-input"
        />
        <input
          v-model="authorInput"
          type="text"
          placeholder="Author (optional)"
          class="search-input"
        />
        <button @click="searchBook" :disabled="isSearching" class="btn-search">
          {{ isSearching ? 'Searching...' : 'Search' }}
        </button>
      </div>
    </div>

    <!-- Search Results -->
    <div v-if="searchResults.length > 0" class="search-results">
      <h3>Search Results</h3>
      <div class="results-grid">
        <div
          v-for="(book, index) in searchResults"
          :key="index"
          class="book-card"
          :class="{ selected: selectedBook === book }"
          @click="selectBook(book)"
        >
          <div v-if="book.coverUrl" class="book-cover">
            <img :src="book.coverUrl" :alt="book.title" />
          </div>
          <div v-else class="book-cover placeholder">
            <BookMarked :size="64" />
          </div>
          <div class="book-info">
            <h4>{{ book.title }}</h4>
            <p v-if="book.authors.length > 0" class="author">
              {{ book.authors.join(', ') }}
            </p>
            <p v-if="book.publishDate" class="publish-date">
              {{ book.publishDate }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Book Details Form (after selection) -->
    <div v-if="selectedBook" class="book-details-form">
      <h3>Add Book Details</h3>

      <div class="book-preview">
        <div v-if="selectedBook.coverUrl" class="preview-cover">
          <img :src="selectedBook.coverUrl" :alt="selectedBook.title" />
        </div>
        <div class="preview-info">
          <h4>{{ selectedBook.title }}</h4>
          <p v-if="selectedBook.authors.length > 0">
            by {{ selectedBook.authors.join(', ') }}
          </p>
        </div>
      </div>

      <div class="form-group">
        <label>Status</label>
        <select v-model="bookDetails.status" class="form-select">
          <option value="read">Read</option>
          <option value="reading">Currently Reading</option>
          <option value="want-to-read">Want to Read</option>
        </select>
      </div>

      <div class="form-group">
        <label>Rating (1-5 stars)</label>
        <div class="rating-input">
          <button
            v-for="star in 5"
            :key="star"
            @click="bookDetails.rating = star"
            class="star-btn"
            :class="{ active: star <= (bookDetails.rating || 0) }"
          >
            <Star :size="20" :fill="star <= (bookDetails.rating || 0) ? 'currentColor' : 'none'" />
          </button>
          <button
            v-if="bookDetails.rating"
            @click="bookDetails.rating = null"
            class="clear-rating"
          >
            Clear
          </button>
        </div>
      </div>

      <div class="form-group">
        <label>Date Read</label>
        <input
          v-model="bookDetails.dateRead"
          type="date"
          class="form-input"
        />
      </div>

      <div class="form-group">
        <label>Notes</label>
        <textarea
          v-model="bookDetails.notes"
          placeholder="Your thoughts, favorite quotes, etc..."
          rows="4"
          class="form-textarea"
        ></textarea>
      </div>

      <div class="form-actions">
        <button @click="createPin" :disabled="isCreating" class="btn-primary">
          {{ isCreating ? 'Creating...' : 'Add to Pins' }}
        </button>
        <button @click="cancel" class="btn-secondary">
          Cancel
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { BookMarked, Star } from 'lucide-vue-next'
import { useToast } from '../../composables/useToast.js'

const { success, error, info } = useToast()

const searchMode = ref('isbn')
const isbnInput = ref('')
const titleInput = ref('')
const authorInput = ref('')
const isSearching = ref(false)
const searchResults = ref([])
const selectedBook = ref(null)
const isCreating = ref(false)

const bookDetails = reactive({
  status: 'read',
  rating: null,
  dateRead: null,
  notes: ''
})

async function searchBook() {
  if (searchMode.value === 'isbn' && !isbnInput.value) {
    error('Please enter an ISBN')
    return
  }

  if (searchMode.value === 'title' && !titleInput.value) {
    error('Please enter a book title')
    return
  }

  isSearching.value = true
  searchResults.value = []
  selectedBook.value = null

  try {
    const query = searchMode.value === 'isbn'
      ? { isbn: isbnInput.value }
      : { title: titleInput.value, author: authorInput.value }

    const response = await fetch('/api/books/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(query)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Search failed')
    }

    if (searchMode.value === 'isbn') {
      // ISBN search returns single result
      searchResults.value = [data.book]
      selectBook(data.book)
    } else {
      // Title search returns multiple results
      searchResults.value = data.books || []
      if (searchResults.value.length === 0) {
        info('No books found. Try a different search.')
      }
    }
  } catch (err) {
    error(`Search failed: ${err.message}`)
  } finally {
    isSearching.value = false
  }
}

function selectBook(book) {
  selectedBook.value = book
  // Reset form
  bookDetails.status = 'read'
  bookDetails.rating = null
  bookDetails.dateRead = null
  bookDetails.notes = ''
}

async function createPin() {
  if (!selectedBook.value) return

  isCreating.value = true

  try {
    const response = await fetch('/api/pins/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookMetadata: selectedBook.value,
        options: {
          notes: bookDetails.notes,
          rating: bookDetails.rating,
          dateRead: bookDetails.dateRead,
          status: bookDetails.status
        }
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to create pin')
    }

    success(`Added "${selectedBook.value.title}" to your pins!`)

    // Reset form
    selectedBook.value = null
    searchResults.value = []
    isbnInput.value = ''
    titleInput.value = ''
    authorInput.value = ''
  } catch (err) {
    error(`Failed to create pin: ${err.message}`)
  } finally {
    isCreating.value = false
  }
}

function cancel() {
  selectedBook.value = null
  searchResults.value = []
}
</script>

<style scoped>
.manual-pin-creator {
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

.search-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.search-tabs button {
  padding: 10px 20px;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 6px 6px 0 0;
  cursor: pointer;
  font-weight: 500;
  color: #6b7280;
  transition: all 0.2s;
}

.search-tabs button.active {
  background: #4a90e2;
  color: white;
  border-color: #4a90e2;
}

.search-input-group {
  display: flex;
  gap: 12px;
  margin-bottom: 32px;
}

.search-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 16px;
}

.search-input:focus {
  outline: none;
  border-color: #4a90e2;
}

.btn-search {
  padding: 12px 24px;
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.btn-search:hover:not(:disabled) {
  background: #357abd;
}

.btn-search:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.search-results {
  margin-bottom: 32px;
}

.search-results h3 {
  font-size: 20px;
  margin: 0 0 16px 0;
  color: #1f2937;
}

.results-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.book-card {
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.book-card:hover {
  border-color: #4a90e2;
  box-shadow: 0 4px 12px rgba(74, 144, 226, 0.2);
}

.book-card.selected {
  border-color: #4a90e2;
  background: #eff6ff;
}

.book-cover {
  width: 100%;
  height: 250px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  overflow: hidden;
}

.book-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.book-cover.placeholder {
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
}

.book-info h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: #1f2937;
  line-height: 1.4;
}

.author {
  margin: 0 0 4px 0;
  font-size: 14px;
  color: #6b7280;
}

.publish-date {
  margin: 0;
  font-size: 12px;
  color: #9ca3af;
}

.book-details-form {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 24px;
}

.book-details-form h3 {
  margin: 0 0 20px 0;
  font-size: 20px;
  color: #1f2937;
}

.book-preview {
  display: flex;
  gap: 20px;
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e5e7eb;
}

.preview-cover {
  width: 100px;
  height: 150px;
  flex-shrink: 0;
  border-radius: 4px;
  overflow: hidden;
}

.preview-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-info h4 {
  margin: 0 0 8px 0;
  font-size: 18px;
  color: #1f2937;
}

.preview-info p {
  margin: 0;
  color: #6b7280;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #374151;
}

.form-select,
.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.form-textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
}

.rating-input {
  display: flex;
  gap: 8px;
  align-items: center;
}

.star-btn {
  background: none;
  border: none;
  cursor: pointer;
  opacity: 0.3;
  transition: opacity 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  color: #f59e0b;
}

.star-btn.active {
  opacity: 1;
}

.clear-rating {
  padding: 4px 12px;
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.btn-primary {
  padding: 12px 24px;
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary:hover:not(:disabled) {
  background: #357abd;
}

.btn-primary:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.btn-secondary {
  padding: 12px 24px;
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
}

.btn-secondary:hover {
  background: #f3f4f6;
}
</style>
