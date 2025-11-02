/**
 * Tag Utility Functions
 *
 * Provides tag normalization, validation, and formatting utilities
 * Used across tag input components and API endpoints
 *
 * Spec: 015-tag-management
 */

/**
 * Normalize a tag to canonical format
 * - Lowercase
 * - Alphanumeric + hyphen only
 * - Remove leading # symbols
 * - Trim whitespace
 *
 * @param {string} tag - Raw tag input
 * @returns {string} Normalized tag
 *
 * @example
 * normalizeTag('Music!')  // 'music'
 * normalizeTag('#Web Audio')  // 'web-audio'
 * normalizeTag('JavaScript')  // 'javascript'
 */
export function normalizeTag(tag) {
  if (!tag) return '';

  return tag
    .toLowerCase()
    .replace(/[^a-z0-9-\s]/g, '')  // Remove special chars except hyphen and space
    .replace(/\s+/g, '-')          // Replace spaces with hyphens
    .replace(/^#+/, '')             // Remove leading # symbols
    .replace(/-+/g, '-')            // Collapse multiple hyphens
    .replace(/^-+|-+$/g, '')        // Trim leading/trailing hyphens
    .trim();
}

/**
 * Format a tag for display (add # prefix)
 *
 * @param {string} tag - Normalized tag
 * @returns {string} Display-formatted tag with # prefix
 *
 * @example
 * formatTagForDisplay('music')  // '#music'
 */
export function formatTagForDisplay(tag) {
  if (!tag) return '';
  return '#' + tag;
}

/**
 * Validate a tag
 * Returns null if valid, error message string if invalid
 *
 * @param {string} tag - Tag to validate (normalized or raw)
 * @returns {string|null} Error message or null if valid
 *
 * @example
 * validateTag('')  // 'Tag cannot be empty'
 * validateTag('x'.repeat(60))  // 'Tag too long (max 50 characters)'
 * validateTag('music')  // null (valid)
 */
export function validateTag(tag) {
  const normalized = normalizeTag(tag);

  if (!normalized || normalized.length === 0) {
    return 'Tag cannot be empty';
  }

  if (normalized.length > 50) {
    return 'Tag too long (max 50 characters)';
  }

  // Check if normalization removed everything (was all special chars)
  if (tag.length > 0 && normalized.length === 0) {
    return 'Tag must contain alphanumeric characters';
  }

  return null;  // Valid
}

/**
 * Check if a tag is valid (boolean version of validateTag)
 *
 * @param {string} tag - Tag to check
 * @returns {boolean} True if valid
 */
export function isValidTag(tag) {
  return validateTag(tag) === null;
}

/**
 * Deduplicate tags array
 * Removes duplicates while preserving order
 *
 * @param {string[]} tags - Array of tags
 * @returns {string[]} Deduplicated array
 *
 * @example
 * deduplicateTags(['music', 'jazz', 'music'])  // ['music', 'jazz']
 */
export function deduplicateTags(tags) {
  return [...new Set(tags)];
}

/**
 * Sort tags alphabetically
 *
 * @param {string[]} tags - Array of tags
 * @returns {string[]} Sorted array
 */
export function sortTags(tags) {
  return [...tags].sort();
}

/**
 * Parse tags from a comma or space separated string
 *
 * @param {string} input - Tag string input
 * @returns {string[]} Array of normalized tags
 *
 * @example
 * parseTags('music, jazz, synthesis')  // ['music', 'jazz', 'synthesis']
 * parseTags('music jazz synthesis')  // ['music', 'jazz', 'synthesis']
 */
export function parseTags(input) {
  if (!input) return [];

  // Split by comma or space
  const tags = input.split(/[,\s]+/)
    .map(normalizeTag)
    .filter(tag => tag.length > 0);

  return deduplicateTags(tags);
}

/**
 * Get similarity score between two tags (Levenshtein distance)
 * Used for detecting typos and similar tags
 *
 * @param {string} tag1 - First tag
 * @param {string} tag2 - Second tag
 * @returns {number} Edit distance (0 = identical, higher = more different)
 */
export function getTagSimilarity(tag1, tag2) {
  const a = normalizeTag(tag1);
  const b = normalizeTag(tag2);

  if (a === b) return 0;

  // Levenshtein distance algorithm
  const matrix = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,  // substitution
          matrix[i][j - 1] + 1,      // insertion
          matrix[i - 1][j] + 1       // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

/**
 * Find similar tags in a list
 * Returns tags within specified edit distance threshold
 *
 * @param {string} tag - Tag to compare
 * @param {string[]} tagList - List of tags to search
 * @param {number} threshold - Max edit distance (default: 2)
 * @returns {string[]} Similar tags
 *
 * @example
 * findSimilarTags('javascrpt', ['javascript', 'typescript', 'python'], 2)
 * // Returns: ['javascript']
 */
export function findSimilarTags(tag, tagList, threshold = 2) {
  const normalized = normalizeTag(tag);
  const similar = [];

  for (const otherTag of tagList) {
    const distance = getTagSimilarity(normalized, otherTag);
    if (distance > 0 && distance <= threshold) {
      similar.push(otherTag);
    }
  }

  return similar;
}

/**
 * Find case variations of a tag
 *
 * @param {string} tag - Tag to search for
 * @param {string[]} tagList - List of all tags
 * @returns {string[]} Case variations (excluding exact match)
 *
 * @example
 * findCaseVariations('music', ['Music', 'MUSIC', 'jazz'])
 * // Returns: ['Music', 'MUSIC']
 */
export function findCaseVariations(tag, tagList) {
  const normalized = normalizeTag(tag);
  const variations = [];

  for (const otherTag of tagList) {
    const otherNormalized = normalizeTag(otherTag);
    if (otherNormalized === normalized && otherTag !== tag) {
      variations.push(otherTag);
    }
  }

  return variations;
}

/**
 * Extract tags from an array of items
 * Returns all unique tags across all items
 *
 * @param {Array<Object>} items - Array of items with data.tags
 * @returns {string[]} All unique tags sorted alphabetically
 */
export function extractTagsFromItems(items) {
  const tagSet = new Set();

  items.forEach(item => {
    const tags = item?.data?.tags || [];
    tags.forEach(tag => tagSet.add(tag));
  });

  return Array.from(tagSet).sort();
}

/**
 * Get tag frequency counts from items
 *
 * @param {Array<Object>} items - Array of items with data.tags
 * @returns {Array<{tag: string, count: number}>} Tags with counts, sorted by count descending
 */
export function getTagFrequency(items) {
  const tagCounts = {};

  items.forEach(item => {
    const tags = item?.data?.tags || [];
    tags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });

  return Object.entries(tagCounts)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);
}
