/**
 * Search Service
 * Spec: 001-idea-space-explorer
 * Phase: 6 - Search Integration
 *
 * Full-text search service using SQLite FTS5 (items_fts table)
 * with BM25 ranking for relevance scoring.
 */

import Database from 'better-sqlite3';
import * as collectionService from './collectionService.js';

// Use relative path that works from project root
const DB_PATH = './data/mattfisher.db';

/**
 * Get database connection
 * @returns {Database.Database}
 */
function getDb() {
  return new Database(DB_PATH, { readonly: false });
}

/**
 * Search across all items using full-text search
 *
 * @param {string} query - Search query string
 * @param {Object} options - Search options
 * @param {number} options.limit - Max results to return (default: 50)
 * @param {boolean} options.publicOnly - Only return public items (default: false)
 * @returns {Array} - Array of search results with relevance scores
 *
 * @example
 * const results = search("performance live", { limit: 10 });
 * // Returns: [{ id, title, type, snippet, rank, ... }, ...]
 */
export function search(query, options = {}) {
  const {
    limit = 50,
    publicOnly = false
  } = options;

  if (!query || query.trim() === '') {
    return [];
  }

  const db = getDb();
  const startTime = performance.now();

  try {
    // Prepare FTS query - use MATCH for full-text search
    // BM25 is default ranking function in FTS5
    let sql = `
      SELECT
        items.id,
        items.type,
        items.title,
        items.slug,
        items.data,
        items.public,
        items_fts.rank,
        snippet(items_fts, 0, '<mark>', '</mark>', '...', 32) as title_snippet,
        snippet(items_fts, 1, '<mark>', '</mark>', '...', 64) as description_snippet
      FROM items_fts
      JOIN items ON items.id = items_fts.rowid
      WHERE items_fts MATCH ?
    `;

    if (publicOnly) {
      sql += ' AND items.public = 1';
    }

    sql += ' ORDER BY rank LIMIT ?';

    const stmt = db.prepare(sql);
    const results = stmt.all(query, limit);

    // Parse data JSON field
    const parsedResults = results.map(row => ({
      ...row,
      data: row.data ? JSON.parse(row.data) : {},
      public: Boolean(row.public)
    }));

    const endTime = performance.now();
    const duration = endTime - startTime;

    console.log(`Search completed in ${duration.toFixed(2)}ms for query: "${query}"`);

    if (duration > 500) {
      console.warn(`⚠️ Search took ${duration.toFixed(2)}ms (target: <500ms)`);
    }

    return parsedResults;
  } catch (error) {
    console.error('Error executing search:', error);
    return [];
  } finally {
    db.close();
  }
}

/**
 * Search within a specific collection
 *
 * @param {number} collectionId - Collection ID to search within
 * @param {string} query - Search query string
 * @param {Object} options - Search options
 * @param {number} options.limit - Max results to return (default: 50)
 * @returns {Array} - Array of search results within collection
 *
 * @example
 * const results = searchInCollection(1, "modular synthesis");
 */
export function searchInCollection(collectionId, query, options = {}) {
  const { limit = 50 } = options;

  if (!query || query.trim() === '') {
    return [];
  }

  const db = getDb();
  const startTime = performance.now();

  try {
    // Get collection's tag query first
    const collection = db.prepare('SELECT tag_query FROM collections WHERE id = ?').get(collectionId);

    if (!collection) {
      console.error(`Collection ${collectionId} not found`);
      return [];
    }

    const tagQuery = JSON.parse(collection.tag_query);

    // First, do FTS search across all items
    const searchResults = search(query, { limit: limit * 2 }); // Get more results to filter

    // Then filter by collection membership (tag query)
    const filteredResults = searchResults.filter(item => {
      const itemTags = item.data.tags || [];
      return collectionService.evaluateTagQuery(itemTags, tagQuery);
    }).slice(0, limit);

    const endTime = performance.now();
    const duration = endTime - startTime;

    console.log(`Collection search completed in ${duration.toFixed(2)}ms`);

    return filteredResults;
  } catch (error) {
    console.error('Error executing collection search:', error);
    return [];
  } finally {
    db.close();
  }
}

/**
 * Search with filters (tags, type, etc.)
 *
 * @param {string} query - Search query string
 * @param {Object} filters - Filter options
 * @param {string[]} filters.tags - Filter by tags (AND logic)
 * @param {string} filters.type - Filter by item type
 * @param {boolean} filters.publicOnly - Only public items
 * @param {number} filters.limit - Max results
 * @returns {Array} - Filtered search results
 *
 * @example
 * const results = searchWithFilters("performance", {
 *   tags: ["music", "live"],
 *   type: "video"
 * });
 */
export function searchWithFilters(query, filters = {}) {
  const {
    tags = [],
    type = null,
    publicOnly = false,
    limit = 50
  } = filters;

  // Get base search results
  const results = search(query, { limit: limit * 2, publicOnly });

  // Apply filters
  let filtered = results;

  // Filter by type
  if (type) {
    filtered = filtered.filter(item => item.type === type);
  }

  // Filter by tags (all tags must match)
  if (tags.length > 0) {
    filtered = filtered.filter(item => {
      const itemTags = item.data.tags || [];
      return tags.every(tag => itemTags.includes(tag));
    });
  }

  return filtered.slice(0, limit);
}

/**
 * Get search suggestions based on partial query
 *
 * @param {string} partialQuery - Partial search query
 * @param {number} limit - Max suggestions (default: 5)
 * @returns {Array} - Array of suggestion strings
 *
 * @example
 * const suggestions = getSuggestions("perf");
 * // Returns: ["performance", "performer", ...]
 */
export function getSuggestions(partialQuery, limit = 5) {
  if (!partialQuery || partialQuery.trim() === '') {
    return [];
  }

  const db = getDb();

  try {
    // Use FTS prefix search with * wildcard
    const query = `${partialQuery}*`;

    const sql = `
      SELECT DISTINCT items.title
      FROM items_fts
      JOIN items ON items.id = items_fts.rowid
      WHERE items_fts MATCH ?
      LIMIT ?
    `;

    const stmt = db.prepare(sql);
    const results = stmt.all(query, limit);

    return results.map(row => row.title);
  } catch (error) {
    console.error('Error getting suggestions:', error);
    return [];
  } finally {
    db.close();
  }
}
