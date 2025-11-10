/**
 * Thumbnail Extraction Service
 * Extracts thumbnail URLs from external sources using OpenGraph metadata
 *
 * Spec: 003-external-media-strategy
 * Tasks: T005-T006
 */

import ogs from 'open-graph-scraper';

/**
 * Platform-specific CDN patterns for known services
 */
const PLATFORM_PATTERNS = {
  youtube: {
    regex: /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/,
    getThumbnail: (videoId) => `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
  },
  vimeo: {
    regex: /vimeo\.com\/(\d+)/,
    getThumbnail: async (videoId) => {
      try {
        const response = await fetch(`https://vimeo.com/api/v2/video/${videoId}.json`);
        const data = await response.json();
        return data[0]?.thumbnail_large || null;
      } catch (error) {
        console.warn(`Failed to fetch Vimeo thumbnail for ${videoId}:`, error.message);
        return null;
      }
    }
  },
  spotify: {
    regex: /open\.spotify\.com\/(track|album|playlist)\/([a-zA-Z0-9]+)/,
    getThumbnail: null // Spotify requires API, defer to OpenGraph
  },
  pinterest: {
    regex: /pinterest\.[a-z]+\/pin\/(\d+)/,
    getThumbnail: null // Pinterest blocks external access, defer to OpenGraph
  },
  github: {
    regex: /github\.com\/([^\/]+)\/([^\/]+)/,
    getThumbnail: (owner, repo) => `https://opengraph.githubassets.com/1/${owner}/${repo}`
  }
};

/**
 * Detect platform from URL and extract platform-specific thumbnail
 * @param {string} url - The URL to extract thumbnail from
 * @returns {Promise<string|null>} Platform-specific thumbnail URL or null
 */
async function getPlatformThumbnail(url) {
  try {
    // YouTube
    const youtubeMatch = url.match(PLATFORM_PATTERNS.youtube.regex);
    if (youtubeMatch) {
      const videoId = youtubeMatch[1];
      return PLATFORM_PATTERNS.youtube.getThumbnail(videoId);
    }

    // Vimeo
    const vimeoMatch = url.match(PLATFORM_PATTERNS.vimeo.regex);
    if (vimeoMatch) {
      const videoId = vimeoMatch[1];
      return await PLATFORM_PATTERNS.vimeo.getThumbnail(videoId);
    }

    // GitHub
    const githubMatch = url.match(PLATFORM_PATTERNS.github.regex);
    if (githubMatch) {
      const [, owner, repo] = githubMatch;
      return PLATFORM_PATTERNS.github.getThumbnail(owner, repo);
    }

    // Other platforms - no platform-specific thumbnail
    return null;
  } catch (error) {
    console.warn(`Failed to extract platform thumbnail from ${url}:`, error.message);
    return null;
  }
}

/**
 * Extract thumbnail URL from a web page using OpenGraph metadata
 * Falls back to platform-specific CDNs if OpenGraph fails
 *
 * @param {string} url - The URL to extract thumbnail from
 * @returns {Promise<string|null>} Thumbnail URL or null if extraction fails
 */
export async function extractThumbnailUrl(url) {
  if (!url || typeof url !== 'string') {
    console.warn('extractThumbnailUrl: Invalid URL provided');
    return null;
  }

  try {
    // First try platform-specific extraction (faster, more reliable for known platforms)
    const platformThumbnail = await getPlatformThumbnail(url);
    if (platformThumbnail) {
      console.log(`✓ Platform thumbnail extracted: ${platformThumbnail}`);
      return platformThumbnail;
    }

    // Fall back to OpenGraph metadata extraction
    console.log(`Fetching OpenGraph metadata from ${url}...`);
    const { result } = await ogs({ url, timeout: 5000 });

    // Check for og:image
    if (result.ogImage && result.ogImage.length > 0) {
      const thumbnailUrl = result.ogImage[0].url;
      console.log(`✓ OpenGraph thumbnail extracted: ${thumbnailUrl}`);
      return thumbnailUrl;
    }

    // Check for twitter:image as fallback
    if (result.twitterImage && result.twitterImage.length > 0) {
      const thumbnailUrl = result.twitterImage[0].url;
      console.log(`✓ Twitter Card thumbnail extracted: ${thumbnailUrl}`);
      return thumbnailUrl;
    }

    console.warn(`No thumbnail found in OpenGraph metadata for ${url}`);
    return null;
  } catch (error) {
    console.warn(`Failed to extract thumbnail from ${url}:`, error.message);
    return null;
  }
}

/**
 * Get placeholder thumbnail URL (relative path to SVG)
 * Used when external thumbnail extraction fails
 *
 * @returns {string} Path to placeholder SVG
 */
export function getPlaceholderThumbnail() {
  return '/theme/assets/placeholder-pin.svg';
}

export default {
  extractThumbnailUrl,
  getPlatformThumbnail,
  getPlaceholderThumbnail
};
