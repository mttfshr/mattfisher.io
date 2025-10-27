/**
 * Items CRUD Service
 * Spec: 010-multi-type-creative-work
 * Task: T010-004
 * 
 * Service layer for managing items in the database.
 * Handles create, read, update, delete operations with proper JSON parsing.
 */

import Database from 'better-sqlite3';
import { generateSlug } from '../utils/slug.js';

const db = new Database('data/mattfisher.db');

/**
 * Items service - handles all database operations for items
 */
export const itemsService = {
  /**
   * Create new item
   * @param {Object} item - Item data
   * @param {string} item.type - Item type (video, image, sound, etc.)
   * @param {string} item.title - Item title
   * @param {string} [item.slug] - Optional custom slug (auto-generated if not provided)
   * @param {Object} item.data - Type-specific data
   * @param {boolean} [item.public=false] - Public visibility flag
   * @returns {Object} Created item with ID
   */
  create(item) {
    const existingSlugs = this.getAllSlugs();
    const slug = item.slug || generateSlug(item.title, existingSlugs);
    
    const stmt = db.prepare(`
      INSERT INTO items (type, title, slug, data, public, created_at)
      VALUES (?, ?, ?, json(?), ?, datetime('now'))
    `);
    
    const result = stmt.run(
      item.type,
      item.title,
      slug,
      JSON.stringify(item.data || {}),
      item.public ? 1 : 0
    );
    
    return this.getById(result.lastInsertRowid);
  },
  
  /**
   * Get item by ID
   * @param {number} id - Item ID
   * @returns {Object|null} Item or null if not found
   */
  getById(id) {
    const stmt = db.prepare('SELECT * FROM items WHERE id = ?');
    const item = stmt.get(id);
    
    if (item) {
      item.data = JSON.parse(item.data);
      item.public = Boolean(item.public);
    }
    
    return item;
  },
  
  /**
   * Get item by slug
   * @param {string} slug - Item slug
   * @returns {Object|null} Item or null if not found
   */
  getBySlug(slug) {
    const stmt = db.prepare('SELECT * FROM items WHERE slug = ?');
    const item = stmt.get(slug);
    
    if (item) {
      item.data = JSON.parse(item.data);
      item.public = Boolean(item.public);
    }
    
    return item;
  },
  
  /**
   * Get all items (optionally filtered)
   * @param {Object} [filters={}] - Filter options
   * @param {string} [filters.type] - Filter by type
   * @param {boolean} [filters.public] - Filter by public flag
   * @returns {Array} Array of items
   */
  getAll(filters = {}) {
    let query = 'SELECT * FROM items WHERE 1=1';
    const params = [];
    
    if (filters.type) {
      query += ' AND type = ?';
      params.push(filters.type);
    }
    
    if (filters.public !== undefined) {
      query += ' AND public = ?';
      params.push(filters.public ? 1 : 0);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const stmt = db.prepare(query);
    const items = stmt.all(...params);
    
    return items.map(item => ({
      ...item,
      data: JSON.parse(item.data),
      public: Boolean(item.public)
    }));
  },
  
  /**
   * Update item
   * @param {number} id - Item ID
   * @param {Object} updates - Fields to update
   * @returns {Object} Updated item
   */
  update(id, updates) {
    const fields = [];
    const params = [];
    
    if (updates.title !== undefined) {
      fields.push('title = ?');
      params.push(updates.title);
    }
    
    if (updates.slug !== undefined) {
      fields.push('slug = ?');
      params.push(updates.slug);
    }
    
    if (updates.data !== undefined) {
      fields.push('data = json(?)');
      params.push(JSON.stringify(updates.data));
    }
    
    if (updates.public !== undefined) {
      fields.push('public = ?');
      params.push(updates.public ? 1 : 0);
    }
    
    if (fields.length === 0) return this.getById(id);
    
    params.push(id);
    const stmt = db.prepare(`
      UPDATE items SET ${fields.join(', ')} WHERE id = ?
    `);
    
    stmt.run(...params);
    return this.getById(id);
  },
  
  /**
   * Delete item
   * @param {number} id - Item ID
   * @returns {boolean} True if deleted, false if not found
   */
  delete(id) {
    const stmt = db.prepare('DELETE FROM items WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  },
  
  /**
   * Get all slugs (for duplicate checking)
   * @returns {Array<string>} Array of all slugs
   */
  getAllSlugs() {
    const stmt = db.prepare('SELECT slug FROM items');
    return stmt.all().map(row => row.slug);
  },
  
  /**
   * Count items by type
   * @returns {Object} Object with type counts
   */
  countByType() {
    const stmt = db.prepare(`
      SELECT type, COUNT(*) as count 
      FROM items 
      GROUP BY type 
      ORDER BY type
    `);
    
    const results = stmt.all();
    return results.reduce((acc, { type, count }) => {
      acc[type] = count;
      return acc;
    }, {});
  }
};
