/**
 * Paths generator for tag dynamic routes
 * VitePress uses this to know which [slug] pages to generate at build time
 */

import Database from 'better-sqlite3';

export default {
  paths() {
    const db = new Database('./data/mattfisher.db', { readonly: true });

    try {
      const isDev = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === undefined;

      // Get all unique tags from items that match visibility
      const query = isDev
        ? `SELECT DISTINCT json_each.value as tag
           FROM items, json_each(json_extract(items.data, '$.tags'))`
        : `SELECT DISTINCT json_each.value as tag
           FROM items, json_each(json_extract(items.data, '$.tags'))
           WHERE items.public = 1`;

      const tags = db.prepare(query).all();

      console.log(`[Tag Paths] Generating ${tags.length} tag pages (${isDev ? 'dev mode - all' : 'prod mode - public only'})`);

      // Return paths in format VitePress expects
      return tags.map(tag => ({
        params: {
          slug: tag.tag
        }
      }));
    } finally {
      db.close();
    }
  }
};
