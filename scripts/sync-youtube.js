#!/usr/bin/env node
/**
 * YouTube Sync Script
 * Fetches liked videos from YouTube and creates pins in the database
 *
 * Usage: node scripts/sync-youtube.js [--max=50] [--dry-run]
 *
 * Spec: 002-social-bookmark-sync
 * Tasks: T006-T010
 */

import Database from 'better-sqlite3';
import YouTubeService from './services/youtube-service.js';

// Parse command line arguments
const args = process.argv.slice(2);
const maxResults = parseInt(args.find(arg => arg.startsWith('--max='))?.split('=')[1]) || 50;
const dryRun = args.includes('--dry-run');

console.log('=== YouTube Liked Videos Sync ===');
console.log(`Mode: ${dryRun ? 'DRY RUN (no database changes)' : 'LIVE'}`);
console.log(`Max videos: ${maxResults}`);
console.log('');

async function sync() {
  const db = new Database('./data/mattfisher.db');
  const youtubeService = new YouTubeService();

  const stats = {
    fetched: 0,
    newPins: 0,
    duplicates: 0,
    errors: 0
  };

  try {
    // Fetch liked videos from YouTube
    const videos = await youtubeService.getLikedVideos(maxResults);
    stats.fetched = videos.length;

    console.log(`Processing ${videos.length} videos...\n`);

    for (const video of videos) {
      try {
        // Transform to pin format
        const pinData = youtubeService.transformToPinFormat(video);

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
        console.error(`✗ ERROR: Failed to process video "${video.snippet?.title}": ${error.message}`);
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
  console.log(`Fetched: ${stats.fetched} videos`);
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
