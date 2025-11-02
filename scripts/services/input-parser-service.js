/**
 * Input Parser Service
 * Detects the type of identifier from user input and routes to appropriate service
 *
 * Supports:
 * - ISBN (books): 10 or 13 digits with optional hyphens
 * - IMDb ID (movies): tt followed by 7+ digits
 * - TMDB ID (movies): numeric with 'tmdb:' prefix
 * - YouTube URL: youtube.com or youtu.be
 * - GitHub repo: owner/repo format
 * - Generic URL: any valid URL
 *
 * Spec: 002-social-bookmark-sync (extension - universal pin creation)
 */

class InputParserService {
  /**
   * Parse input and determine its type
   * @param {string} input - User input (ISBN, URL, IMDb ID, etc.)
   * @returns {Object} { type, value, metadata }
   */
  parse(input) {
    const trimmed = input.trim();

    // ISBN (10 or 13 digits, optional hyphens)
    if (this.isISBN(trimmed)) {
      return {
        type: 'isbn',
        value: this.cleanISBN(trimmed),
        platform: 'book',
        metadata: { originalInput: trimmed }
      };
    }

    // IMDb ID (tt followed by 7+ digits)
    if (this.isIMDbID(trimmed)) {
      return {
        type: 'imdb',
        value: this.extractIMDbID(trimmed),
        platform: 'movie',
        metadata: { originalInput: trimmed }
      };
    }

    // TMDB ID (explicit prefix)
    if (this.isTMDBID(trimmed)) {
      return {
        type: 'tmdb',
        value: this.extractTMDBID(trimmed),
        platform: 'movie',
        metadata: { originalInput: trimmed }
      };
    }

    // GitHub repo URL or owner/repo format
    const githubRepo = this.parseGitHubRepo(trimmed);
    if (githubRepo) {
      return {
        type: 'github_repo',
        value: githubRepo,
        platform: 'github',
        metadata: { originalInput: trimmed }
      };
    }

    // YouTube URL
    if (this.isYouTubeURL(trimmed)) {
      return {
        type: 'youtube_url',
        value: trimmed,
        platform: 'youtube',
        metadata: { originalInput: trimmed }
      };
    }

    // Generic URL
    if (this.isURL(trimmed)) {
      return {
        type: 'url',
        value: trimmed,
        platform: 'generic',
        metadata: { originalInput: trimmed }
      };
    }

    // Unknown format
    return {
      type: 'unknown',
      value: trimmed,
      platform: null,
      metadata: {
        originalInput: trimmed,
        error: 'Unable to detect identifier type'
      }
    };
  }

  /**
   * Check if input is an ISBN
   * @param {string} input
   * @returns {boolean}
   */
  isISBN(input) {
    // Remove hyphens and spaces
    const cleaned = input.replace(/[-\s]/g, '');

    // ISBN-10: 10 digits
    // ISBN-13: 13 digits (usually starts with 978 or 979)
    return /^(\d{10}|\d{13})$/.test(cleaned);
  }

  /**
   * Clean ISBN (remove hyphens/spaces)
   * @param {string} isbn
   * @returns {string}
   */
  cleanISBN(isbn) {
    return isbn.replace(/[-\s]/g, '');
  }

  /**
   * Check if input is an IMDb ID
   * @param {string} input
   * @returns {boolean}
   */
  isIMDbID(input) {
    // IMDb ID format: tt followed by 7+ digits
    // Can be just the ID or a full URL
    return /tt\d{7,}/.test(input);
  }

  /**
   * Extract IMDb ID from input
   * @param {string} input
   * @returns {string}
   */
  extractIMDbID(input) {
    const match = input.match(/(tt\d{7,})/);
    return match ? match[1] : input;
  }

  /**
   * Check if input is a TMDB ID (with explicit prefix)
   * @param {string} input
   * @returns {boolean}
   */
  isTMDBID(input) {
    // Format: tmdb:12345 or tmdb/12345
    return /^tmdb[:/]\d+$/i.test(input);
  }

  /**
   * Extract TMDB ID from input
   * @param {string} input
   * @returns {string}
   */
  extractTMDBID(input) {
    const match = input.match(/tmdb[:/](\d+)/i);
    return match ? match[1] : input;
  }

  /**
   * Parse GitHub repo from URL or owner/repo format
   * @param {string} input
   * @returns {string|null} owner/repo format or null
   */
  parseGitHubRepo(input) {
    // GitHub URL: https://github.com/owner/repo
    if (input.includes('github.com')) {
      const match = input.match(/github\.com\/([^\/]+\/[^\/\?#]+)/);
      if (match) {
        return match[1].replace(/\.git$/, ''); // Remove .git suffix if present
      }
    }

    // Owner/repo format: owner/repo
    if (/^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+$/.test(input)) {
      return input;
    }

    return null;
  }

  /**
   * Check if input is a YouTube URL
   * @param {string} input
   * @returns {boolean}
   */
  isYouTubeURL(input) {
    return input.includes('youtube.com') || input.includes('youtu.be');
  }

  /**
   * Check if input is a valid URL
   * @param {string} input
   * @returns {boolean}
   */
  isURL(input) {
    try {
      new URL(input);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get suggested examples for input
   * @returns {Array<Object>} Array of example inputs
   */
  getExamples() {
    return [
      {
        type: 'isbn',
        examples: ['9780142437247', '978-0-14-243724-7', '0142437247'],
        description: 'Book ISBN (10 or 13 digits)'
      },
      {
        type: 'imdb',
        examples: ['tt0111161', 'https://www.imdb.com/title/tt0111161/'],
        description: 'Movie IMDb ID (tt + digits)'
      },
      {
        type: 'tmdb',
        examples: ['tmdb:278', 'tmdb/278'],
        description: 'Movie TMDB ID (tmdb: prefix)'
      },
      {
        type: 'github_repo',
        examples: ['facebook/react', 'https://github.com/facebook/react'],
        description: 'GitHub repository'
      },
      {
        type: 'url',
        examples: ['https://example.com/article'],
        description: 'Any web URL'
      }
    ];
  }
}

export default InputParserService;
