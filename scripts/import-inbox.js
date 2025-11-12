#!/usr/bin/env node

/**
 * Inbox Import Script
 * Processes JSON files from bookmarklet captures in data/inbox/
 *
 * Extracts Open Graph metadata and creates pin items
 * Moves processed files to data/inbox/processed/
 *
 * Usage:
 *   node scripts/import-inbox.js [--dry-run]
 *
 * Source: bookmarklet.html
 */

import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Parse command line arguments
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');

const INBOX_DIR = path.join(__dirname, '../data/inbox');
const PROCESSED_DIR = path.join(INBOX_DIR, 'processed');

console.log('=== Inbox Import ===');
console.log(`Mode: ${dryRun ? 'DRY RUN (no database changes)' : 'LIVE'}`);
console.log('');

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
 * Extract domain from URL
 */
function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch (e) {
    return null;
  }
}

/**
 * Transform bookmarklet JSON to pin format
 */
function transformToPinFormat(data) {
  const timestamp = Date.now();
  const slug = slugify(`${data.title || 'untitled'}-${timestamp}`);

  // Build tags array
  const tags = [];

  // Add domain tag
  const domain = extractDomain(data.url);
  if (domain) {
    tags.push(domain);
  }

  // Add site name as tag
  if (data.site_name) {
    tags.push(slugify(data.site_name));
  }

  // Add content type tag (article, video, etc.)
  if (data.type && data.type !== 'website') {
    tags.push(data.type);
  }

  // Pinterest-specific tags
  if (data.url.includes('pinterest.com')) {
    tags.push('pinterest');
    if (data.pinterest_board) {
      tags.push(slugify(data.pinterest_board));
    }
  }

  // Build data object
  const pinData = {
    source_url: data.url,
    source_platform: domain || 'web',
    description: data.description || '',
    thumbnail: data.image || data.pinterest_image || null,
    tags: [...new Set(tags)], // Deduplicate tags
    captured_at: data.captured_at || new Date().toISOString()
  };

  // Add Pinterest-specific fields
  if (data.pinterest_board) {
    pinData.pinterest_board = data.pinterest_board;
  }

  if (data.pinterest_image) {
    pinData.pinterest_image = data.pinterest_image;
  }

  // Add Open Graph type
  if (data.type) {
    pinData.og_type = data.type;
  }

  return {
    title: data.title || data.url,
    slug: slug,
    data: pinData,
    public: 0, // Default to private
    type: 'pin'
  };
}

/**
 * Main import function
 */
async function importInbox() {
  // Check if inbox directory exists
  if (!fs.existsSync(INBOX_DIR)) {
    console.error(`Error: Inbox directory not found: ${INBOX_DIR}`);
    process.exit(1);
  }

  // Get all JSON files from inbox
  const files = fs.readdirSync(INBOX_DIR)
    .filter(f => f.endsWith('.json') && f.startsWith('pin-'))
    .map(f => path.join(INBOX_DIR, f));

  if (files.length === 0) {
    console.log('📭 Inbox is empty');
    console.log('');
    console.log('To add pins:');
    console.log('  1. Use the bookmarklet (see bookmarklet.html)');
    console.log('  2. Move downloaded pin-*.json files to data/inbox/');
    console.log('  3. Run this script again');
    return;
  }

  console.log(`📬 Found ${files.length} file(s) in inbox\n`);

  const db = new Database('./data/mattfisher.db');

  const stats = {
    total: files.length,
    imported: 0,
    duplicates: 0,
    errors: 0
  };

  // Create processed directory if it doesn't exist
  if (!dryRun && !fs.existsSync(PROCESSED_DIR)) {
    fs.mkdirSync(PROCESSED_DIR, { recursive: true });
  }

  try {
    for (const filePath of files) {
      const fileName = path.basename(filePath);

      try {
        // Read and parse JSON
        const rawData = fs.readFileSync(filePath, 'utf-8');
        const data = JSON.parse(rawData);

        // Transform to pin format
        const pinData = transformToPinFormat(data);

        // Check for duplicate by URL
        const existing = db.prepare(`
          SELECT id FROM items
          WHERE type = 'pin'
          AND json_extract(data, '$.source_url') = ?
        `).get(data.url);

        if (existing) {
          stats.duplicates++;
          console.log(`⊘ SKIP: "${pinData.title}" (already exists as pin #${existing.id})`);

          // Move to processed even if duplicate
          if (!dryRun) {
            fs.renameSync(filePath, path.join(PROCESSED_DIR, fileName));
          }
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

          stats.imported++;
          console.log(`✓ IMPORTED: "${pinData.title}" (pin #${result.lastInsertRowid})`);

          // Move to processed
          fs.renameSync(filePath, path.join(PROCESSED_DIR, fileName));
        } else {
          stats.imported++;
          console.log(`✓ WOULD IMPORT: "${pinData.title}"`);
        }

      } catch (error) {
        stats.errors++;
        console.error(`✗ ERROR: Failed to process ${fileName}: ${error.message}`);
      }
    }
  } finally {
    db.close();
  }

  // Print summary
  console.log('\n=== Import Summary ===');
  console.log(`Total files: ${stats.total}`);
  console.log(`Imported: ${stats.imported}`);
  console.log(`Duplicates: ${stats.duplicates}`);
  console.log(`Errors: ${stats.errors}`);
  console.log('');

  if (dryRun) {
    console.log('DRY RUN - No changes made');
    console.log('Run without --dry-run to import');
  } else if (stats.imported > 0) {
    console.log('✓ Import complete!');
    console.log(`Processed files moved to: ${PROCESSED_DIR}`);
  }
}

// Run import
importInbox().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
