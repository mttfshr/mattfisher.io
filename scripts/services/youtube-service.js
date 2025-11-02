/**
 * YouTube Service
 * Fetches liked videos from YouTube API using OAuth refresh token
 *
 * Spec: 002-social-bookmark-sync
 * Tasks: T001-T005
 */

import { google } from 'googleapis';
import 'dotenv/config';

class YouTubeService {
  constructor() {
    this.oauth2Client = null;
    this.youtube = null;
    this.initialized = false;
  }

  /**
   * Initialize OAuth2 client with credentials from .env
   */
  initialize() {
    if (this.initialized) return;

    const clientId = process.env.YOUTUBE_CLIENT_ID;
    const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
    const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN;

    if (!clientId || !clientSecret || !refreshToken) {
      throw new Error(
        'Missing YouTube credentials in .env: YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN'
      );
    }

    // Create OAuth2 client
    this.oauth2Client = new google.auth.OAuth2(
      clientId,
      clientSecret,
      'http://localhost:3000/oauth/callback' // Redirect URI (not used with refresh token)
    );

    // Set refresh token
    this.oauth2Client.setCredentials({
      refresh_token: refreshToken
    });

    // Create YouTube API client
    this.youtube = google.youtube({
      version: 'v3',
      auth: this.oauth2Client
    });

    this.initialized = true;
  }

  /**
   * Get valid access token (refreshes automatically if expired)
   * @returns {Promise<string>} Access token
   */
  async getAccessToken() {
    this.initialize();

    try {
      const { credentials } = await this.oauth2Client.getAccessToken();
      return credentials.access_token;
    } catch (error) {
      throw new Error(`Failed to get YouTube access token: ${error.message}`);
    }
  }

  /**
   * Fetch liked videos from YouTube
   * @param {number} maxResults - Maximum number of videos to fetch (default 50, max 50 per request)
   * @returns {Promise<Array>} Array of liked videos
   */
  async getLikedVideos(maxResults = 50) {
    this.initialize();

    try {
      console.log(`Fetching up to ${maxResults} liked videos from YouTube...`);

      // Fetch liked videos (myRating=like means videos the authenticated user has liked)
      const response = await this.youtube.videos.list({
        part: ['snippet', 'contentDetails', 'statistics'],
        myRating: 'like',
        maxResults: Math.min(maxResults, 50), // YouTube API limit is 50 per request
      });

      const videos = response.data.items || [];
      console.log(`Found ${videos.length} liked videos`);

      return videos;
    } catch (error) {
      if (error.code === 401) {
        throw new Error('YouTube authentication failed. Refresh token may be expired or invalid.');
      }
      if (error.code === 403) {
        throw new Error('YouTube API access forbidden. Check quota limits or API key permissions.');
      }
      if (error.code === 429) {
        throw new Error('YouTube API rate limit exceeded. Try again later.');
      }
      throw new Error(`Failed to fetch YouTube liked videos: ${error.message}`);
    }
  }

  /**
   * Transform YouTube video to pin format
   * @param {Object} video - YouTube video object
   * @returns {Object} Pin data object
   */
  transformToPinFormat(video) {
    const snippet = video.snippet;
    const videoId = video.id;
    const url = `https://www.youtube.com/watch?v=${videoId}`;

    // Get best quality thumbnail
    const thumbnails = snippet.thumbnails;
    const thumbnail = thumbnails.maxres?.url ||
                     thumbnails.standard?.url ||
                     thumbnails.high?.url ||
                     thumbnails.medium?.url ||
                     thumbnails.default?.url;

    // Extract channel name for tagging
    const channelName = snippet.channelTitle;

    // Create slug from title
    const slug = this.slugify(`${snippet.title}-${videoId}`);

    return {
      title: snippet.title,
      slug: slug,
      data: {
        source_platform: 'youtube',
        source_id: videoId,
        source_url: url,
        thumbnail: thumbnail,
        description: snippet.description || '',
        tags: ['youtube', this.slugify(channelName)],
        channel: channelName,
        published_at: snippet.publishedAt,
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
   * Removes query params and trailing slashes
   * @param {string} url - URL to normalize
   * @returns {string} Normalized URL
   */
  static normalizeUrl(url) {
    try {
      const urlObj = new URL(url);
      // For YouTube, the core identifier is the video ID
      // Keep only the protocol, host, and path (remove query params)
      return `${urlObj.protocol}//${urlObj.host}${urlObj.pathname}`.replace(/\/$/, '');
    } catch (error) {
      return url; // Return original if parsing fails
    }
  }
}

export default YouTubeService;
