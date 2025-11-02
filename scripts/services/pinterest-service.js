/**
 * Pinterest Service
 * Fetches saved pins from Pinterest API v5 using access token
 *
 * Spec: 002-social-bookmark-sync
 * Tasks: T020-T022
 */

import 'dotenv/config';

class PinterestService {
  constructor() {
    this.accessToken = null;
    this.baseUrl = 'https://api.pinterest.com/v5';
    this.initialized = false;
  }

  /**
   * Initialize Pinterest API client with credentials from .env
   */
  initialize() {
    if (this.initialized) return;

    this.accessToken = process.env.PINTEREST_ACCESS_TOKEN;

    if (!this.accessToken) {
      throw new Error('Missing Pinterest credentials in .env: PINTEREST_ACCESS_TOKEN');
    }

    this.initialized = true;
  }

  /**
   * Fetch saved pins from Pinterest
   * @param {number} pageSize - Number of pins per page (default 25, max 100)
   * @returns {Promise<Array>} Array of saved pins
   */
  async getSavedPins(pageSize = 25) {
    this.initialize();

    try {
      console.log(`Fetching up to ${pageSize} saved pins from Pinterest...`);

      const response = await fetch(
        `${this.baseUrl}/pins?page_size=${Math.min(pageSize, 100)}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Pinterest authentication failed. Access token may be expired or invalid.');
        }
        if (response.status === 403) {
          throw new Error('Pinterest API access forbidden. Check permissions.');
        }
        if (response.status === 429) {
          throw new Error('Pinterest API rate limit exceeded. Try again later.');
        }
        throw new Error(`Pinterest API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const pins = data.items || [];

      console.log(`Found ${pins.length} saved pins`);

      return pins;
    } catch (error) {
      throw new Error(`Failed to fetch Pinterest saved pins: ${error.message}`);
    }
  }

  /**
   * Transform Pinterest pin to our pin format
   * @param {Object} pin - Pinterest pin object
   * @returns {Object} Pin data object
   */
  transformToPinFormat(pin) {
    const pinId = pin.id;
    const url = pin.link || `https://pinterest.com/pin/${pinId}/`;

    // Get best quality image
    const thumbnail = pin.media?.images?.['600x']?.url ||
                     pin.media?.images?.['400x300']?.url ||
                     pin.media?.images?.['236x']?.url ||
                     null;

    // Get board name if available
    const boardName = pin.board?.name || 'Unknown Board';

    // Create tags
    const tags = ['pinterest', this.slugify(boardName)];

    // Create slug from title and pin ID
    const slug = this.slugify(`${pin.title || 'pinterest-pin'}-${pinId}`);

    return {
      title: pin.title || `Pinterest Pin ${pinId}`,
      slug: slug,
      data: {
        source_platform: 'pinterest',
        source_id: pinId,
        source_url: url,
        thumbnail: thumbnail,
        description: pin.description || '',
        tags: tags,
        board: boardName,
        created_at: pin.created_at,
        synced_at: new Date().toISOString()
      },
      public: 0, // Default to private
      type: 'pin'
    };
  }

  /**
   * Create URL-safe slug from text
   * @param {string} text - Text to slugify
   * @returns {string} Slugified text
   */
  slugify(text) {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '') // Remove special chars
      .replace(/\s+/g, '-')     // Replace spaces with hyphens
      .replace(/-+/g, '-')      // Remove duplicate hyphens
      .substring(0, 100)        // Limit length
      .trim();
  }

  /**
   * Normalize URL for duplicate detection
   * @param {string} url - URL to normalize
   * @returns {string} Normalized URL
   */
  static normalizeUrl(url) {
    try {
      const urlObj = new URL(url);
      return `${urlObj.protocol}//${urlObj.host}${urlObj.pathname}`.replace(/\/$/, '');
    } catch (error) {
      return url;
    }
  }
}

export default PinterestService;
