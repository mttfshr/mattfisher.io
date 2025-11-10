#!/usr/bin/env node

/**
 * Migration 006: Delete mock note data
 *
 * Removes early mock note entries that were causing 404s
 */

import Database from 'better-sqlite3';

const db = new Database('data/mattfisher.db');

console.log('Migration 006: Delete mock note data');
console.log('='.repeat(50));

const mockNoteSlugs = [
  'ideas-for-next-album',
  'synth-patch-ideas',
  'performance-todo-list',
  'field-recording-locations',
  'tutorial-video-outline',
  'gear-to-acquire',
  'book-recommendations-received',
  'collaboration-ideas',
  'new-techniques-to-try',
  'website-redesign-thoughts'
];

// Get items to delete
const items = db.prepare(`
  SELECT id, slug, title
  FROM items
  WHERE type = 'note' AND slug IN (${mockNoteSlugs.map(() => '?').join(',')})
`).all(...mockNoteSlugs);

console.log(`Found ${items.length} mock notes to delete\n`);

if (items.length === 0) {
  console.log('No items to delete');
  db.close();
  process.exit(0);
}

// Delete items
const deleteStmt = db.prepare('DELETE FROM items WHERE id = ?');

const transaction = db.transaction(() => {
  items.forEach(item => {
    deleteStmt.run(item.id);
    console.log(`✓ Deleted: ${item.title} (${item.slug})`);
  });
});

transaction();

console.log(`\n✅ Deleted ${items.length} mock notes`);

db.close();
