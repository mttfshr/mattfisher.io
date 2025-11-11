#!/usr/bin/env node

/**
 * Browser Bookmark Import Script
 * Parses HTML bookmark export files and creates pins
 *
 * Supports:
 * - Chrome/Firefox/Safari bookmark exports
 * - Pinterest board exports
 *
 * Usage: node scripts/import-bookmarks.js <bookmark-file.html> [--dry-run] [--source=pinterest]
 *
 * Spec: 002-social-bookmark-sync
 */

import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

// Parse command line arguments
const args = process.argv.slice(2);
const bookmarkFile = args.find(arg => !arg.startsWith('--'));
const dryRun = args.includes('--dry-run');
const sourceArg = args.find(arg => arg.startsWith('--source='));
const sourcePlatform = sourceArg ? sourceArg.split('=')[1] : 'browser';

if (!bookmarkFile) {
  console.error('Usage: node scripts/import-bookmarks.js <bookmark-file.html> [--dry-run] [--source=pinterest]');
  process.exit(1);
}

if (!fs.existsSync(bookmarkFile)) {
  console.error(`Error: File not found: ${bookmarkFile}`);
  process.exit(1);
}

console.log('=== Browser Bookmark Import ===');
console.log(`File: ${bookmarkFile}`);
console.log(`Source: ${sourcePlatform}`);
console.log(`Mode: ${dryRun ? 'DRY RUN (no database changes)' : 'LIVE'}`);
console.log('');

/**
 * Parse HTML bookmark file
 * Supports Netscape bookmark format (used by all major browsers)
 */
function parseBookmarkFile(filePath) {
  const html = fs.readFileSync(filePath, 'utf-8');
  const bookmarks = [];

  // Match bookmark entries: <DT><A HREF="url" ...>title</A>
  // Followed optionally by <DD>description
  const entryRegex = /<DT><A[^>]+HREF="([^"]+)"[^>]*>([^<]*)<\/A>\s*(?:<DD>([^<\n]*))?/gi;

  let match;
  while ((match = entryRegex.exec(html)) !== null) {
    const [, url, title, description] = match;

    bookmarks.push({
      url: url.trim(),
      title: title.trim() || url,
      description: description?.trim() || ''
    });
  }

  return bookmarks;
}

/**
 * Create slug from text
 */
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .substring(0, 100)
    .replace(/^-+|-+$/g, '');
}

/**
 * Transform bookmark to pin format
 */
function transformToPinFormat(bookmark, source) {
  const slug = slugify(`${bookmark.title}-${Date.now()}`);

  const tags = [source];

  // Add domain as tag
  try {
    const urlObj = new URL(bookmark.url);
    const domain = urlObj.hostname.replace('www.', '');
    tags.push(domain);
  } catch (e) {
    // Invalid URL, skip domain tag
  }

  return {
    title: bookmark.title,
    slug: slug,
    data: {
      source_platform: source,
      source_url: bookmark.url,
      description: bookmark.description,
      tags: tags,
      synced_at: new Date().toISOString()
    },
    public: 0, // Default to private
    type: 'pin'
  };
}

/**
 * Main import function
 */
async function importBookmarks() {
  const db = new Database('./data/mattfisher.db');

  const stats = {
    parsed: 0,
    newPins: 0,
    duplicates: 0,
    errors: 0
  };

  try {
    // Parse bookmark file
    console.log('Parsing bookmark file...\n');
    const bookmarks = parseBookmarkFile(bookmarkFile);
    stats.parsed = bookmarks.length;

    console.log(`Found ${bookmarks.length} bookmarks\n`);

    // Process each bookmark
    for (const bookmark of bookmarks) {
      try {
        const pinData = transformToPinFormat(bookmark, sourcePlatform);

        // Check for duplicate by URL
        const existing = db.prepare(`
          SELECT id FROM items
          WHERE type = 'pin'
          AND json_extract(data, '$.source_url') = ?
        `).get(bookmark.url);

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
        console.error(`✗ ERROR: Failed to process "${bookmark.title}": ${error.message}`);
      }
    }

  } catch (error) {
    console.error('\n✗ IMPORT FAILED:', error.message);
    process.exit(1);
  } finally {
    db.close();
  }

  // Print summary
  console.log('\n=== Import Summary ===');
  console.log(`Parsed: ${stats.parsed} bookmarks`);
  console.log(`New pins: ${stats.newPins}`);
  console.log(`Duplicates skipped: ${stats.duplicates}`);
  console.log(`Errors: ${stats.errors}`);
  console.log('');

  if (dryRun) {
    console.log('DRY RUN - No changes made to database');
    console.log('Run without --dry-run to import bookmarks');
  } else {
    console.log('✓ Import complete!');
  }
}

// Run import
importBookmarks().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
