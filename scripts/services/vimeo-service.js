/**
 * Vimeo Service
 * Fetches liked videos from Vimeo API using access token
 *
 * Spec: 002-social-bookmark-sync
 * Tasks: T017-T019
 */

import { Vimeo } from '@vimeo/vimeo';
import 'dotenv/config';

class VimeoService {
  constructor() {
    this.client = null;
    this.initialized = false;
  }

  /**
   * Initialize Vimeo API client with credentials from .env
   */
  initialize() {
    if (this.initialized) return;

    const accessToken = process.env.VIMEO_ACCESS_TOKEN;

    if (!accessToken) {
      throw new Error('Missing Vimeo credentials in .env: VIMEO_ACCESS_TOKEN');
    }

    // Create Vimeo API client
    // Note: The Vimeo library requires client_id and client_secret even with access token
    // For now, we'll use placeholders as the access token is what matters
    this.client = new Vimeo(
      'placeholder_client_id',
      'placeholder_client_secret',
      accessToken
    );

    this.initialized = true;
  }

  /**
   * Fetch liked videos from Vimeo
   * @param {number} perPage - Number of videos per page (max 100)
   * @returns {Promise<Array>} Array of liked videos
   */
  async getLikedVideos(perPage = 50) {
    this.initialize();

    try {
      console.log(`Fetching up to ${perPage} liked videos from Vimeo...`);

      return new Promise((resolve, reject) => {
        this.client.request(
          {
            method: 'GET',
            path: '/me/likes',
            query: {
              per_page: Math.min(perPage, 100), // Vimeo max is 100
              fields: 'uri,name,link,description,pictures,duration,created_time,user'
            }
          },
          (error, body, statusCode) => {
            if (error) {
              if (statusCode === 401) {
                reject(new Error('Vimeo authentication failed. Access token may be expired or invalid.'));
              } else if (statusCode === 403) {
                reject(new Error('Vimeo API access forbidden. Check permissions.'));
              } else if (statusCode === 429) {
                reject(new Error('Vimeo API rate limit exceeded. Try again later.'));
              } else {
                reject(new Error(`Failed to fetch Vimeo liked videos: ${error}`));
              }
              return;
            }

            const videos = body.data || [];
            console.log(`Found ${videos.length} liked videos`);
            resolve(videos);
          }
        );
      });
    } catch (error) {
      throw new Error(`Failed to fetch Vimeo liked videos: ${error.message}`);
    }
  }

  /**
   * Transform Vimeo video to pin format
   * @param {Object} video - Vimeo video object
   * @returns {Object} Pin data object
   */
  transformToPinFormat(video) {
    // Extract video ID from URI (e.g., "/videos/123456789" -> "123456789")
    const videoId = video.uri.split('/').pop();
    const url = video.link;

    // Get best quality thumbnail
    const pictures = video.pictures?.sizes || [];
    const thumbnail = pictures.length > 0 ? pictures[pictures.length - 1].link : null;

    // Get creator name
    const creator = video.user?.name || 'Unknown Creator';

    // Create tags
    const tags = ['vimeo', this.slugify(creator)];

    // Create slug from title and video ID
    const slug = this.slugify(`${video.name}-${videoId}`);

    return {
      title: video.name,
      slug: slug,
      data: {
        source_platform: 'vimeo',
        source_id: videoId,
        source_url: url,
        thumbnail: thumbnail,
        description: video.description || '',
        tags: tags,
        creator: creator,
        duration: video.duration,
        created_time: video.created_time,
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

export default VimeoService;
