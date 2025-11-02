/**
 * Spotify Service
 * Fetches saved tracks from Spotify API using OAuth refresh token
 *
 * Spec: 002-social-bookmark-sync
 * Tasks: T013-T016
 */

import SpotifyWebApi from 'spotify-web-api-node';
import 'dotenv/config';

class SpotifyService {
  constructor() {
    this.spotifyApi = null;
    this.initialized = false;
  }

  /**
   * Initialize Spotify API client with credentials from .env
   */
  initialize() {
    if (this.initialized) return;

    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

    if (!clientId || !clientSecret || !refreshToken) {
      throw new Error(
        'Missing Spotify credentials in .env: SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN'
      );
    }

    // Create Spotify API client
    this.spotifyApi = new SpotifyWebApi({
      clientId: clientId,
      clientSecret: clientSecret,
      redirectUri: 'http://localhost:3000/oauth/callback' // Not used with refresh token
    });

    // Set refresh token
    this.spotifyApi.setRefreshToken(refreshToken);

    this.initialized = true;
  }

  /**
   * Get valid access token (refreshes automatically if expired)
   * @returns {Promise<string>} Access token
   */
  async getAccessToken() {
    this.initialize();

    try {
      const data = await this.spotifyApi.refreshAccessToken();
      const accessToken = data.body.access_token;

      // Update the API client with new access token
      this.spotifyApi.setAccessToken(accessToken);

      return accessToken;
    } catch (error) {
      throw new Error(`Failed to get Spotify access token: ${error.message}`);
    }
  }

  /**
   * Fetch saved tracks from Spotify
   * @param {number} limit - Maximum number of tracks to fetch (default 50, max 50 per request)
   * @returns {Promise<Array>} Array of saved tracks
   */
  async getSavedTracks(limit = 50) {
    this.initialize();

    try {
      // Refresh access token first
      await this.getAccessToken();

      console.log(`Fetching up to ${limit} saved tracks from Spotify...`);

      const tracks = [];
      let offset = 0;
      const batchSize = Math.min(limit, 50); // Spotify API limit is 50 per request

      while (tracks.length < limit) {
        const response = await this.spotifyApi.getMySavedTracks({
          limit: batchSize,
          offset: offset
        });

        const items = response.body.items || [];

        if (items.length === 0) {
          break; // No more tracks
        }

        tracks.push(...items);
        offset += items.length;

        // If we got fewer than requested, we've reached the end
        if (items.length < batchSize) {
          break;
        }

        // Don't exceed requested limit
        if (tracks.length >= limit) {
          break;
        }
      }

      console.log(`Found ${tracks.length} saved tracks`);

      return tracks.slice(0, limit);
    } catch (error) {
      if (error.statusCode === 401) {
        throw new Error('Spotify authentication failed. Refresh token may be expired or invalid.');
      }
      if (error.statusCode === 403) {
        throw new Error('Spotify API access forbidden. Check permissions.');
      }
      if (error.statusCode === 429) {
        throw new Error('Spotify API rate limit exceeded. Try again later.');
      }
      throw new Error(`Failed to fetch Spotify saved tracks: ${error.message}`);
    }
  }

  /**
   * Transform Spotify track to pin format
   * @param {Object} savedTrack - Spotify saved track object (contains track + added_at)
   * @returns {Object} Pin data object
   */
  transformToPinFormat(savedTrack) {
    const track = savedTrack.track;
    const trackId = track.id;
    const url = track.external_urls.spotify;

    // Get album art (use largest available)
    const images = track.album.images || [];
    const thumbnail = images.length > 0 ? images[0].url : null;

    // Extract artist names
    const artists = track.artists.map(a => a.name);
    const primaryArtist = artists[0] || 'Unknown Artist';

    // Create tags from artist and album
    const tags = [
      'spotify',
      this.slugify(primaryArtist),
      this.slugify(track.album.name)
    ];

    // Create slug from track name and artist
    const slug = this.slugify(`${track.name}-${primaryArtist}-${trackId}`);

    return {
      title: `${track.name} - ${primaryArtist}`,
      slug: slug,
      data: {
        source_platform: 'spotify',
        source_id: trackId,
        source_url: url,
        thumbnail: thumbnail,
        description: `${track.album.name} by ${artists.join(', ')}`,
        tags: tags,
        artists: artists,
        album: track.album.name,
        duration_ms: track.duration_ms,
        added_at: savedTrack.added_at,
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
      // For Spotify, remove query params and trailing slash
      return `${urlObj.protocol}//${urlObj.host}${urlObj.pathname}`.replace(/\/$/, '');
    } catch (error) {
      return url; // Return original if parsing fails
    }
  }
}

export default SpotifyService;
