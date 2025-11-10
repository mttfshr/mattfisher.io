/**
 * Dev API Handler
 * Handles API requests during development by proxying to Node.js services
 */

import * as collectionService from '../services/collectionService.js';
import * as spatialService from '../services/spatialService.js';
import * as searchService from '../services/searchService.js';
import Database from 'better-sqlite3';
import BookService from '../../../scripts/services/book-service.js';
import MovieService from '../../../scripts/services/movie-service.js';
import InputParserService from '../../../scripts/services/input-parser-service.js';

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

    // Create collection
    if (path === '/api/collections' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const data = JSON.parse(body);
          const result = collectionService.createCollection(data);
          res.end(JSON.stringify({ success: true, collection: result }));
        } catch (error) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, error: error.message }));
        }
      });
      return;
    }

    // Update collection
    if (path.match(/^\/api\/collections\/\d+$/) && req.method === 'PUT') {
      const id = parseInt(path.split('/')[3]);
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const data = JSON.parse(body);
          const result = collectionService.updateCollection(id, data);
          res.end(JSON.stringify({ success: true, collection: result }));
        } catch (error) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, error: error.message }));
        }
      });
      return;
    }

    // Delete collection
    if (path.match(/^\/api\/collections\/\d+$/) && req.method === 'DELETE') {
      const id = parseInt(path.split('/')[3]);
      try {
        collectionService.deleteCollection(id);
        res.end(JSON.stringify({ success: true, id }));
      } catch (error) {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: error.message }));
      }
      return;
    }

    if (path === '/api/collections/public' && req.method === 'GET') {
      const collections = collectionService.getPublicCollections();
      res.end(JSON.stringify(collections));
      return;
    }

    if (path.startsWith('/api/collections/') && path.endsWith('/items')) {
      const id = parseInt(path.split('/')[3]);
      // In dev mode, show all items (public and private)
      const items = collectionService.getCollectionItems(id, { publicOnly: false });

      // Parse JSON data field for each item
      const parsedItems = items.map(item => ({
        ...item,
        data: JSON.parse(item.data || '{}')
      }));

      res.end(JSON.stringify(parsedItems));
      return;
    }

    if (path === '/api/items/by-tag-query' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        const { tagQuery } = JSON.parse(body);
        // In dev mode, show all items (public and private)
        const items = collectionService.getItemsByTagQuery(tagQuery, { publicOnly: false });

        // Parse JSON data field for each item
        const parsedItems = items.map(item => ({
          ...item,
          data: JSON.parse(item.data || '{}')
        }));

        res.end(JSON.stringify(parsedItems));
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

    // Save position (with scale support)
    if (path === '/api/positions' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        const { collectionId, itemId, x, y, zIndex, scale } = JSON.parse(body);
        const result = spatialService.savePosition(collectionId, itemId, x, y, zIndex, scale);
        res.end(JSON.stringify(result));
      });
      return;
    }

    // Bulk save positions (for undo/redo)
    if (path === '/api/positions/bulk' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        const { collectionId, positions } = JSON.parse(body);
        const result = spatialService.bulkSavePositions(collectionId, positions);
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

    // Sync API (Spec 002) - Social bookmark sync endpoints
    // Sync YouTube liked videos
    if (path === '/api/sync/youtube' && req.method === 'POST') {
      const { spawn } = await import('child_process');

      try {
        const syncProcess = spawn('node', ['scripts/sync-youtube.js']);
        let output = '';
        let errorOutput = '';

        syncProcess.stdout.on('data', (data) => {
          output += data.toString();
        });

        syncProcess.stderr.on('data', (data) => {
          errorOutput += data.toString();
        });

        syncProcess.on('close', (code) => {
          if (code === 0) {
            // Parse output for stats
            const stats = {
              platform: 'youtube',
              success: true,
              output: output,
              timestamp: new Date().toISOString()
            };
            res.end(JSON.stringify(stats));
          } else {
            res.statusCode = 500;
            res.end(JSON.stringify({
              platform: 'youtube',
              success: false,
              error: errorOutput || output,
              timestamp: new Date().toISOString()
            }));
          }
        });
      } catch (error) {
        res.statusCode = 500;
        res.end(JSON.stringify({
          platform: 'youtube',
          success: false,
          error: error.message
        }));
      }
      return;
    }

    // Sync Spotify saved tracks
    if (path === '/api/sync/spotify' && req.method === 'POST') {
      const { spawn } = await import('child_process');

      try {
        const syncProcess = spawn('node', ['scripts/sync-spotify.js']);
        let output = '';
        let errorOutput = '';

        syncProcess.stdout.on('data', (data) => {
          output += data.toString();
        });

        syncProcess.stderr.on('data', (data) => {
          errorOutput += data.toString();
        });

        syncProcess.on('close', (code) => {
          if (code === 0) {
            res.end(JSON.stringify({
              platform: 'spotify',
              success: true,
              output: output,
              timestamp: new Date().toISOString()
            }));
          } else {
            res.statusCode = 500;
            res.end(JSON.stringify({
              platform: 'spotify',
              success: false,
              error: errorOutput || output,
              timestamp: new Date().toISOString()
            }));
          }
        });
      } catch (error) {
        res.statusCode = 500;
        res.end(JSON.stringify({
          platform: 'spotify',
          success: false,
          error: error.message
        }));
      }
      return;
    }

    // Sync Vimeo liked videos
    if (path === '/api/sync/vimeo' && req.method === 'POST') {
      const { spawn } = await import('child_process');

      try {
        const syncProcess = spawn('node', ['scripts/sync-vimeo.js']);
        let output = '';
        let errorOutput = '';

        syncProcess.stdout.on('data', (data) => {
          output += data.toString();
        });

        syncProcess.stderr.on('data', (data) => {
          errorOutput += data.toString();
        });

        syncProcess.on('close', (code) => {
          if (code === 0) {
            res.end(JSON.stringify({
              platform: 'vimeo',
              success: true,
              output: output,
              timestamp: new Date().toISOString()
            }));
          } else {
            res.statusCode = 500;
            res.end(JSON.stringify({
              platform: 'vimeo',
              success: false,
              error: errorOutput || output,
              timestamp: new Date().toISOString()
            }));
          }
        });
      } catch (error) {
        res.statusCode = 500;
        res.end(JSON.stringify({
          platform: 'vimeo',
          success: false,
          error: error.message
        }));
      }
      return;
    }

    // Sync Pinterest saved pins
    if (path === '/api/sync/pinterest' && req.method === 'POST') {
      const { spawn } = await import('child_process');

      try {
        const syncProcess = spawn('node', ['scripts/sync-pinterest.js']);
        let output = '';
        let errorOutput = '';

        syncProcess.stdout.on('data', (data) => {
          output += data.toString();
        });

        syncProcess.stderr.on('data', (data) => {
          errorOutput += data.toString();
        });

        syncProcess.on('close', (code) => {
          if (code === 0) {
            res.end(JSON.stringify({
              platform: 'pinterest',
              success: true,
              output: output,
              timestamp: new Date().toISOString()
            }));
          } else {
            res.statusCode = 500;
            res.end(JSON.stringify({
              platform: 'pinterest',
              success: false,
              error: errorOutput || output,
              timestamp: new Date().toISOString()
            }));
          }
        });
      } catch (error) {
        res.statusCode = 500;
        res.end(JSON.stringify({
          platform: 'pinterest',
          success: false,
          error: error.message
        }));
      }
      return;
    }

    // Sync GitHub starred repos
    if (path === '/api/sync/github' && req.method === 'POST') {
      const { spawn } = await import('child_process');

      try {
        const syncProcess = spawn('node', ['scripts/sync-github.js']);
        let output = '';
        let errorOutput = '';

        syncProcess.stdout.on('data', (data) => {
          output += data.toString();
        });

        syncProcess.stderr.on('data', (data) => {
          errorOutput += data.toString();
        });

        syncProcess.on('close', (code) => {
          if (code === 0) {
            res.end(JSON.stringify({
              platform: 'github',
              success: true,
              output: output,
              timestamp: new Date().toISOString()
            }));
          } else {
            res.statusCode = 500;
            res.end(JSON.stringify({
              platform: 'github',
              success: false,
              error: errorOutput || output,
              timestamp: new Date().toISOString()
            }));
          }
        });
      } catch (error) {
        res.statusCode = 500;
        res.end(JSON.stringify({
          platform: 'github',
          success: false,
          error: error.message
        }));
      }
      return;
    }

    // Sync all platforms
    if (path === '/api/sync/all' && req.method === 'POST') {
      const { spawn } = await import('child_process');

      try {
        const syncProcess = spawn('node', ['scripts/sync-all.js']);
        let output = '';
        let errorOutput = '';

        syncProcess.stdout.on('data', (data) => {
          output += data.toString();
        });

        syncProcess.stderr.on('data', (data) => {
          errorOutput += data.toString();
        });

        syncProcess.on('close', (code) => {
          if (code === 0) {
            res.end(JSON.stringify({
              platform: 'all',
              success: true,
              output: output,
              timestamp: new Date().toISOString()
            }));
          } else {
            res.statusCode = 500;
            res.end(JSON.stringify({
              platform: 'all',
              success: false,
              error: errorOutput || output,
              timestamp: new Date().toISOString()
            }));
          }
        });
      } catch (error) {
        res.statusCode = 500;
        res.end(JSON.stringify({
          platform: 'all',
          success: false,
          error: error.message
        }));
      }
      return;
    }

    // Book Search API (Spec 002 extension)
    // Search for books by ISBN or title
    if (path === '/api/books/search' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { isbn, title, author } = JSON.parse(body);
          const bookService = new BookService();

          if (isbn) {
            // Search by ISBN
            const book = await bookService.searchByISBN(isbn);
            res.end(JSON.stringify({ success: true, book }));
          } else if (title) {
            // Search by title
            const books = await bookService.searchByTitle(title, author);
            res.end(JSON.stringify({ success: true, books }));
          } else {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'ISBN or title required' }));
          }
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: error.message }));
        }
      });
      return;
    }

    // Create pin from book metadata
    if (path === '/api/pins/create' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { bookMetadata, options } = JSON.parse(body);
          const bookService = new BookService();

          // Transform to pin format
          const pinData = bookService.transformToPinFormat(bookMetadata, options);

          // Check for duplicate
          const sourceUrl = pinData.data.source_url;
          const existing = db.prepare(`
            SELECT id FROM items
            WHERE type = 'pin'
            AND json_extract(data, '$.source_url') = ?
          `).get(sourceUrl);

          if (existing) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'This book is already in your pins' }));
            return;
          }

          // Insert pin
          const result = db.prepare(`
            INSERT INTO items (type, title, slug, data, public, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
          `).run(
            pinData.type,
            pinData.title,
            pinData.slug,
            JSON.stringify(pinData.data),
            pinData.public
          );

          res.end(JSON.stringify({
            success: true,
            pin: {
              id: result.lastInsertRowid,
              ...pinData
            }
          }));
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: error.message }));
        }
      });
      return;
    }

    // Quick Create Pin - Universal Input Handler (Spec 002 extension)
    // Auto-detect identifier type and create pin
    if (path === '/api/pins/quick-create' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { input } = JSON.parse(body);

          if (!input || !input.trim()) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Input is required' }));
            return;
          }

          // Parse input to detect type
          const parserService = new InputParserService();
          const parsedInput = parserService.parse(input);

          if (parsedInput.type === 'unknown') {
            res.statusCode = 400;
            res.end(JSON.stringify({
              error: 'Unable to recognize identifier type',
              parsedInput
            }));
            return;
          }

          let pinData = null;

          // Route to appropriate service based on detected type
          if (parsedInput.type === 'isbn') {
            // Book (ISBN)
            const bookService = new BookService();
            const bookMetadata = await bookService.searchByISBN(parsedInput.value);
            pinData = bookService.transformToPinFormat(bookMetadata);
          } else if (parsedInput.type === 'imdb') {
            // Movie (IMDb ID)
            const movieService = new MovieService();
            const movieMetadata = await movieService.getByIMDbID(parsedInput.value);
            pinData = movieService.transformToPinFormat(movieMetadata);
          } else if (parsedInput.type === 'tmdb') {
            // Movie (TMDB ID)
            const movieService = new MovieService();
            const movieMetadata = await movieService.getByTMDBID(parsedInput.value);
            pinData = movieService.transformToPinFormat(movieMetadata);
          } else {
            // Unsupported type for now
            res.statusCode = 400;
            res.end(JSON.stringify({
              error: `Type "${parsedInput.type}" is detected but not yet implemented`,
              parsedInput
            }));
            return;
          }

          // Check for duplicate
          const sourceUrl = pinData.data.source_url;
          const existing = db.prepare(`
            SELECT id FROM items
            WHERE type = 'pin'
            AND json_extract(data, '$.source_url') = ?
          `).get(sourceUrl);

          if (existing) {
            res.statusCode = 400;
            res.end(JSON.stringify({
              error: 'This item is already in your pins',
              existingPinId: existing.id
            }));
            return;
          }

          // Insert pin
          const result = db.prepare(`
            INSERT INTO items (type, title, slug, data, public, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
          `).run(
            pinData.type,
            pinData.title,
            pinData.slug,
            JSON.stringify(pinData.data),
            pinData.public
          );

          res.end(JSON.stringify({
            success: true,
            parsedInput,
            pin: {
              id: result.lastInsertRowid,
              ...pinData
            }
          }));
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: error.message }));
        }
      });
      return;
    }

    // Tag Management API (Spec 015)
    // Get all tags with usage counts
    if (path === '/api/tags/stats' && req.method === 'GET') {
      try {
        const items = db.prepare('SELECT data FROM items').all();
        const tagCounts = {};

        items.forEach(item => {
          const data = JSON.parse(item.data);
          const tags = data.tags || [];
          tags.forEach(tag => {
            tagCounts[tag] = (tagCounts[tag] || 0) + 1;
          });
        });

        const tags = Object.entries(tagCounts)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count);

        res.end(JSON.stringify({ success: true, tags }));
      } catch (error) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: error.message }));
      }
      return;
    }

    // Update tags for a single item
    if (path.match(/^\/api\/items\/\d+\/tags$/) && req.method === 'PATCH') {
      const itemId = parseInt(path.split('/')[3]);

      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const { add = [], remove = [] } = JSON.parse(body);

          // Get current item
          const item = db.prepare('SELECT data FROM items WHERE id = ?').get(itemId);
          if (!item) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Item not found' }));
            return;
          }

          const data = JSON.parse(item.data);
          let tags = new Set(data.tags || []);

          // Add new tags
          add.forEach(tag => tags.add(tag));

          // Remove specified tags
          remove.forEach(tag => tags.delete(tag));

          // Update data
          data.tags = Array.from(tags);

          // Save to database
          db.prepare('UPDATE items SET data = ?, updated_at = datetime(\'now\') WHERE id = ?')
            .run(JSON.stringify(data), itemId);

          res.end(JSON.stringify({
            success: true,
            tags: data.tags,
            message: `Tags updated for item ${itemId}`
          }));
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: error.message }));
        }
      });
      return;
    }

    // Bulk update tags for multiple items (Spec 015 Phase 2, T2.5)
    if (path === '/api/items/bulk/tags' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const { itemIds = [], add = [], remove = [] } = JSON.parse(body);

          if (!Array.isArray(itemIds) || itemIds.length === 0) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'itemIds array is required and must not be empty' }));
            return;
          }

          let updatedCount = 0;

          // Use transaction for atomic updates
          const transaction = db.transaction(() => {
            const updateStmt = db.prepare('UPDATE items SET data = ?, updated_at = datetime(\'now\') WHERE id = ?');

            itemIds.forEach(itemId => {
              // Get current item
              const item = db.prepare('SELECT data FROM items WHERE id = ?').get(itemId);
              if (!item) {
                console.warn(`Item ${itemId} not found, skipping`);
                return;
              }

              const data = JSON.parse(item.data);
              let tags = new Set(data.tags || []);

              // Add new tags
              add.forEach(tag => tags.add(tag));

              // Remove specified tags
              remove.forEach(tag => tags.delete(tag));

              // Update data
              data.tags = Array.from(tags);

              // Save to database
              updateStmt.run(JSON.stringify(data), itemId);
              updatedCount++;
            });
          });

          // Execute transaction
          transaction();

          res.end(JSON.stringify({
            success: true,
            updatedCount,
            message: `Tags updated for ${updatedCount} item${updatedCount === 1 ? '' : 's'}`
          }));
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: error.message }));
        }
      });
      return;
    }

    // Get untagged items (Spec 015 Phase 3, T3.2)
    if (path === '/api/items/untagged' && req.method === 'GET') {
      try {
        const items = db.prepare('SELECT id, type, title, public, data FROM items').all();
        const untagged = items
          .filter(item => {
            const data = JSON.parse(item.data);
            return !data.tags || data.tags.length === 0;
          })
          .map(item => ({
            id: item.id,
            type: item.type,
            title: item.title,
            public: Boolean(item.public)
          }));

        res.end(JSON.stringify({ success: true, items: untagged }));
      } catch (error) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: error.message }));
      }
      return;
    }

    // Merge tags (Spec 015 Phase 3, T3.3)
    if (path === '/api/tags/merge' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const { sourceTags, targetTag } = JSON.parse(body);

          if (!Array.isArray(sourceTags) || !targetTag) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'sourceTags array and targetTag are required' }));
            return;
          }

          let itemsUpdated = 0;

          // Use transaction for atomic updates
          const transaction = db.transaction(() => {
            const items = db.prepare('SELECT id, data FROM items').all();
            const updateStmt = db.prepare('UPDATE items SET data = ?, updated_at = datetime(\'now\') WHERE id = ?');

            items.forEach(item => {
              const data = JSON.parse(item.data);
              const tags = new Set(data.tags || []);
              let modified = false;

              // Check if item has any of the source tags
              sourceTags.forEach(sourceTag => {
                if (tags.has(sourceTag)) {
                  tags.delete(sourceTag);
                  tags.add(targetTag);
                  modified = true;
                }
              });

              if (modified) {
                data.tags = Array.from(tags);
                updateStmt.run(JSON.stringify(data), item.id);
                itemsUpdated++;
              }
            });
          });

          // Execute transaction
          transaction();

          res.end(JSON.stringify({
            success: true,
            itemsUpdated,
            message: `Merged tags into #${targetTag}`
          }));
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: error.message }));
        }
      });
      return;
    }

    // Rename tag (Spec 015 Phase 3, T3.4)
    if (path === '/api/tags/rename' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const { oldName, newName } = JSON.parse(body);

          if (!oldName || !newName) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'oldName and newName are required' }));
            return;
          }

          let itemsUpdated = 0;

          // Use transaction for atomic updates
          const transaction = db.transaction(() => {
            const items = db.prepare('SELECT id, data FROM items').all();
            const updateStmt = db.prepare('UPDATE items SET data = ?, updated_at = datetime(\'now\') WHERE id = ?');

            items.forEach(item => {
              const data = JSON.parse(item.data);
              const tags = data.tags || [];

              // Find and replace the old tag name
              const index = tags.indexOf(oldName);
              if (index > -1) {
                tags[index] = newName;
                data.tags = tags;
                updateStmt.run(JSON.stringify(data), item.id);
                itemsUpdated++;
              }
            });
          });

          // Execute transaction
          transaction();

          res.end(JSON.stringify({
            success: true,
            itemsUpdated,
            message: `Renamed #${oldName} to #${newName}`
          }));
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: error.message }));
        }
      });
      return;
    }

    // Toggle item public state (Spec 015 - Public State Management)
    if (path.match(/^\/api\/items\/\d+\/public$/) && req.method === 'PATCH') {
      const itemId = parseInt(path.split('/')[3]);

      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const { public: isPublic } = JSON.parse(body);

          if (typeof isPublic !== 'boolean') {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'public must be a boolean' }));
            return;
          }

          // Update public state
          db.prepare('UPDATE items SET public = ? WHERE id = ?')
            .run(isPublic ? 1 : 0, itemId);

          res.end(JSON.stringify({
            success: true,
            itemId,
            public: isPublic,
            message: `Item ${itemId} is now ${isPublic ? 'public' : 'private'}`
          }));
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: error.message }));
        }
      });
      return;
    }

    // Bulk toggle items public state (Spec 015 - Public State Management)
    if (path === '/api/items/bulk/public' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const { itemIds = [], public: isPublic } = JSON.parse(body);

          if (!Array.isArray(itemIds) || itemIds.length === 0) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'itemIds array is required and must not be empty' }));
            return;
          }

          if (typeof isPublic !== 'boolean') {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'public must be a boolean' }));
            return;
          }

          let updatedCount = 0;
          const publicValue = isPublic ? 1 : 0;

          // Use transaction for atomic updates
          const transaction = db.transaction(() => {
            const updateStmt = db.prepare('UPDATE items SET public = ? WHERE id = ?');

            itemIds.forEach(itemId => {
              updateStmt.run(publicValue, itemId);
              updatedCount++;
            });
          });

          // Execute transaction
          transaction();

          res.end(JSON.stringify({
            success: true,
            updatedCount,
            public: isPublic,
            message: `${updatedCount} item${updatedCount === 1 ? '' : 's'} marked as ${isPublic ? 'public' : 'private'}`
          }));
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: error.message }));
        }
      });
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
