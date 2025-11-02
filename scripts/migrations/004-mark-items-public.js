#!/usr/bin/env node

/**
 * Migration 004: Mark sample items as public for testing
 *
 * Makes a few YouTube and Spotify items public so they appear
 * in the items gallery for testing tag filtering.
 */

import Database from 'better-sqlite3';

const db = new Database('data/mattfisher.db');

console.log('Migration 004: Mark sample items as public');
console.log('='.repeat(50));

// Get items with youtube or spotify tags that are currently private
const items = db.prepare(`
  SELECT id, title, type, public
  FROM items
  WHERE public = 0
  AND (
    json_extract(data, '$.tags') LIKE '%youtube%'
    OR json_extract(data, '$.tags') LIKE '%spotify%'
  )
  LIMIT 10
`).all();

console.log(`Found ${items.length} private items with youtube/spotify tags\n`);

if (items.length === 0) {
  console.log('No items to update');
  db.close();
  process.exit(0);
}

// Update items to be public
const updateStmt = db.prepare('UPDATE items SET public = 1 WHERE id = ?');

const transaction = db.transaction(() => {
  items.forEach(item => {
    updateStmt.run(item.id);
    console.log(`✓ Made public: [${item.type}] ${item.title} (id: ${item.id})`);
  });
});

transaction();

console.log(`\n✅ Updated ${items.length} items to public`);
console.log('\nNote: You may need to rebuild VitePress to see changes in /items page');
console.log('The data loader runs at build time, so restart the dev server.\n');

db.close();
