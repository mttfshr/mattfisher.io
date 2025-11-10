/**
 * Spatial Service
 * Spec: 001-idea-space-explorer
 * 
 * Core service for managing spatial positions of items within collections.
 * Handles X/Y coordinates, z-index stacking, and viewport state persistence.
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
 * Save or update position and scale for an item within a collection
 * Uses REPLACE to insert or update in one operation
 *
 * Scale is a multiplier applied to the base width (150px).
 * Aspect ratio comes from item.data.thumbnail_width/thumbnail_height.
 *
 * @param {number} collectionId - Collection ID
 * @param {number} itemId - Item ID
 * @param {number} x - X coordinate (can be any real number for infinite canvas)
 * @param {number} y - Y coordinate (can be any real number for infinite canvas)
 * @param {number} [zIndex=0] - Z-index for stacking order (higher = on top)
 * @param {number} [scale=1.0] - Scale multiplier (1.0 = 150px base width)
 * @returns {Object} - {success: boolean, collectionId, itemId, x, y, zIndex, scale}
 *
 * @example
 * savePosition(1, 42, 150.5, -200.3, 5, 1.5)
 * // Returns: {success: true, collectionId: 1, itemId: 42, x: 150.5, y: -200.3, zIndex: 5, scale: 1.5}
 */
export function savePosition(collectionId, itemId, x, y, zIndex = 0, scale = 1.0) {
  const db = getDb();

  try {
    const stmt = db.prepare(`
      REPLACE INTO collection_positions (collection_id, item_id, x, y, z_index, scale)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(collectionId, itemId, x, y, zIndex, scale);

    return {
      success: true,
      collectionId,
      itemId,
      x,
      y,
      zIndex,
      scale
    };
  } catch (error) {
    console.error('Error saving position:', error);

    // Retry once after 1 second
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          const stmt = db.prepare(`
            REPLACE INTO collection_positions (collection_id, item_id, x, y, z_index, scale)
            VALUES (?, ?, ?, ?, ?, ?)
          `);

          stmt.run(collectionId, itemId, x, y, zIndex, scale);

          resolve({
            success: true,
            collectionId,
            itemId,
            x,
            y,
            zIndex,
            scale
          });
        } catch (retryError) {
          console.error('Error saving position (retry):', retryError);
          reject(retryError);
        }
      }, 1000);
    });
  } finally {
    db.close();
  }
}

/**
 * Get all positions for items in a collection
 *
 * @param {number} collectionId - Collection ID
 * @returns {Array<Object>} - Array of {itemId, x, y, zIndex, scale}
 *
 * @example
 * getPositions(1)
 * // Returns: [{itemId: 42, x: 150.5, y: -200.3, zIndex: 5, scale: 1.5}, ...]
 */
export function getPositions(collectionId) {
  const db = getDb();

  try {
    const stmt = db.prepare(`
      SELECT item_id as itemId, x, y, z_index as zIndex,
             COALESCE(scale, 1.0) as scale
      FROM collection_positions
      WHERE collection_id = ?
      ORDER BY z_index ASC
    `);

    return stmt.all(collectionId);
  } catch (error) {
    console.error('Error getting positions:', error);
    return [];
  } finally {
    db.close();
  }
}

/**
 * Save multiple positions efficiently in a single transaction
 *
 * @param {number} collectionId - Collection ID
 * @param {Array<Object>} positions - Array of {itemId, x, y, zIndex, scale}
 * @returns {Object} - {success: boolean, count: number}
 *
 * @example
 * bulkSavePositions(1, [
 *   {itemId: 42, x: 100, y: 200, zIndex: 0, scale: 1.0},
 *   {itemId: 43, x: 300, y: 400, zIndex: 1, scale: 1.5}
 * ])
 * // Returns: {success: true, count: 2}
 */
export function bulkSavePositions(collectionId, positions) {
  const db = getDb();

  try {
    const stmt = db.prepare(`
      REPLACE INTO collection_positions (collection_id, item_id, x, y, z_index, scale)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const transaction = db.transaction((positions) => {
      for (const pos of positions) {
        stmt.run(
          collectionId,
          pos.itemId,
          pos.x,
          pos.y,
          pos.zIndex ?? 0,
          pos.scale ?? 1.0
        );
      }
    });

    transaction(positions);

    return {
      success: true,
      count: positions.length
    };
  } catch (error) {
    console.error('Error bulk saving positions:', error);
    return {
      success: false,
      count: 0,
      error: error.message
    };
  } finally {
    db.close();
  }
}

/**
 * Delete position for an item in a collection
 * 
 * @param {number} collectionId - Collection ID
 * @param {number} itemId - Item ID
 * @returns {Object} - {success: boolean, deleted: boolean}
 */
export function deletePosition(collectionId, itemId) {
  const db = getDb();
  
  try {
    const stmt = db.prepare(`
      DELETE FROM collection_positions
      WHERE collection_id = ? AND item_id = ?
    `);
    
    const result = stmt.run(collectionId, itemId);
    
    return {
      success: true,
      deleted: result.changes > 0
    };
  } catch (error) {
    console.error('Error deleting position:', error);
    return {
      success: false,
      deleted: false,
      error: error.message
    };
  } finally {
    db.close();
  }
}

/**
 * Save viewport state (pan/zoom position) for a collection
 * Stores in collections.data JSON column under viewport_state key
 * 
 * @param {number} collectionId - Collection ID
 * @param {Object} viewportState - {x, y, scale}
 * @returns {Object} - {success: boolean}
 * 
 * @example
 * saveViewportState(1, {x: 100, y: 200, scale: 1.5})
 */
export function saveViewportState(collectionId, viewportState) {
  const db = getDb();
  
  try {
    // Get current data JSON
    const getStmt = db.prepare('SELECT data FROM collections WHERE id = ?');
    const row = getStmt.get(collectionId);
    
    let data = {};
    if (row && row.data) {
      try {
        data = JSON.parse(row.data);
      } catch (e) {
        console.warn('Invalid JSON in collections.data, starting fresh');
      }
    }
    
    // Update viewport_state
    data.viewport_state = viewportState;
    
    // Save back to database
    const updateStmt = db.prepare('UPDATE collections SET data = ? WHERE id = ?');
    updateStmt.run(JSON.stringify(data), collectionId);
    
    return {
      success: true
    };
  } catch (error) {
    console.error('Error saving viewport state:', error);
    return {
      success: false,
      error: error.message
    };
  } finally {
    db.close();
  }
}

/**
 * Get viewport state for a collection
 * Reads from collections.data JSON column
 * 
 * @param {number} collectionId - Collection ID
 * @returns {Object|null} - {x, y, scale} or null if not set
 * 
 * @example
 * getViewportState(1)
 * // Returns: {x: 100, y: 200, scale: 1.5} or null
 */
export function getViewportState(collectionId) {
  const db = getDb();
  
  try {
    const stmt = db.prepare('SELECT data FROM collections WHERE id = ?');
    const row = stmt.get(collectionId);
    
    if (row && row.data) {
      const data = JSON.parse(row.data);
      return data.viewport_state || null;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting viewport state:', error);
    return null;
  } finally {
    db.close();
  }
}

/**
 * Get all collections that contain a specific item
 * Used for the detail overlay "In Collections" section
 *
 * @param {number} itemId - Item ID
 * @returns {Array<Object>} - Array of {id, name, slug}
 *
 * @example
 * getCollectionsForItem(42)
 * // Returns: [{id: 1, name: "Music Projects", slug: "music-projects"}, ...]
 */
export function getCollectionsForItem(itemId) {
  const db = getDb();

  try {
    const stmt = db.prepare(`
      SELECT DISTINCT c.id, c.name, c.slug
      FROM collections c
      INNER JOIN collection_positions cp ON c.id = cp.collection_id
      WHERE cp.item_id = ?
      ORDER BY c.name ASC
    `);

    return stmt.all(itemId);
  } catch (error) {
    console.error('Error getting collections for item:', error);
    return [];
  } finally {
    db.close();
  }
}

export default {
  savePosition,
  getPositions,
  bulkSavePositions,
  deletePosition,
  saveViewportState,
  getViewportState,
  getCollectionsForItem
};
