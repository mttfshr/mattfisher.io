#!/usr/bin/env node

/**
 * Browser Bookmark Import Script
 * Parses HTML bookmark export files and creates pins
 *
 * Supports:
 * - Chrome/Firefox/Safari bookmark exports
 * - Pinterest board exports (single or multiple files)
 * - Glob patterns for batch import
 *
 * Usage:
 *   node scripts/import-bookmarks.js <bookmark-file.html> [--dry-run] [--source=pinterest]
 *   node scripts/import-bookmarks.js ~/Downloads/pinterest-*.html --source=pinterest
 *
 * Spec: 002-social-bookmark-sync
 */

import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { glob } from 'glob';

// Parse command line arguments
const args = process.argv.slice(2);
const filePattern = args.find(arg => !arg.startsWith('--'));
const dryRun = args.includes('--dry-run');
const sourceArg = args.find(arg => arg.startsWith('--source='));
const sourcePlatform = sourceArg ? sourceArg.split('=')[1] : 'browser';

if (!filePattern) {
  console.error('Usage: node scripts/import-bookmarks.js <file-or-pattern> [--dry-run] [--source=pinterest]');
  console.error('Examples:');
  console.error('  node scripts/import-bookmarks.js bookmarks.html');
  console.error('  node scripts/import-bookmarks.js ~/Downloads/pinterest-*.html --source=pinterest');
  process.exit(1);
}

// Resolve glob pattern to files
const files = glob.sync(filePattern);

if (files.length === 0) {
  console.error(`Error: No files found matching pattern: ${filePattern}`);
  process.exit(1);
}

console.log('=== Browser Bookmark Import ===');
console.log(`Pattern: ${filePattern}`);
console.log(`Files: ${files.length}`);
console.log(`Source: ${sourcePlatform}`);
console.log(`Mode: ${dryRun ? 'DRY RUN (no database changes)' : 'LIVE'}`);
console.log('');

/**
 * Parse HTML bookmark file
 * Supports Netscape bookmark format (used by all major browsers)
 * Extracts folder structure for board names
 */
function parseBookmarkFile(filePath) {
  const html = fs.readFileSync(filePath, 'utf-8');
  const bookmarks = [];

  // Extract folder/board names from <H3> tags
  const folderRegex = /<DT><H3[^>]*>([^<]+)<\/H3>/gi;
  const folders = [];
  let folderMatch;
  while ((folderMatch = folderRegex.exec(html)) !== null) {
    folders.push(folderMatch[1].trim());
  }

  // Get board name from first folder, or filename
  const boardName = folders[0] || path.basename(filePath, '.html').replace(/^pinterest-/, '');

  // Match bookmark entries: <DT><A HREF="url" ...>title</A>
  // Followed optionally by <DD>description
  const entryRegex = /<DT><A[^>]+HREF="([^"]+)"[^>]*>([^<]*)<\/A>\s*(?:<DD>([^<\n]*))?/gi;

  let match;
  while ((match = entryRegex.exec(html)) !== null) {
    const [, url, title, description] = match;

    bookmarks.push({
      url: url.trim(),
      title: title.trim() || url,
      description: description?.trim() || '',
      board: boardName
    });
  }

  return { bookmarks, boardName };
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

  // Add board name as tag (for Pinterest)
  if (bookmark.board) {
    tags.push(slugify(bookmark.board));
  }

  // Add domain as tag
  try {
    const urlObj = new URL(bookmark.url);
    const domain = urlObj.hostname.replace('www.', '');
    tags.push(domain);
  } catch (e) {
    // Invalid URL, skip domain tag
  }

  // Parse enhanced metadata (if present)
  let metadata = {};
  try {
    if (bookmark.description && bookmark.description.startsWith('{')) {
      metadata = JSON.parse(bookmark.description);
    }
  } catch (e) {
    // Not JSON, use as plain description
  }

  return {
    title: bookmark.title,
    slug: slug,
    data: {
      source_platform: source,
      source_url: bookmark.url, // Original source URL
      pinterest_url: metadata.pinterest_url || null, // Pinterest pin URL (if available)
      thumbnail: metadata.image || null, // Pin image
      description: metadata.description || bookmark.description || '', // Pin description
      tags: tags,
      board: bookmark.board || null,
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
    files: files.length,
    boards: 0,
    parsed: 0,
    newPins: 0,
    duplicates: 0,
    errors: 0
  };

  const boardNames = new Set();

  try {
    // Process each file
    for (const file of files) {
      console.log(`\n📁 Processing: ${path.basename(file)}`);

      // Parse bookmark file
      const { bookmarks, boardName } = parseBookmarkFile(file);
      stats.parsed += bookmarks.length;
      boardNames.add(boardName);

      console.log(`   Board: "${boardName}"`);
      console.log(`   Pins: ${bookmarks.length}\n`);

      // Process each bookmark
      for (const bookmark of bookmarks) {
        try {
          // Parse enhanced metadata (if present)
          let metadata = {};
          try {
            if (bookmark.description && bookmark.description.startsWith('{')) {
              metadata = JSON.parse(bookmark.description);
            }
          } catch (e) {
            // Not JSON, use as plain description
          }

          const pinData = transformToPinFormat(bookmark, sourcePlatform);

          // Check for duplicate by URL (check both source_url and pinterest_url)
          const existing = db.prepare(`
            SELECT id FROM items
            WHERE type = 'pin'
            AND (
              json_extract(data, '$.source_url') = ?
              OR (json_extract(data, '$.pinterest_url') IS NOT NULL AND json_extract(data, '$.pinterest_url') = ?)
            )
          `).get(bookmark.url, metadata.pinterest_url || null);

          if (existing) {
            stats.duplicates++;
            console.log(`   ⊘ SKIP: "${pinData.title}" (already exists as pin #${existing.id})`);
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
            console.log(`   ✓ NEW: "${pinData.title}" (pin #${result.lastInsertRowid})`);
          } else {
            stats.newPins++;
            console.log(`   ✓ WOULD CREATE: "${pinData.title}"`);
          }
        } catch (error) {
          stats.errors++;
          console.error(`   ✗ ERROR: Failed to process "${bookmark.title}": ${error.message}`);
        }
      }
    }

    stats.boards = boardNames.size;

  } catch (error) {
    console.error('\n✗ IMPORT FAILED:', error.message);
    process.exit(1);
  } finally {
    db.close();
  }

  // Print summary
  console.log('\n=== Import Summary ===');
  console.log(`Files processed: ${stats.files}`);
  console.log(`Boards found: ${stats.boards}`);
  console.log(`Total bookmarks: ${stats.parsed}`);
  console.log(`New pins: ${stats.newPins}`);
  console.log(`Duplicates skipped: ${stats.duplicates}`);
  console.log(`Errors: ${stats.errors}`);
  console.log('');

  if (stats.boards > 0) {
    console.log('Board names:');
    [...boardNames].forEach(name => console.log(`  - ${name}`));
    console.log('');
  }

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
