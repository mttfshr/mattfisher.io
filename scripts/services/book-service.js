/**
 * Book Metadata Service
 * Fetches book metadata from Open Library API
 *
 * API: https://openlibrary.org/dev/docs/api/books
 * Spec: 002-social-bookmark-sync (extension - manual pin creation)
 */

class BookService {
  constructor() {
    this.baseUrl = 'https://openlibrary.org';
  }

  /**
   * Search for a book by ISBN
   * @param {string} isbn - ISBN-10 or ISBN-13
   * @returns {Promise<Object>} Book metadata
   */
  async searchByISBN(isbn) {
    // Clean ISBN (remove hyphens, spaces)
    const cleanISBN = isbn.replace(/[-\s]/g, '');

    try {
      const response = await fetch(
        `${this.baseUrl}/api/books?bibkeys=ISBN:${cleanISBN}&format=json&jscmd=data`
      );

      if (!response.ok) {
        throw new Error(`Open Library API error: ${response.status}`);
      }

      const data = await response.json();
      const bookKey = `ISBN:${cleanISBN}`;

      if (!data[bookKey]) {
        throw new Error(`Book not found for ISBN: ${isbn}`);
      }

      return this.transformBookData(data[bookKey], cleanISBN);
    } catch (error) {
      console.error('Error fetching book by ISBN:', error);
      throw error;
    }
  }

  /**
   * Search for a book by title (and optionally author)
   * @param {string} title - Book title
   * @param {string} author - Author name (optional)
   * @returns {Promise<Array>} Array of matching books
   */
  async searchByTitle(title, author = '') {
    try {
      let query = `title=${encodeURIComponent(title)}`;
      if (author) {
        query += `&author=${encodeURIComponent(author)}`;
      }

      const response = await fetch(
        `${this.baseUrl}/search.json?${query}&limit=10`
      );

      if (!response.ok) {
        throw new Error(`Open Library API error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.docs || data.docs.length === 0) {
        throw new Error(`No books found for: ${title}`);
      }

      // Return transformed results
      return data.docs.map(book => this.transformSearchResult(book));
    } catch (error) {
      console.error('Error searching books:', error);
      throw error;
    }
  }

  /**
   * Transform Open Library book data to our format
   * @param {Object} book - Open Library book object (from bibkeys API)
   * @param {string} isbn - ISBN
   * @returns {Object} Standardized book metadata
   */
  transformBookData(book, isbn) {
    // Get cover image (prefer large, fall back to medium, then small)
    let coverUrl = null;
    if (book.cover) {
      coverUrl = book.cover.large || book.cover.medium || book.cover.small;
    }

    // Extract authors
    const authors = book.authors ? book.authors.map(a => a.name) : [];

    return {
      title: book.title,
      subtitle: book.subtitle || null,
      authors: authors,
      publisher: book.publishers ? book.publishers[0]?.name : null,
      publishDate: book.publish_date || null,
      isbn: isbn,
      coverUrl: coverUrl,
      pageCount: book.number_of_pages || null,
      subjects: book.subjects ? book.subjects.map(s => s.name) : [],
      url: book.url || `https://openlibrary.org/isbn/${isbn}`,
      description: book.notes || null
    };
  }

  /**
   * Transform search result to our format
   * @param {Object} book - Open Library search result
   * @returns {Object} Standardized book metadata
   */
  transformSearchResult(book) {
    // Get cover ID for image URL
    const coverId = book.cover_i;
    const coverUrl = coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
      : null;

    // Get first ISBN if available
    const isbn = book.isbn ? book.isbn[0] : null;

    return {
      title: book.title,
      subtitle: book.subtitle || null,
      authors: book.author_name || [],
      publisher: book.publisher ? book.publisher[0] : null,
      publishDate: book.first_publish_year || null,
      isbn: isbn,
      coverUrl: coverUrl,
      pageCount: book.number_of_pages_median || null,
      subjects: book.subject ? book.subject.slice(0, 5) : [],
      url: book.key ? `https://openlibrary.org${book.key}` : null,
      description: null
    };
  }

  /**
   * Transform book metadata to pin format
   * @param {Object} bookMetadata - Book metadata from this service
   * @param {Object} options - Additional options (notes, rating, etc.)
   * @returns {Object} Pin data object
   */
  transformToPinFormat(bookMetadata, options = {}) {
    const {
      notes = '',
      rating = null,
      dateRead = null,
      status = 'read' // read, reading, want-to-read
    } = options;

    // Create slug from title and author
    const slug = `book-${bookMetadata.title}${bookMetadata.authors[0] ? '-' + bookMetadata.authors[0] : ''}`
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 100);

    // Build title
    const title = bookMetadata.authors.length > 0
      ? `${bookMetadata.title} by ${bookMetadata.authors[0]}`
      : bookMetadata.title;

    // Build tags
    const tags = ['book', status];

    if (bookMetadata.subjects && bookMetadata.subjects.length > 0) {
      // Add first few subjects as tags
      tags.push(...bookMetadata.subjects.slice(0, 3).map(s =>
        s.toLowerCase().replace(/\s+/g, '-')
      ));
    }

    // Add author as tag
    if (bookMetadata.authors.length > 0) {
      tags.push(bookMetadata.authors[0].toLowerCase().replace(/\s+/g, '-'));
    }

    return {
      type: 'pin',
      title: title,
      slug: slug,
      public: 0, // Private by default
      data: {
        source_platform: 'book',
        source_id: bookMetadata.isbn || bookMetadata.url,
        source_url: bookMetadata.url,
        thumbnail: bookMetadata.coverUrl,
        description: bookMetadata.description || `${title}. Published: ${bookMetadata.publishDate || 'Unknown'}`,
        tags: tags,
        synced_at: new Date().toISOString(),
        // Book-specific metadata
        book: {
          isbn: bookMetadata.isbn,
          authors: bookMetadata.authors,
          publisher: bookMetadata.publisher,
          publishDate: bookMetadata.publishDate,
          pageCount: bookMetadata.pageCount,
          subjects: bookMetadata.subjects,
          subtitle: bookMetadata.subtitle,
          // User-specific data
          notes: notes,
          rating: rating,
          dateRead: dateRead,
          status: status
        }
      }
    };
  }
}

export default BookService;
