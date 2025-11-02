#!/usr/bin/env node
/**
 * Migration: Add domain-based tags to manual pins
 *
 * Context: Manual pins have URLs but may not have domain-specific tags.
 * This migration infers the platform from the URL domain and adds appropriate tags.
 *
 * Examples:
 * - youtube.com → add #youtube tag
 * - spotify.com → add #spotify tag
 * - wikipedia.org → add #wikipedia tag
 * - developer.mozilla.org → add #mdn tag
 *
 * Related: Spec 015 (Tag Management)
 *
 * Run: node scripts/migrations/003-add-domain-tags-to-manual-pins.js
 */

import Database from 'better-sqlite3';

const db = new Database('./data/mattfisher.db');

console.log('=== Migration: Add domain-based tags to manual pins ===\n');

// Domain to tag mapping
const domainTagMap = {
  'youtube.com': 'youtube',
  'youtu.be': 'youtube',
  'spotify.com': 'spotify',
  'open.spotify.com': 'spotify',
  'wikipedia.org': 'wikipedia',
  'developer.mozilla.org': 'mdn',
  'github.com': 'github',
  'vimeo.com': 'vimeo',
  'pinterest.com': 'pinterest',
  'bandcamp.com': 'bandcamp',
  'soundcloud.com': 'soundcloud',
  'modulargrid.net': 'modular',
  'tonejs.github.io': 'tonejs',
  'doc.sccode.org': 'supercollider',
  'sccode.org': 'supercollider'
};

/**
 * Extract domain from URL
 */
function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch (e) {
    return null;
  }
}

/**
 * Find matching tag for domain
 */
function getDomainTag(url) {
  const domain = extractDomain(url);
  if (!domain) return null;

  // Check exact match
  if (domainTagMap[domain]) {
    return domainTagMap[domain];
  }

  // Check if domain ends with any key (e.g., www.youtube.com matches youtube.com)
  for (const [key, tag] of Object.entries(domainTagMap)) {
    if (domain.endsWith(key)) {
      return tag;
    }
  }

  return null;
}

// Find manual pins with URLs
const manualPins = db.prepare(`
  SELECT id, title, data FROM items
  WHERE type = 'pin'
  AND json_extract(data, '$.source_platform') = 'manual'
  AND json_extract(data, '$.source_url') IS NOT NULL
`).all();

console.log(`Found ${manualPins.length} manual pins with URLs\n`);

if (manualPins.length === 0) {
  console.log('✅ No migration needed. No manual pins with URLs found.');
  db.close();
  process.exit(0);
}

// Analyze which pins will be updated
const updates = [];
manualPins.forEach(pin => {
  const data = JSON.parse(pin.data);
  const url = data.source_url;
  const domainTag = getDomainTag(url);

  if (domainTag && !data.tags.includes(domainTag)) {
    updates.push({
      id: pin.id,
      title: pin.title,
      url: url,
      tag: domainTag,
      data: data
    });
  }
});

console.log(`${updates.length} pins will receive domain-based tags:\n`);

updates.forEach((update, index) => {
  const domain = extractDomain(update.url);
  console.log(`  ${index + 1}. [${update.id}] ${update.title.substring(0, 40)}${update.title.length > 40 ? '...' : ''}`);
  console.log(`     ${domain} → #${update.tag}`);
});

if (updates.length === 0) {
  console.log('✅ No updates needed. All manual pins already have domain tags.');
  db.close();
  process.exit(0);
}

console.log('\nUpdating pins...\n');

// Update each pin
const updateStmt = db.prepare('UPDATE items SET data = ? WHERE id = ?');
let updated = 0;

db.transaction(() => {
  updates.forEach(update => {
    // Add domain tag
    update.data.tags.push(update.tag);

    updateStmt.run(JSON.stringify(update.data), update.id);
    updated++;

    console.log(`  ✅ Added #${update.tag} to [${update.id}] ${update.title.substring(0, 50)}${update.title.length > 50 ? '...' : ''}`);
  });
})();

console.log('\n=== Migration Complete ===');
console.log(`Updated ${updated} pins with domain-based tags`);

// Summary of tags added
const tagCounts = {};
updates.forEach(update => {
  tagCounts[update.tag] = (tagCounts[update.tag] || 0) + 1;
});

console.log('\nTags added:');
Object.entries(tagCounts).forEach(([tag, count]) => {
  console.log(`  #${tag}: ${count} pins`);
});

db.close();
