#!/usr/bin/env node
/**
 * Migration: Add source_platform='manual' to manually created pins
 *
 * Context: Pins created manually (not synced from external sources) don't have
 * a source_platform set. This migration adds 'manual' as the source_platform
 * for these pins and adds a 'manual' tag if not already present.
 *
 * Related: Spec 015 (Tag Management)
 *
 * Run: node scripts/migrations/002-add-source-platform-to-manual-pins.js
 */

import Database from 'better-sqlite3';

const db = new Database('./data/mattfisher.db');

console.log('=== Migration: Add source_platform to manual pins ===\n');

// Find pins without source_platform
const pinsWithoutSource = db.prepare(`
  SELECT id, title, data FROM items
  WHERE type = 'pin'
  AND json_extract(data, '$.source_platform') IS NULL
`).all();

console.log(`Found ${pinsWithoutSource.length} pins without source_platform\n`);

if (pinsWithoutSource.length === 0) {
  console.log('✅ No migration needed. All pins have source_platform set.');
  process.exit(0);
}

// Show which pins will be updated
console.log('Pins to be updated:');
pinsWithoutSource.forEach((pin, index) => {
  console.log(`  ${index + 1}. [${pin.id}] ${pin.title}`);
});

console.log('\nUpdating pins...\n');

// Update each pin
const updateStmt = db.prepare('UPDATE items SET data = ? WHERE id = ?');
let updated = 0;
let tagAdded = 0;

db.transaction(() => {
  pinsWithoutSource.forEach(pin => {
    const data = JSON.parse(pin.data);

    // Add source_platform
    data.source_platform = 'manual';

    // Add 'manual' tag if not present
    if (!data.tags) {
      data.tags = [];
    }
    if (!data.tags.includes('manual')) {
      data.tags.unshift('manual');
      tagAdded++;
    }

    updateStmt.run(JSON.stringify(data), pin.id);
    updated++;

    console.log(`  ✅ Updated [${pin.id}] ${pin.title.substring(0, 50)}${pin.title.length > 50 ? '...' : ''}`);
  });
})();

console.log('\n=== Migration Complete ===');
console.log(`Updated ${updated} pins with source_platform='manual'`);
console.log(`Added 'manual' tag to ${tagAdded} pins`);

// Verify migration
const stillMissing = db.prepare(`
  SELECT COUNT(*) as count FROM items
  WHERE type = 'pin'
  AND json_extract(data, '$.source_platform') IS NULL
`).get();

if (stillMissing.count === 0) {
  console.log('\n✅ Verification passed: All pins now have source_platform set');
} else {
  console.log(`\n⚠️  Warning: ${stillMissing.count} pins still missing source_platform`);
}

db.close();
