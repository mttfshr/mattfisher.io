/**
 * Collection Service
 * Spec: 007-collection-visibility-model
 * 
 * Core service for managing collections and evaluating tag-based membership.
 * Collections are stored in SQLite and use boolean tag query ASTs to define
 * which items belong to them.
 */

import Database from 'better-sqlite3';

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
 * Evaluate a tag query AST against an array of item tags
 * 
 * @param {string[]} itemTags - Array of tags from item (e.g., ["music", "live", "performance"])
 * @param {Object} queryAST - Tag query abstract syntax tree
 * @returns {boolean} - True if item matches the query
 * 
 * @example
 * // Simple tag
 * evaluateTagQuery(["music", "jazz"], {type: "tag", value: "music"}) // true
 * 
 * @example
 * // AND operator
 * evaluateTagQuery(
 *   ["music", "jazz", "live"],
 *   {
 *     operator: "AND",
 *     operands: [
 *       {type: "tag", value: "music"},
 *       {type: "tag", value: "jazz"}
 *     ]
 *   }
 * ) // true
 * 
 * @example
 * // OR operator
 * evaluateTagQuery(
 *   ["music", "rock"],
 *   {
 *     operator: "OR",
 *     operands: [
 *       {type: "tag", value: "jazz"},
 *       {type: "tag", value: "rock"}
 *     ]
 *   }
 * ) // true
 * 
 * @example
 * // NOT operator
 * evaluateTagQuery(
 *   ["music", "rock"],
 *   {
 *     operator: "NOT",
 *     operand: {type: "tag", value: "jazz"}
 *   }
 * ) // true (doesn't have jazz)
 */
export function evaluateTagQuery(itemTags, queryAST) {
  // Validate inputs
  if (!Array.isArray(itemTags)) {
    console.warn('evaluateTagQuery: itemTags must be an array, got:', typeof itemTags);
    return false;
  }
  
  if (!queryAST || typeof queryAST !== 'object') {
    console.warn('evaluateTagQuery: queryAST must be an object, got:', typeof queryAST);
    return false;
  }

  // Normalize tags to lowercase for case-insensitive matching
  const normalizedTags = itemTags.map(tag => 
    typeof tag === 'string' ? tag.toLowerCase() : String(tag).toLowerCase()
  );

  // Handle simple tag match
  if (queryAST.type === 'tag') {
    if (!queryAST.value) {
      console.warn('evaluateTagQuery: tag query missing value');
      return false;
    }
    const normalizedQueryTag = queryAST.value.toLowerCase();
    return normalizedTags.includes(normalizedQueryTag);
  }

  // Handle AND operator - all operands must match
  if (queryAST.operator === 'AND') {
    if (!Array.isArray(queryAST.operands)) {
      console.warn('evaluateTagQuery: AND operator requires operands array');
      return false;
    }
    return queryAST.operands.every(operand => 
      evaluateTagQuery(itemTags, operand)
    );
  }

  // Handle OR operator - at least one operand must match
  if (queryAST.operator === 'OR') {
    if (!Array.isArray(queryAST.operands)) {
      console.warn('evaluateTagQuery: OR operator requires operands array');
      return false;
    }
    return queryAST.operands.some(operand => 
      evaluateTagQuery(itemTags, operand)
    );
  }

  // Handle NOT operator - operand must NOT match
  if (queryAST.operator === 'NOT') {
    if (!queryAST.operand) {
      console.warn('evaluateTagQuery: NOT operator requires operand');
      return false;
    }
    return !evaluateTagQuery(itemTags, queryAST.operand);
  }

  // Unknown operator or malformed AST
  console.warn('evaluateTagQuery: unknown operator or malformed AST:', queryAST);
  return false;
}

/**
 * Validate a tag query AST structure
 * 
 * @param {Object} ast - Tag query AST to validate
 * @returns {{valid: boolean, error?: string}} - Validation result
 * 
 * @example
 * validateTagQueryAST({type: "tag", value: "music"}) 
 * // {valid: true}
 * 
 * @example
 * validateTagQueryAST({type: "tag"}) 
 * // {valid: false, error: "Tag query missing value"}
 */
export function validateTagQueryAST(ast) {
  // Check for null/undefined
  if (!ast) {
    return { valid: false, error: 'AST is null or undefined' };
  }

  // Must be an object
  if (typeof ast !== 'object') {
    return { valid: false, error: 'AST must be an object' };
  }

  // Simple tag query
  if (ast.type === 'tag') {
    if (!ast.value || typeof ast.value !== 'string') {
      return { valid: false, error: 'Tag query missing or invalid value' };
    }
    if (ast.value.trim() === '') {
      return { valid: false, error: 'Tag value cannot be empty' };
    }
    return { valid: true };
  }

  // AND operator
  if (ast.operator === 'AND') {
    if (!Array.isArray(ast.operands)) {
      return { valid: false, error: 'AND operator requires operands array' };
    }
    if (ast.operands.length === 0) {
      return { valid: false, error: 'AND operator requires at least one operand' };
    }
    
    // Recursively validate each operand
    for (let i = 0; i < ast.operands.length; i++) {
      const result = validateTagQueryAST(ast.operands[i]);
      if (!result.valid) {
        return { valid: false, error: `AND operand ${i}: ${result.error}` };
      }
    }
    return { valid: true };
  }

  // OR operator
  if (ast.operator === 'OR') {
    if (!Array.isArray(ast.operands)) {
      return { valid: false, error: 'OR operator requires operands array' };
    }
    if (ast.operands.length === 0) {
      return { valid: false, error: 'OR operator requires at least one operand' };
    }
    
    // Recursively validate each operand
    for (let i = 0; i < ast.operands.length; i++) {
      const result = validateTagQueryAST(ast.operands[i]);
      if (!result.valid) {
        return { valid: false, error: `OR operand ${i}: ${result.error}` };
      }
    }
    return { valid: true };
  }

  // NOT operator
  if (ast.operator === 'NOT') {
    if (!ast.operand) {
      return { valid: false, error: 'NOT operator requires operand' };
    }
    
    // Recursively validate the operand
    const result = validateTagQueryAST(ast.operand);
    if (!result.valid) {
      return { valid: false, error: `NOT operand: ${result.error}` };
    }
    return { valid: true };
  }

  // Unknown structure
  return { 
    valid: false, 
    error: 'Unknown AST structure - must have type="tag" or operator in [AND, OR, NOT]' 
  };
}

/**
 * Get items that match a tag query
 * 
 * @param {Object} tagQuery - Tag query AST
 * @param {Object} options - Query options
 * @param {boolean} options.publicOnly - Only return public items (default: true)
 * @returns {Array} - Array of matching items
 * 
 * @example
 * const items = getItemsByTagQuery({type: "tag", value: "music"})
 */
export function getItemsByTagQuery(tagQuery, options = {}) {
  const { publicOnly = true } = options;

  // Validate the query first
  const validation = validateTagQueryAST(tagQuery);
  if (!validation.valid) {
    console.error('Invalid tag query:', validation.error);
    return [];
  }

  const db = getDb();
  
  try {
    // Build SQL query
    let sql = 'SELECT * FROM items';
    if (publicOnly) {
      sql += ' WHERE public = 1';
    }
    
    // Get all items (we'll filter in JavaScript for flexibility with complex queries)
    const items = db.prepare(sql).all();
    
    // Filter items by evaluating tag query against each item's tags
    const matchingItems = items.filter(item => {
      // Parse item data JSON
      let itemData;
      try {
        itemData = JSON.parse(item.data || '{}');
      } catch (error) {
        console.warn(`Failed to parse data for item ${item.id}:`, error);
        return false;
      }
      
      // Get tags array (default to empty array if not present)
      const itemTags = itemData.tags || [];
      
      // Evaluate tag query
      return evaluateTagQuery(itemTags, tagQuery);
    });
    
    return matchingItems;
  } catch (error) {
    console.error('Error getting items by tag query:', error);
    return [];
  } finally {
    db.close();
  }
}

/**
 * Get all public collections (for production/visitor view)
 * 
 * @returns {Array} - Array of public collections
 */
export function getPublicCollections() {
  const db = getDb();
  
  try {
    const collections = db.prepare(`
      SELECT * FROM collections 
      WHERE public = 1 
      ORDER BY created_at DESC
    `).all();
    
    // Parse JSON fields
    return collections.map(collection => ({
      ...collection,
      tag_query: JSON.parse(collection.tag_query),
      data: collection.data ? JSON.parse(collection.data) : {},
      public: Boolean(collection.public)
    }));
  } catch (error) {
    console.error('Error getting public collections:', error);
    return [];
  } finally {
    db.close();
  }
}

/**
 * Get all collections (for dev mode/author view)
 * 
 * @returns {Array} - Array of all collections
 */
export function getAllCollections() {
  const db = getDb();
  
  try {
    const collections = db.prepare(`
      SELECT * FROM collections 
      ORDER BY created_at DESC
    `).all();
    
    // Parse JSON fields
    return collections.map(collection => ({
      ...collection,
      tag_query: JSON.parse(collection.tag_query),
      data: collection.data ? JSON.parse(collection.data) : {},
      public: Boolean(collection.public)
    }));
  } catch (error) {
    console.error('Error getting all collections:', error);
    return [];
  } finally {
    db.close();
  }
}

/**
 * Get a single collection by slug
 * 
 * @param {string} slug - Collection slug
 * @param {Object} options - Query options
 * @param {boolean} options.publicOnly - Only return if public (default: true)
 * @returns {Object|null} - Collection or null if not found
 */
export function getCollectionBySlug(slug, options = {}) {
  const { publicOnly = true } = options;
  const db = getDb();
  
  try {
    let sql = 'SELECT * FROM collections WHERE slug = ?';
    if (publicOnly) {
      sql += ' AND public = 1';
    }
    
    const collection = db.prepare(sql).get(slug);
    
    if (!collection) {
      return null;
    }
    
    // Parse JSON fields
    return {
      ...collection,
      tag_query: JSON.parse(collection.tag_query),
      data: collection.data ? JSON.parse(collection.data) : {},
      public: Boolean(collection.public)
    };
  } catch (error) {
    console.error('Error getting collection by slug:', error);
    return null;
  } finally {
    db.close();
  }
}

/**
 * Get all items that belong to a collection (by evaluating its tag query)
 *
 * @param {number} collectionId - Collection ID
 * @param {Object} options - Query options
 * @returns {Array} - Array of items matching the collection's tag query
 */
export function getCollectionItems(collectionId, options = {}) {
  const db = getDb();

  try {
    // Get the collection
    const collection = db.prepare('SELECT * FROM collections WHERE id = ?').get(collectionId);

    if (!collection) {
      return [];
    }

    // Parse tag query
    const tagQuery = JSON.parse(collection.tag_query);

    // Use existing function to get items by tag query
    return getItemsByTagQuery(tagQuery, options);
  } catch (error) {
    console.error('Error getting collection items:', error);
    return [];
  } finally {
    db.close();
  }
}

/**
 * Create a new collection
 *
 * @param {Object} data - Collection data
 * @param {string} data.name - Collection name
 * @param {string} data.slug - URL-friendly slug
 * @param {string} data.description - Collection description (optional)
 * @param {Object} data.tagQuery - Tag query AST
 * @param {boolean} data.public - Whether collection is public (default: false)
 * @param {string} data.viewMode - View mode: 'grid' | 'list' | 'spatial' (default: 'grid')
 * @returns {Object} - Created collection with id
 *
 * @example
 * createCollection({
 *   name: "My Music",
 *   slug: "my-music",
 *   description: "Music I love",
 *   tagQuery: {type: "tag", value: "music"},
 *   public: false,
 *   viewMode: "grid"
 * })
 */
export function createCollection(data) {
  const { name, slug, description = '', tagQuery, public: isPublic = false, viewMode = 'grid' } = data;

  // Validate required fields
  if (!name || !slug || !tagQuery) {
    throw new Error('name, slug, and tagQuery are required');
  }

  // Validate tag query
  const validation = validateTagQueryAST(tagQuery);
  if (!validation.valid) {
    throw new Error(`Invalid tag query: ${validation.error}`);
  }

  const db = getDb();

  try {
    // Check if slug already exists
    const existing = db.prepare('SELECT id FROM collections WHERE slug = ?').get(slug);
    if (existing) {
      throw new Error(`Collection with slug "${slug}" already exists`);
    }

    // Prepare collection data JSON
    const collectionData = {
      description,
      viewMode
    };

    // Insert collection
    const result = db.prepare(`
      INSERT INTO collections (name, slug, tag_query, data, public, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).run(
      name,
      slug,
      JSON.stringify(tagQuery),
      JSON.stringify(collectionData),
      isPublic ? 1 : 0
    );

    // Return created collection
    return {
      id: result.lastInsertRowid,
      name,
      slug,
      tag_query: tagQuery,
      data: collectionData,
      public: isPublic
    };
  } catch (error) {
    console.error('Error creating collection:', error);
    throw error;
  } finally {
    db.close();
  }
}

/**
 * Update an existing collection
 *
 * @param {number} id - Collection ID
 * @param {Object} data - Collection data to update
 * @param {string} data.name - Collection name (optional)
 * @param {string} data.slug - URL-friendly slug (optional)
 * @param {string} data.description - Collection description (optional)
 * @param {Object} data.tagQuery - Tag query AST (optional)
 * @param {boolean} data.public - Whether collection is public (optional)
 * @param {string} data.viewMode - View mode (optional)
 * @returns {Object} - Updated collection
 *
 * @example
 * updateCollection(1, {
 *   name: "Updated Music Collection",
 *   public: true
 * })
 */
export function updateCollection(id, data) {
  const db = getDb();

  try {
    // Get existing collection
    const existing = db.prepare('SELECT * FROM collections WHERE id = ?').get(id);
    if (!existing) {
      throw new Error(`Collection with id ${id} not found`);
    }

    // Parse existing data
    const existingTagQuery = JSON.parse(existing.tag_query);
    const existingData = existing.data ? JSON.parse(existing.data) : {};

    // Prepare updates (only update provided fields)
    const name = data.name !== undefined ? data.name : existing.name;
    const slug = data.slug !== undefined ? data.slug : existing.slug;
    const tagQuery = data.tagQuery !== undefined ? data.tagQuery : existingTagQuery;
    const isPublic = data.public !== undefined ? data.public : Boolean(existing.public);

    // Update data JSON fields
    const collectionData = {
      description: data.description !== undefined ? data.description : existingData.description,
      viewMode: data.viewMode !== undefined ? data.viewMode : existingData.viewMode || 'grid'
    };

    // Validate tag query if provided
    if (data.tagQuery !== undefined) {
      const validation = validateTagQueryAST(tagQuery);
      if (!validation.valid) {
        throw new Error(`Invalid tag query: ${validation.error}`);
      }
    }

    // Check if slug is taken by another collection
    if (data.slug !== undefined && data.slug !== existing.slug) {
      const slugCheck = db.prepare('SELECT id FROM collections WHERE slug = ? AND id != ?').get(slug, id);
      if (slugCheck) {
        throw new Error(`Collection with slug "${slug}" already exists`);
      }
    }

    // Update collection
    db.prepare(`
      UPDATE collections
      SET name = ?, slug = ?, tag_query = ?, data = ?, public = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      name,
      slug,
      JSON.stringify(tagQuery),
      JSON.stringify(collectionData),
      isPublic ? 1 : 0,
      id
    );

    // Return updated collection
    return {
      id,
      name,
      slug,
      tag_query: tagQuery,
      data: collectionData,
      public: isPublic
    };
  } catch (error) {
    console.error('Error updating collection:', error);
    throw error;
  } finally {
    db.close();
  }
}

/**
 * Delete a collection
 *
 * @param {number} id - Collection ID
 * @returns {boolean} - True if deleted successfully
 *
 * @example
 * deleteCollection(1)
 */
export function deleteCollection(id) {
  const db = getDb();

  try {
    // Check if collection exists
    const existing = db.prepare('SELECT id FROM collections WHERE id = ?').get(id);
    if (!existing) {
      throw new Error(`Collection with id ${id} not found`);
    }

    // Delete collection
    db.prepare('DELETE FROM collections WHERE id = ?').run(id);

    // Also delete any associated spatial positions
    db.prepare('DELETE FROM collection_positions WHERE collection_id = ?').run(id);

    return true;
  } catch (error) {
    console.error('Error deleting collection:', error);
    throw error;
  } finally {
    db.close();
  }
}
