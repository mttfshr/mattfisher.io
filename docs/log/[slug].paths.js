/**
 * Paths generator for log entry dynamic routes
 * VitePress uses this to know which [slug] pages to generate at build time
 *
 * Spec: 005-microblog-chronological-view
 */

import Database from 'better-sqlite3';

export default {
  paths() {
    const db = new Database('./data/mattfisher.db', { readonly: true });

    try {
      // Only generate pages for public log entries in production build
      // In dev mode this isn't used (dev server handles dynamic routes)
      const publicLogEntries = db.prepare(`
        SELECT slug FROM items WHERE type = 'log' AND public = 1
      `).all();

      console.log(`[Log Paths] Generating ${publicLogEntries.length} log entry pages`);

      // Return paths in format VitePress expects
      return publicLogEntries.map(entry => ({
        params: {
          slug: entry.slug
        }
      }));
    } finally {
      db.close();
    }
  }
};
