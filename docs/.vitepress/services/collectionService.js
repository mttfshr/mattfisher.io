import Database from 'better-sqlite3';

const db = new Database('./data/mattfisher.db');

export const collectionService = {
  /**
   * Evaluate tag query AST against item tags
   * @param {string[]} itemTags - Array of tags from item (e.g., ['music', 'jazz'])
   * @param {Object} ast - Tag query AST node
   * @returns {boolean} True if item matches query
   */
  evaluateTagQuery(itemTags, ast) {
    // Base case: tag node
    if (ast.type === 'tag') {
      // Tag values in AST may or may not have # prefix
      const tagValue = ast.value.startsWith('#') ? ast.value.slice(1) : ast.value;
      return itemTags.includes(tagValue);
    }

    // AND: all operands must match
    if (ast.operator === 'AND') {
      return ast.operands.every(operand => this.evaluateTagQuery(itemTags, operand));
    }

    // OR: any operand must match
    if (ast.operator === 'OR') {
      return ast.operands.some(operand => this.evaluateTagQuery(itemTags, operand));
    }

    // NOT: operand must not match
    if (ast.operator === 'NOT') {
      return !this.evaluateTagQuery(itemTags, ast.operand);
    }

    // Invalid AST node
    return false;
  },

  /**
   * Validate tag query AST structure
   * @param {Object} ast - Tag query AST to validate
   * @returns {{valid: boolean, error?: string}} Validation result
   */
  validateTagQueryAST(ast) {
    if (typeof ast !== 'object' || ast === null) {
      return { valid: false, error: 'Query must be an object' };
    }

    // Tag node
    if (ast.type === 'tag') {
      if (!ast.value || typeof ast.value !== 'string') {
        return { valid: false, error: 'Tag value must be a non-empty string' };
      }
      return { valid: true };
    }

    // AND/OR nodes
    if (ast.operator === 'AND' || ast.operator === 'OR') {
      if (!Array.isArray(ast.operands) || ast.operands.length === 0) {
        return { valid: false, error: `${ast.operator} requires non-empty operands array` };
      }
      for (const operand of ast.operands) {
        const result = this.validateTagQueryAST(operand);
        if (!result.valid) return result;
      }
      return { valid: true };
    }

    // NOT node
    if (ast.operator === 'NOT') {
      if (!ast.operand) {
        return { valid: false, error: 'NOT requires operand field' };
      }
      return this.validateTagQueryAST(ast.operand);
    }

    return { valid: false, error: `Unknown operator or type: ${JSON.stringify(ast)}` };
  },

  /**
   * Create new collection
   * @param {Object} params - Collection parameters
   * @param {string} params.name - Collection name
   * @param {string} params.slug - URL-safe slug
   * @param {string} [params.description] - Description
   * @param {Object} params.tagQuery - Tag query AST
   * @param {string} [params.visibility='private'] - 'public' or 'private' (will convert to boolean)
   * @returns {Object} Created collection or error
   */
  createCollection({ name, slug, description, tagQuery, visibility = 'private' }) {
    // Validate tag query AST
    const validation = this.validateTagQueryAST(tagQuery);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    // Check slug uniqueness
    const existing = db.prepare('SELECT id FROM collections WHERE slug = ?').get(slug);
    if (existing) {
      return { success: false, error: 'Slug must be unique' };
    }

    // Convert visibility string to boolean (matching items table pattern)
    const isPublic = visibility === 'public' ? 1 : 0;

    try {
      const result = db.prepare(`
        INSERT INTO collections (name, slug, description, tag_query, public)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        name,
        slug,
        description || null,
        JSON.stringify(tagQuery),
        isPublic
      );

      // Fetch and return created collection
      const collection = db.prepare('SELECT * FROM collections WHERE id = ?').get(result.lastInsertRowid);
      return {
        success: true,
        collection: {
          ...collection,
          tag_query: JSON.parse(collection.tag_query),
          data: collection.data ? JSON.parse(collection.data) : {},
          public: Boolean(collection.public)
        }
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  /**
   * Get all items matching a tag query
   * @param {Object} tagQuery - Tag query AST
   * @returns {Array} Matching items
   */
  getItemsByTagQuery(tagQuery) {
    // Get all items from database
    const allItems = db.prepare('SELECT * FROM items').all();

    // Filter by tag query
    return allItems.filter(item => {
      const itemData = JSON.parse(item.data || '{}');
      const itemTags = itemData.tags || [];
      return this.evaluateTagQuery(itemTags, tagQuery);
    }).map(item => ({
      ...item,
      data: JSON.parse(item.data),
      public: Boolean(item.public)
    }));
  },

  /**
   * Get public collections only (for Show mode/build)
   * @returns {Array} Public collections
   */
  getPublicCollections() {
    const collections = db.prepare('SELECT * FROM collections WHERE public = 1').all();
    return collections.map(c => ({
      ...c,
      tag_query: JSON.parse(c.tag_query),
      data: c.data ? JSON.parse(c.data) : {},
      public: Boolean(c.public)
    }));
  },

  /**
   * Get all collections (for dev mode)
   * @returns {Array} All collections
   */
  getAllCollections() {
    const collections = db.prepare('SELECT * FROM collections ORDER BY created_at DESC').all();
    return collections.map(c => ({
      ...c,
      tag_query: JSON.parse(c.tag_query),
      data: c.data ? JSON.parse(c.data) : {},
      public: Boolean(c.public)
    }));
  },

  /**
   * Update collection
   * @param {number} id - Collection ID
   * @param {Object} updates - Fields to update
   * @returns {Object} Updated collection or error
   */
  updateCollection(id, updates) {
    const fields = [];
    const params = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      params.push(updates.name);
    }

    if (updates.slug !== undefined) {
      // Check slug uniqueness if changing
      const existing = db.prepare('SELECT id FROM collections WHERE slug = ? AND id != ?').get(updates.slug, id);
      if (existing) {
        return { success: false, error: 'Slug must be unique' };
      }
      fields.push('slug = ?');
      params.push(updates.slug);
    }

    if (updates.description !== undefined) {
      fields.push('description = ?');
      params.push(updates.description);
    }

    if (updates.tagQuery !== undefined) {
      // Validate new tag query
      const validation = this.validateTagQueryAST(updates.tagQuery);
      if (!validation.valid) {
        return { success: false, error: validation.error };
      }
      fields.push('tag_query = ?');
      params.push(JSON.stringify(updates.tagQuery));
    }

    if (updates.visibility !== undefined) {
      const isPublic = updates.visibility === 'public' ? 1 : 0;
      fields.push('public = ?');
      params.push(isPublic);
    }

    if (fields.length === 0) {
      return { success: false, error: 'No fields to update' };
    }

    fields.push('updated_at = datetime("now")');
    params.push(id);

    try {
      db.prepare(`
        UPDATE collections
        SET ${fields.join(', ')}
        WHERE id = ?
      `).run(...params);

      const collection = db.prepare('SELECT * FROM collections WHERE id = ?').get(id);
      return {
        success: true,
        collection: {
          ...collection,
          tag_query: JSON.parse(collection.tag_query),
          data: collection.data ? JSON.parse(collection.data) : {},
          public: Boolean(collection.public)
        }
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  /**
   * Get collection items (convenience method)
   * @param {number} collectionId - Collection ID
   * @returns {Array} Items matching collection's tag query
   */
  getCollectionItems(collectionId) {
    const collection = db.prepare('SELECT * FROM collections WHERE id = ?').get(collectionId);
    if (!collection) return [];

    const tagQuery = JSON.parse(collection.tag_query);
    return this.getItemsByTagQuery(tagQuery);
  }
};
