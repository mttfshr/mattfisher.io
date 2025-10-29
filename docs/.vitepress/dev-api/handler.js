/**
 * Dev API Handler
 * Handles API requests during development by proxying to Node.js services
 */

import * as collectionService from '../services/collectionService.js';
import * as spatialService from '../services/spatialService.js';
import * as searchService from '../services/searchService.js';
import Database from 'better-sqlite3';

const db = new Database('./data/mattfisher.db');

export async function handleAPIRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;

  // Set CORS headers
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');

  try {
    // Collections API
    if (path === '/api/collections' && req.method === 'GET') {
      const collections = collectionService.getAllCollections();
      res.end(JSON.stringify(collections));
      return;
    }

    // TODO: Implement createCollection in collectionService if needed
    // if (path === '/api/collections' && req.method === 'POST') {
    //   let body = '';
    //   req.on('data', chunk => { body += chunk; });
    //   req.on('end', () => {
    //     const data = JSON.parse(body);
    //     const result = collectionService.createCollection(data);
    //     res.end(JSON.stringify(result));
    //   });
    //   return;
    // }

    if (path === '/api/collections/public' && req.method === 'GET') {
      const collections = collectionService.getPublicCollections();
      res.end(JSON.stringify(collections));
      return;
    }

    if (path.startsWith('/api/collections/') && path.endsWith('/items')) {
      const id = parseInt(path.split('/')[3]);
      const items = collectionService.getCollectionItems(id);
      res.end(JSON.stringify(items));
      return;
    }

    if (path === '/api/items/by-tag-query' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        const { tagQuery } = JSON.parse(body);
        const items = collectionService.getItemsByTagQuery(tagQuery);
        res.end(JSON.stringify(items));
      });
      return;
    }

    // Get all items
    if (path === '/api/items' && req.method === 'GET') {
      const items = db.prepare('SELECT * FROM items').all();
      // Parse JSON data field
      const parsedItems = items.map(item => ({
        ...item,
        data: JSON.parse(item.data)
      }));
      res.end(JSON.stringify({ success: true, items: parsedItems }));
      return;
    }

    // Spatial API (Spec 001)
    // Get positions for a collection
    if (path.match(/^\/api\/collections\/\d+\/positions$/) && req.method === 'GET') {
      const collectionId = parseInt(path.split('/')[3]);
      const positions = spatialService.getPositions(collectionId);
      res.end(JSON.stringify(positions));
      return;
    }

    // Save position (with size support)
    if (path === '/api/positions' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        const { collectionId, itemId, x, y, zIndex, size } = JSON.parse(body);
        const result = spatialService.savePosition(collectionId, itemId, x, y, zIndex, size);
        res.end(JSON.stringify(result));
      });
      return;
    }

    // Get collections for an item
    if (path.match(/^\/api\/items\/\d+\/collections$/) && req.method === 'GET') {
      const itemId = parseInt(path.split('/')[3]);
      const collections = spatialService.getCollectionsForItem(itemId);
      res.end(JSON.stringify(collections));
      return;
    }

    // Get viewport state for a collection
    if (path.match(/^\/api\/collections\/\d+\/viewport$/) && req.method === 'GET') {
      const collectionId = parseInt(path.split('/')[3]);
      const viewport = spatialService.getViewportState(collectionId);
      res.end(JSON.stringify(viewport));
      return;
    }

    // Save viewport state
    if (path === '/api/viewport' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        const { collectionId, viewportState } = JSON.parse(body);
        const result = spatialService.saveViewportState(collectionId, viewportState);
        res.end(JSON.stringify(result));
      });
      return;
    }

    // Search API (Spec 001 - Phase 6)
    // Search across all items
    if (path === '/api/search' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        const { query, options } = JSON.parse(body);
        const results = searchService.search(query, options);
        res.end(JSON.stringify(results));
      });
      return;
    }

    // Search within a specific collection
    if (path.match(/^\/api\/collections\/\d+\/search$/) && req.method === 'POST') {
      const collectionId = parseInt(path.split('/')[3]);
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        const { query, options } = JSON.parse(body);
        const results = searchService.searchInCollection(collectionId, query, options);
        res.end(JSON.stringify(results));
      });
      return;
    }

    // Search with filters
    if (path === '/api/search/filters' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        const { query, filters } = JSON.parse(body);
        const results = searchService.searchWithFilters(query, filters);
        res.end(JSON.stringify(results));
      });
      return;
    }

    // Get search suggestions
    if (path === '/api/search/suggestions' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        const { partialQuery, limit } = JSON.parse(body);
        const suggestions = searchService.getSuggestions(partialQuery, limit);
        res.end(JSON.stringify(suggestions));
      });
      return;
    }

    // Log API (Spec 005) - CRUD operations for log entries
    // Get all log entries (dev mode only)
    if (path === '/api/log' && req.method === 'GET') {
      const entries = db.prepare(`
        SELECT * FROM items WHERE type = 'log' ORDER BY created_at DESC
      `).all();

      // Parse JSON data field
      const parsedEntries = entries.map(entry => ({
        ...entry,
        data: JSON.parse(entry.data),
        public: Boolean(entry.public)
      }));

      res.end(JSON.stringify({ success: true, entries: parsedEntries, count: parsedEntries.length }));
      return;
    }

    // Create new log entry
    if (path === '/api/log' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const { title, slug, content, excerpt, tags, publish_date, public: isPublic } = JSON.parse(body);

          // Validate required fields
          if (!slug || !content || !publish_date) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Missing required fields: slug, content, publish_date' }));
            return;
          }

          // Check if slug already exists
          const existing = db.prepare('SELECT id FROM items WHERE slug = ?').get(slug);
          if (existing) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Slug already exists' }));
            return;
          }

          // Prepare data JSON
          const data = {
            content,
            excerpt: excerpt || null,
            tags: tags || [],
            publish_date,
            description: '',
            related_work: []
          };

          // Insert log entry
          const result = db.prepare(`
            INSERT INTO items (type, title, slug, data, public, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
          `).run('log', title || null, slug, JSON.stringify(data), isPublic ? 1 : 0);

          // Return created entry
          const created = db.prepare('SELECT * FROM items WHERE id = ?').get(result.lastInsertRowid);
          res.end(JSON.stringify({
            success: true,
            entry: {
              ...created,
              data: JSON.parse(created.data)
            }
          }));
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    // Update log entry
    if (path.match(/^\/api\/log\/\d+$/) && req.method === 'PUT') {
      const id = parseInt(path.split('/')[3]);
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const { title, slug, content, excerpt, tags, publish_date, public: isPublic } = JSON.parse(body);

          // Check if entry exists and is a log entry
          const existing = db.prepare('SELECT * FROM items WHERE id = ? AND type = ?').get(id, 'log');
          if (!existing) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Log entry not found' }));
            return;
          }

          // Check if slug is taken by another entry
          const slugCheck = db.prepare('SELECT id FROM items WHERE slug = ? AND id != ?').get(slug, id);
          if (slugCheck) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Slug already exists' }));
            return;
          }

          // Prepare data JSON
          const data = {
            content,
            excerpt: excerpt || null,
            tags: tags || [],
            publish_date,
            description: '',
            related_work: []
          };

          // Update log entry
          db.prepare(`
            UPDATE items
            SET title = ?, slug = ?, data = ?, public = ?, updated_at = datetime('now')
            WHERE id = ? AND type = 'log'
          `).run(title || null, slug, JSON.stringify(data), isPublic ? 1 : 0, id);

          // Return updated entry
          const updated = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
          res.end(JSON.stringify({
            success: true,
            entry: {
              ...updated,
              data: JSON.parse(updated.data)
            }
          }));
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    // Delete log entry
    if (path.match(/^\/api\/log\/\d+$/) && req.method === 'DELETE') {
      const id = parseInt(path.split('/')[3]);

      // Check if entry exists and is a log entry
      const existing = db.prepare('SELECT * FROM items WHERE id = ? AND type = ?').get(id, 'log');
      if (!existing) {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Log entry not found' }));
        return;
      }

      // Delete log entry
      db.prepare('DELETE FROM items WHERE id = ? AND type = ?').run(id, 'log');

      // Also delete any associated collection positions
      db.prepare('DELETE FROM collection_positions WHERE item_id = ?').run(id);

      res.end(JSON.stringify({ success: true, id }));
      return;
    }

    // Notes API (Spec 011) - CRUD operations for notes
    // Get all notes (dev mode only)
    if (path === '/api/notes' && req.method === 'GET') {
      const notes = db.prepare(`
        SELECT * FROM items WHERE type = 'note' ORDER BY updated_at DESC
      `).all();

      // Parse JSON data field
      const parsedNotes = notes.map(note => ({
        ...note,
        data: JSON.parse(note.data),
        public: Boolean(note.public)
      }));

      res.end(JSON.stringify({ success: true, notes: parsedNotes, count: parsedNotes.length }));
      return;
    }

    // Create new note
    if (path === '/api/notes' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const { title, slug, content, excerpt, tags, public: isPublic } = JSON.parse(body);

          // Validate required fields
          if (!title || !slug || !content) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Missing required fields: title, slug, content' }));
            return;
          }

          // Check if slug already exists
          const existing = db.prepare('SELECT id FROM items WHERE slug = ?').get(slug);
          if (existing) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Slug already exists' }));
            return;
          }

          // Prepare data JSON
          const data = {
            content,
            excerpt: excerpt || null,
            tags: tags || [],
            description: ''
          };

          // Insert note
          const result = db.prepare(`
            INSERT INTO items (type, title, slug, data, public, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
          `).run('note', title, slug, JSON.stringify(data), isPublic ? 1 : 0);

          // Return created note
          const created = db.prepare('SELECT * FROM items WHERE id = ?').get(result.lastInsertRowid);
          res.end(JSON.stringify({
            success: true,
            note: {
              ...created,
              data: JSON.parse(created.data)
            }
          }));
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    // Update note
    if (path.match(/^\/api\/notes\/\d+$/) && req.method === 'PUT') {
      const id = parseInt(path.split('/')[3]);
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const { title, slug, content, excerpt, tags, public: isPublic } = JSON.parse(body);

          // Check if note exists and is a note entry
          const existing = db.prepare('SELECT * FROM items WHERE id = ? AND type = ?').get(id, 'note');
          if (!existing) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Note not found' }));
            return;
          }

          // Check if slug is taken by another entry
          const slugCheck = db.prepare('SELECT id FROM items WHERE slug = ? AND id != ?').get(slug, id);
          if (slugCheck) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Slug already exists' }));
            return;
          }

          // Prepare data JSON
          const data = {
            content,
            excerpt: excerpt || null,
            tags: tags || [],
            description: ''
          };

          // Update note - critically, updated_at changes to move note to top of list
          db.prepare(`
            UPDATE items
            SET title = ?, slug = ?, data = ?, public = ?, updated_at = datetime('now')
            WHERE id = ? AND type = 'note'
          `).run(title, slug, JSON.stringify(data), isPublic ? 1 : 0, id);

          // Return updated note
          const updated = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
          res.end(JSON.stringify({
            success: true,
            note: {
              ...updated,
              data: JSON.parse(updated.data)
            }
          }));
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    // Delete note
    if (path.match(/^\/api\/notes\/\d+$/) && req.method === 'DELETE') {
      const id = parseInt(path.split('/')[3]);

      // Check if note exists and is a note entry
      const existing = db.prepare('SELECT * FROM items WHERE id = ? AND type = ?').get(id, 'note');
      if (!existing) {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Note not found' }));
        return;
      }

      // Delete note
      db.prepare('DELETE FROM items WHERE id = ? AND type = ?').run(id, 'note');

      // Also delete any associated collection positions
      db.prepare('DELETE FROM collection_positions WHERE item_id = ?').run(id);

      res.end(JSON.stringify({ success: true, id }));
      return;
    }

    // Database Admin API
    if (path.startsWith('/api/db/table/') && req.method === 'GET') {
      const tableName = path.split('/')[4];
      // Validate table name to prevent SQL injection
      const validTables = ['items', 'collections', 'collection_positions'];
      if (!validTables.includes(tableName)) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Invalid table name' }));
        return;
      }

      const rows = db.prepare(`SELECT * FROM ${tableName}`).all();
      res.end(JSON.stringify(rows));
      return;
    }

    // 404
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Not found' }));
  } catch (error) {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: error.message }));
  }
}
