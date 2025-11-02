#!/usr/bin/env node
/**
 * Pinterest Sync Script
 * Fetches saved pins from Pinterest and creates pins in the database
 *
 * Usage: node scripts/sync-pinterest.js [--max=25] [--dry-run]
 *
 * Spec: 002-social-bookmark-sync
 * Tasks: T027
 */

import Database from 'better-sqlite3';
import PinterestService from './services/pinterest-service.js';

// Parse command line arguments
const args = process.argv.slice(2);
const maxResults = parseInt(args.find(arg => arg.startsWith('--max='))?.split('=')[1]) || 25;
const dryRun = args.includes('--dry-run');

console.log('=== Pinterest Saved Pins Sync ===');
console.log(`Mode: ${dryRun ? 'DRY RUN (no database changes)' : 'LIVE'}`);
console.log(`Max pins: ${maxResults}`);
console.log('');

async function sync() {
  const db = new Database('./data/mattfisher.db');
  const pinterestService = new PinterestService();

  const stats = {
    fetched: 0,
    newPins: 0,
    duplicates: 0,
    errors: 0
  };

  try {
    // Fetch saved pins from Pinterest
    const pins = await pinterestService.getSavedPins(maxResults);
    stats.fetched = pins.length;

    console.log(`Processing ${pins.length} pins...\n`);

    for (const pin of pins) {
      try {
        // Transform to pin format
        const pinData = pinterestService.transformToPinFormat(pin);

        // Check for duplicate by URL
        const sourceUrl = pinData.data.source_url;
        const existing = db.prepare(`
          SELECT id FROM items
          WHERE type = 'pin'
          AND json_extract(data, '$.source_url') = ?
        `).get(sourceUrl);

        if (existing) {
          stats.duplicates++;
          console.log(`⊘ SKIP: "${pinData.title}" (already exists as pin #${existing.id})`);
          continue;
        }

        // Insert new pin
        if (!dryRun) {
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

          stats.newPins++;
          console.log(`✓ NEW: "${pinData.title}" (pin #${result.lastInsertRowid})`);
        } else {
          stats.newPins++;
          console.log(`✓ WOULD CREATE: "${pinData.title}"`);
        }
      } catch (error) {
        stats.errors++;
        console.error(`✗ ERROR: Failed to process pin "${pin.title}": ${error.message}`);
      }
    }

  } catch (error) {
    console.error('\n✗ SYNC FAILED:', error.message);
    process.exit(1);
  } finally {
    db.close();
  }

  // Print summary
  console.log('\n=== Sync Summary ===');
  console.log(`Fetched: ${stats.fetched} pins`);
  console.log(`New pins: ${stats.newPins}`);
  console.log(`Duplicates skipped: ${stats.duplicates}`);
  console.log(`Errors: ${stats.errors}`);
  console.log('');

  if (dryRun) {
    console.log('DRY RUN - No changes made to database');
    console.log('Run without --dry-run to import pins');
  } else {
    console.log('✓ Sync complete!');
  }
}

// Run sync
sync().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
